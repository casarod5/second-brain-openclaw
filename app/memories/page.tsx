'use client';

import { useState, useEffect } from 'react';

interface Memory {
  filename: string;
  date: string;
  preview: string;
  wordCount: number;
  content?: string;
}

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [search, setSearch] = useState('');
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMemories();
  }, []);

  async function fetchMemories(query = '') {
    setLoading(true);
    try {
      const url = query ? `/api/memories?q=${encodeURIComponent(query)}` : '/api/memories';
      const res = await fetch(url);
      const data = await res.json();
      setMemories(data.memories || []);
    } catch (error) {
      console.error('Failed to fetch memories:', error);
    }
    setLoading(false);
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMemories(search);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <header className="border-b border-purple-500/30 bg-black/20 backdrop-blur-lg sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                🧠 Second Brain - Memories
              </h1>
              <p className="text-gray-400 mt-2">View and search your OpenClaw memories</p>
            </div>
            <a href="/" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition-all">
              ← Back to Dashboard
            </a>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 mt-6">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories... (try 'Granite Brothers' or 'voice')"
              className="flex-1 px-4 py-3 bg-gray-800/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-semibold transition-all"
            >
              Search
            </button>
          </div>
        </form>

        {/* Memories List */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading memories...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {memories.map((memory) => (
              <div
                key={memory.filename}
                onClick={() => setSelectedMemory(memory)}
                className="bg-gray-800/50 border border-purple-500/30 rounded-lg p-4 hover:bg-gray-800/70 cursor-pointer transition-all"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-purple-300">{memory.date}</h3>
                  <span className="text-xs text-gray-400">{memory.wordCount} words</span>
                </div>
                <p className="text-gray-300 text-sm line-clamp-3">{memory.preview}</p>
              </div>
            ))}
          </div>
        )}

        {memories.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-400">
            No memories found. Start by adding some to your OpenClaw memory folder.
          </div>
        )}
      </div>

      {/* Memory Modal */}
      {selectedMemory && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedMemory(null)}
        >
          <div
            className="bg-gray-900 border border-purple-500/50 rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-purple-500/30">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-purple-300">{selectedMemory.date}</h2>
                <button
                  onClick={() => setSelectedMemory(null)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              <p className="text-gray-400 text-sm mt-1">{selectedMemory.wordCount} words</p>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm">
                {selectedMemory.content}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
