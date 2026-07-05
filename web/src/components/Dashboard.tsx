import { useState, useEffect } from 'react';

const API_URL = ''; // Same origin as backend in production, or proxy in dev

export function Dashboard() {
  const [feeds, setFeeds] = useState([]);
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const apiKey = localStorage.getItem('API_KEY') || '';
        const headers = { 'X-Api-Key': apiKey };

        const [feedsRes, podcastsRes] = await Promise.all([
          fetch('/feeds', { headers }),
          fetch('/podcasts', { headers })
        ]);

        if (feedsRes.ok && podcastsRes.ok) {
          setFeeds(await feedsRes.json());
          setPodcasts(await podcastsRes.json());
        }
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold mb-4">Your Feeds</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {feeds.map((feed) => (
            <div key={feed.ID} className="bg-white overflow-hidden shadow rounded-lg p-5 border">
              <h3 className="text-lg font-medium text-gray-900 truncate">{feed.Url}</h3>
              <p className="mt-1 text-sm text-gray-500">Language: {feed.Language.String}</p>
              <p className="mt-1 text-sm text-gray-500">Voice: {feed.VoiceName.String || 'Default'}</p>
            </div>
          ))}
          {feeds.length === 0 && <p className="text-gray-500">No feeds added yet.</p>}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Your Podcasts</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {podcasts.map((podcast) => (
            <div key={podcast.ID} className="bg-white overflow-hidden shadow rounded-lg p-5 border">
              <h3 className="text-lg font-medium text-gray-900">{podcast.Title}</h3>
              <p className="mt-1 text-sm text-gray-500 truncate">{podcast.Link}</p>
              <div className="mt-4">
                 <a href={`/podcasts/${podcast.ID}?format=xml`} target="_blank" className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">RSS Feed URL</a>
              </div>
            </div>
          ))}
          {podcasts.length === 0 && <p className="text-gray-500">No podcasts created yet.</p>}
        </div>
      </section>
    </div>
  );
}
