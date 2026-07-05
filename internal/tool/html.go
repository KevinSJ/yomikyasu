package tool

import (
	"strings"

	"github.com/PuerkitoBio/goquery"
)

// StripHtmlTags uses goquery to robustly strip HTML tags from a string.
// It tries to preserve some structure by adding newlines for block elements.
func StripHtmlTags(s string) string {
	doc, err := goquery.NewDocumentFromReader(strings.NewReader(s))
	if err != nil {
		// Fallback to a very simple strip if goquery fails
		return stripSimple(s)
	}

	// Remove script and style elements
	doc.Find("script, style").Each(func(i int, s *goquery.Selection) {
		s.Remove()
	})

	var text strings.Builder

	// Traverse the document and extract text
	var traverse func(*goquery.Selection)
	traverse = func(s *goquery.Selection) {
		s.Contents().Each(func(i int, node *goquery.Selection) {
			if goquery.NodeName(node) == "#text" {
				text.WriteString(node.Text())
			} else {
				// Add newlines for block-level elements to preserve some formatting
				name := goquery.NodeName(node)
				isBlock := false
				switch name {
				case "p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "br", "tr":
					isBlock = true
				}

				if isBlock && text.Len() > 0 && !strings.HasSuffix(text.String(), "\n") {
					text.WriteString("\n")
				}

				traverse(node)

				if isBlock && !strings.HasSuffix(text.String(), "\n") {
					text.WriteString("\n")
				}
			}
		})
	}

	traverse(doc.Selection)

	return strings.TrimSpace(text.String())
}

func stripSimple(s string) string {
	var builder strings.Builder
	in := false
	for _, r := range s {
		if r == '<' {
			in = true
			continue
		}
		if r == '>' {
			in = false
			continue
		}
		if !in {
			builder.WriteRune(r)
		}
	}
	return builder.String()
}
