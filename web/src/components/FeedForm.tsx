import { useState } from 'react';

export function FeedForm() {
  const [url, setUrl] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [voiceName, setVoiceName] = useState('');
  const [speakingRate, setSpeakingRate] = useState(1.5);
  const [pitch, setPitch] = useState(0.0);
  const [isFullText, setIsFullText] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const apiKey = localStorage.getItem('API_KEY') || '';
    const response = await fetch('/feeds', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
      },
      body: JSON.stringify({
        url,
        language,
        voiceName,
        speakingRate: parseFloat(speakingRate as any),
        pitch: parseFloat(pitch as any),
        isFullText,
        itemSince: 24,
        maxItems: 10,
      }),
    });

    if (response.ok) {
      alert('Feed added successfully!');
      setUrl('');
    } else {
      alert('Failed to add feed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 shadow rounded-lg border">
      <h2 className="text-xl font-bold mb-4">Add New RSS Feed</h2>
      <div>
        <label className="block text-sm font-medium text-gray-700">RSS URL</label>
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} required className="mt-1 block w-full border rounded-md shadow-sm p-2" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Language</label>
          <input type="text" value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-1 block w-full border rounded-md shadow-sm p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Voice Name (optional)</label>
          <input type="text" value={voiceName} onChange={(e) => setVoiceName(e.target.value)} placeholder="e.g. en-US-Neural2-C" className="mt-1 block w-full border rounded-md shadow-sm p-2" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Speaking Rate ({speakingRate})</label>
          <input type="range" min="0.25" max="4.0" step="0.1" value={speakingRate} onChange={(e) => setSpeakingRate(parseFloat(e.target.value))} className="mt-1 block w-full" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Pitch ({pitch})</label>
          <input type="range" min="-20.0" max="20.0" step="0.5" value={pitch} onChange={(e) => setPitch(parseFloat(e.target.value))} className="mt-1 block w-full" />
        </div>
      </div>
      <div className="flex items-center">
        <input type="checkbox" checked={isFullText} onChange={(e) => setIsFullText(e.target.checked)} className="h-4 w-4 text-indigo-600 border-gray-300 rounded" />
        <label className="ml-2 block text-sm text-gray-900">Is Full Text Feed</label>
      </div>
      <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
        Add Feed
      </button>
    </form>
  );
}
