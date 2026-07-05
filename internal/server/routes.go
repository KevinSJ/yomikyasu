package server

import (
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
)

func (s *Server) RegisterRoutes() http.Handler {
	e := echo.New()
	e.Use(middleware.Logger())
	e.Use(middleware.Recover())

	e.Use(middleware.KeyAuthWithConfig(middleware.KeyAuthConfig{
		KeyLookup: "header:X-Api-Key",
		Validator: func(key string, c echo.Context) (bool, error) {
			apiKey := os.Getenv("API_KEY")
			if apiKey == "" {
				return true, nil // If no API_KEY is set, allow all
			}
			return key == apiKey, nil
		},
		ErrorHandler: func(err error, c echo.Context) error {
			// Log the path that failed auth
			log.Printf("Auth failed for path: %s, error: %v", c.Path(), err)
			return err
		},
		Skipper: func(c echo.Context) bool {
			// Skip auth for public podcast feeds and episodes, and static files
			path := c.Path()
			// Management API (everything else requires auth)
			if path == "/feeds" || path == "/podcasts" {
				// We want to skip auth ONLY for the frontend PAGE, not the API
				// But Echo doesn't easily distinguish them if they share the same path
				// In our case, the API is GET /feeds and POST /feeds
				// The frontend is also /feeds (handled by Static)
				// Actually, e.Static("/", "web/dist") will serve index.html for / and others if not found?
				// Astro static output doesn't have a separate /feeds.html unless configured
			}

			// Static assets and Frontend routes (which are just index.html or other static files)
			if path == "" || path == "/" || path == "/index.html" ||
				path == "/feeds" || path == "/podcasts" ||
				strings.HasPrefix(path, "/_astro/") || path == "/favicon.svg" {
				// If it's a GET request to these paths, it might be the frontend
				if c.Request().Method == http.MethodGet {
					// Check if it's likely an API call (accepts json)
					accept := c.Request().Header.Get("Accept")
					if strings.Contains(accept, "application/json") {
						return false // API call, don't skip auth
					}
					return true // Likely frontend page, skip auth
				}
			}

			// Health check
			if path == "/health" {
				return true
			}

			// Public Podcast RSS and Audio Content
			if c.Request().Method == http.MethodGet {
				if strings.HasPrefix(path, "/podcasts/") || strings.HasPrefix(path, "/episodes/") {
					// Distinguish between API list podcasts and public RSS feed
					// GET /podcasts is API
					// GET /podcasts/:id is Public RSS
					if path != "/podcasts" {
						return true
					}
				}
			}
			return false
		},
	}))

	e.GET("/health", s.healthHandler)

	e.Static("/", "web/dist")

	s.RegisterConfigRoutes(e)
	s.RegisterFeedRoutes(e)
	s.RegisterPodcastRoutes(e)
	s.RegisterEpisodeRoutes(e)

	return e
}

func (s *Server) HelloWorldHandler(c echo.Context) error {
	resp := map[string]string{
		"message": "Hello World",
	}

	return c.JSON(http.StatusOK, resp)
}

func (s *Server) healthHandler(c echo.Context) error {
	return c.JSON(http.StatusOK, s.db.Health())
}
