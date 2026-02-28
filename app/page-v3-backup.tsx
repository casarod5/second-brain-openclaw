'use client';

import { useState, useEffect } from 'react';

interface Stats {
  totalMemories: number;
  totalWords: number;
  totalTasks: number;
  pendingTasks: number;
  criticalTasks: number;
  totalMeetings: number;
  totalKnowledge: number;
  totalIdeas: number;
  totalContacts: number;
  contactsNeedingFollowUp: number;
  totalLLMCalls: number;
  totalCost: number;
  recentMemory: string;
}

interface Meeting {
  id: string;
  title: string;
  transcript: string;
  actionItems: { id: string; text: string; completed: boolean }[];
  decisions: string[];
  attendees: string[];
  createdAt: string;
}

interface Knowledge {
  id: string;
  title: string;
  content: string;
  url?: string;
  tags: string[];
  createdAt: string;
}

interface Idea {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
}

interface Contact {
  id: string;
  name: string;
  email?: string;
  company?: string;
  lastContact: string;
  followUpEnabled: boolean;
  notes: string;
}

type TabType = 'dashboard' | 'memories' | 'tasks' | 'meetings' | 'knowledge' | 'ideas' | 'contacts' | 'stats';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [knowledgeSearch, setKnowledgeSearch] = useState('');

  useEffect(() => {
    fetchStats();
    fetchAllData();
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
    setLoading(false);
  }

  async function fetchAllData() {
    try {
      const [meetingsRes, knowledgeRes, ideasRes, contactsRes] = await Promise.all([
        fetch('/api/meetings'),
        fetch('/api/knowledge'),
        fetch('/api/ideas'),
        fetch('/api/contacts')
      ]);
      
      if (meetingsRes.ok) setMeetings(await meetingsRes.json());
      if (knowledgeRes.ok) setKnowledge(await knowledgeRes.json());
      if (ideasRes.ok) setIdeas(await ideasRes.json());
      if (contactsRes.ok) setContacts(await contactsRes.json());
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }

  async function searchKnowledge(query: string) {
    setKnowledgeSearch(query);
    try {
      const url = query ? `/api/knowledge?q=${encodeURIComponent(query)}` : '/api/knowledge';
      const res = await fetch(url);
      if (res.ok) setKnowledge(await res.json());
    } catch (error) {
      console.error('Search failed:', error);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a0a2e] via-[#2d1b4e] to-[#1a0a2e] relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <header className="border-b border-white/10 bg-white/5 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-6 py-5">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300">
                🧠 Second Brain
              </h1>
              <p className="text-gray-300/60 mt-1 text-sm">Your OpenClaw Memory System</p>
            </div>
            <div className="flex gap-3 text-sm">
              <div className="bg-white/5 backdrop-blur-sm px-5 py-2.5 rounded-xl border border-white/10 shadow-lg">
                <span className="text-gray-300/60">Memories:</span>
                <span className="text-purple-200 ml-2 font-semibold">{stats?.totalMemories || 0}</span>
              </div>
              <div className="bg-white/5 backdrop-blur-sm px-5 py-2.5 rounded-xl border border-white/10 shadow-lg">
                <span className="text-gray-300/60">Tasks:</span>
                <span className="text-pink-200 ml-2 font-semibold">{stats?.totalTasks || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 mt-6 relative z-10">
        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 backdrop-blur-sm text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'}`}
          >
            📊 Dashboard
          </button>
          <button
            onClick={() => setActiveTab('meetings')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap ${activeTab === 'meetings' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 backdrop-blur-sm text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'}`}
          >
            📅 Meetings
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap ${activeTab === 'knowledge' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 backdrop-blur-sm text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'}`}
          >
            🧠 Knowledge
          </button>
          <button
            onClick={() => setActiveTab('ideas')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap ${activeTab === 'ideas' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 backdrop-blur-sm text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'}`}
          >
            💡 Ideas
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap ${activeTab === 'contacts' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 backdrop-blur-sm text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'}`}
          >
            👥 Contacts
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all whitespace-nowrap ${activeTab === 'stats' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'bg-white/5 backdrop-blur-sm text-gray-300 hover:bg-white/10 hover:text-white border border-white/10'}`}
          >
            📈 Stats
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : (
          <div className="space-y-6">
            {/* Show content based on active tab */}
            {(activeTab === 'dashboard' || activeTab === 'memories' || activeTab === 'tasks') && (
              <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl hover:shadow-purple-500/10 transition-all hover:scale-[1.02]">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-300/70 text-sm">Total Memories</div>
                  <div className="text-3xl">🧠</div>
                </div>
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">{stats?.totalMemories || 0}</div>
                <div className="text-gray-400/60 text-sm mt-2">{stats?.totalWords?.toLocaleString() || 0} words stored</div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl hover:shadow-pink-500/10 transition-all hover:scale-[1.02]">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-300/70 text-sm">Pending Tasks</div>
                  <div className="text-3xl">📋</div>
                </div>
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-rose-300">{stats?.totalTasks || 0}</div>
                <div className="text-gray-400/60 text-sm mt-2">{stats?.criticalTasks || 0} need attention</div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl hover:shadow-purple-500/10 transition-all hover:scale-[1.02]">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-300/70 text-sm">Recent Memory</div>
                  <div className="text-3xl">✨</div>
                </div>
                <div className="text-lg font-semibold text-purple-200 truncate">{stats?.recentMemory?.replace('.md', '').replace(/-/g, ' ') || 'N/A'}</div>
                <div className="text-gray-400/60 text-sm mt-2">Latest entry</div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl hover:shadow-green-500/10 transition-all hover:scale-[1.02]">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-300/70 text-sm">System Status</div>
                  <div className="text-3xl">⚡</div>
                </div>
                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-300">Active</div>
                <div className="text-gray-400/60 text-sm mt-2">All systems running</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-5">⚡ Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a
                  href="/memories"
                  className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-400/20 rounded-xl p-5 hover:from-purple-500/30 hover:to-purple-600/20 transition-all text-center group"
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">🔍</div>
                  <div className="text-white font-medium">Search Memories</div>
                </a>
                <a
                  href="/tasks"
                  className="bg-gradient-to-br from-pink-500/20 to-pink-600/10 border border-pink-400/20 rounded-xl p-5 hover:from-pink-500/30 hover:to-pink-600/20 transition-all text-center group"
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">📋</div>
                  <div className="text-white font-medium">View Tasks</div>
                </a>
                <div className="bg-gradient-to-br from-gray-500/10 to-gray-600/5 border border-gray-400/10 rounded-xl p-5 text-center">
                  <div className="text-4xl mb-3 opacity-50">➕</div>
                  <div className="text-gray-400/60 font-medium">Add Memory (coming soon)</div>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-4">💡 About Second Brain</h2>
              <p className="text-gray-300/80 leading-relaxed">
                This is your personal memory system powered by OpenClaw. It automatically tracks your conversations, tasks, and projects. All data is stored locally in your OpenClaw workspace and synced via GitHub.
              </p>
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-gray-400 text-sm">
                  💡 <strong className="text-white">Tip:</strong> Use the tabs above to access Meetings, Knowledge, Ideas, Contacts, and Stats.
                </p>
              </div>
            </div>
              </>
            )}

            {/* MEETINGS TAB */}
            {activeTab === 'meetings' && (
              <div className="space-y-6">
                {/* Input Section */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-4">📅 New Meeting</h2>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Meeting title..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="meeting-title"
                    />
                    <textarea
                      placeholder="Paste your meeting transcript here...

Examples:
- Action: Follow up with client
- Todo: Send proposal by Friday
- Decision: Launch next Monday
- Attendees: John, Sarah, Mike"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 h-48 font-mono text-sm"
                      id="meeting-transcript"
                    />
                    <button
                      onClick={async () => {
                        const title = (document.getElementById('meeting-title') as HTMLInputElement).value;
                        const transcript = (document.getElementById('meeting-transcript') as HTMLTextAreaElement).value;
                        if (!transcript) return;
                        
                        try {
                          const res = await fetch('/api/meetings', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ title: title || 'Untitled Meeting', transcript })
                          });
                          if (res.ok) {
                            (document.getElementById('meeting-title') as HTMLInputElement).value = '';
                            (document.getElementById('meeting-transcript') as HTMLTextAreaElement).value = '';
                            fetchStats();
                          }
                        } catch (error) {
                          console.error('Failed to save meeting:', error);
                        }
                      }}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                    >
                      ✨ Extract Action Items
                    </button>
                  </div>
                </div>

                {/* Past Meetings List */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-xl font-bold text-white mb-4">📋 Past Meetings ({meetings.length})</h3>
                  {meetings.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p>No meetings yet. Paste a transcript above to get started!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {meetings.map(meeting => (
                        <div key={meeting.id} className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-purple-400/30 transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-lg font-semibold text-white">{meeting.title}</h4>
                            <span className="text-xs text-gray-400">{new Date(meeting.createdAt).toLocaleDateString()}</span>
                          </div>
                          {meeting.actionItems.length > 0 && (
                            <div className="mt-2">
                              <p className="text-sm text-purple-300 mb-1">✅ {meeting.actionItems.length} Action Items</p>
                              <ul className="text-sm text-gray-400 ml-4">
                                {meeting.actionItems.slice(0, 3).map(item => (
                                  <li key={item.id}>• {item.text}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {meeting.attendees.length > 0 && (
                            <p className="text-sm text-gray-400 mt-2">👥 {meeting.attendees.join(', ')}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* KNOWLEDGE TAB */}
            {activeTab === 'knowledge' && (
              <div className="space-y-6">
                {/* Add Knowledge */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-4">🧠 Save Knowledge</h2>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Title..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="knowledge-title"
                    />
                    <input
                      type="url"
                      placeholder="URL (optional)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="knowledge-url"
                    />
                    <textarea
                      placeholder="Content or notes..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 h-40"
                      id="knowledge-content"
                    />
                    <input
                      type="text"
                      placeholder="Tags (comma separated: granite, ai, business)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="knowledge-tags"
                    />
                    <button
                      onClick={async () => {
                        const title = (document.getElementById('knowledge-title') as HTMLInputElement).value;
                        const content = (document.getElementById('knowledge-content') as HTMLTextAreaElement).value;
                        const url = (document.getElementById('knowledge-url') as HTMLInputElement).value;
                        const tagsStr = (document.getElementById('knowledge-tags') as HTMLInputElement).value;
                        
                        if (!title && !content) return;
                        
                        const tags = tagsStr.split(',').map(t => t.trim()).filter(t => t);
                        
                        try {
                          const res = await fetch('/api/knowledge', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ title, content, url, tags })
                          });
                          if (res.ok) {
                            (document.getElementById('knowledge-title') as HTMLInputElement).value = '';
                            (document.getElementById('knowledge-content') as HTMLTextAreaElement).value = '';
                            (document.getElementById('knowledge-url') as HTMLInputElement).value = '';
                            (document.getElementById('knowledge-tags') as HTMLInputElement).value = '';
                            fetchStats();
                          }
                        } catch (error) {
                          console.error('Failed to save knowledge:', error);
                        }
                      }}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                    >
                      💾 Save to Knowledge Base
                    </button>
                  </div>
                </div>

                {/* Search & Browse */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-xl font-bold text-white mb-4">🔍 Browse Knowledge ({knowledge.length})</h3>
                  <input
                    type="text"
                    placeholder="Search knowledge base..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 mb-4"
                    value={knowledgeSearch}
                    onChange={(e) => searchKnowledge(e.target.value)}
                  />
                  {knowledge.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p>No knowledge saved yet. Add your first article or note above!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {knowledge.map(item => (
                        <div key={item.id} className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-purple-400/30 transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-lg font-semibold text-white">{item.title}</h4>
                            <span className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-gray-400 line-clamp-2">{item.content.substring(0, 150)}...</p>
                          {item.tags.length > 0 && (
                            <div className="flex gap-2 mt-2 flex-wrap">
                              {item.tags.map((tag, i) => (
                                <span key={i} className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full">#{tag}</span>
                              ))}
                            </div>
                          )}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline mt-2 block">🔗 {item.url}</a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* IDEAS TAB */}
            {activeTab === 'ideas' && (
              <div className="space-y-6">
                {/* Add Idea */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-4">💡 New Idea</h2>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Idea title..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="idea-title"
                    />
                    <textarea
                      placeholder="Describe your idea..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 h-32"
                      id="idea-description"
                    />
                    <div className="flex gap-3">
                      <select
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400"
                        id="idea-status"
                      >
                        <option value="idea">💡 Idea</option>
                        <option value="outlined">📝 Outlined</option>
                        <option value="in-progress">🚧 In Progress</option>
                        <option value="complete">✅ Complete</option>
                      </select>
                      <button
                        onClick={async () => {
                          const title = (document.getElementById('idea-title') as HTMLInputElement).value;
                          const description = (document.getElementById('idea-description') as HTMLTextAreaElement).value;
                          const status = (document.getElementById('idea-status') as HTMLSelectElement).value as any;
                          
                          if (!title) return;
                          
                          try {
                            const res = await fetch('/api/ideas', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ title, description, status })
                            });
                            if (res.ok) {
                              (document.getElementById('idea-title') as HTMLInputElement).value = '';
                              (document.getElementById('idea-description') as HTMLTextAreaElement).value = '';
                              fetchStats();
                            }
                          } catch (error) {
                            console.error('Failed to save idea:', error);
                          }
                        }}
                        className="px-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>

                {/* Ideas List */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-xl font-bold text-white mb-4">📋 Ideas Pipeline ({ideas.length})</h3>
                  {ideas.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p>No ideas yet. Capture your first idea above!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {ideas.map(idea => (
                        <div key={idea.id} className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-purple-400/30 transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-lg font-semibold text-white">{idea.title}</h4>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              idea.status === 'complete' ? 'bg-green-500/20 text-green-300' :
                              idea.status === 'in-progress' ? 'bg-yellow-500/20 text-yellow-300' :
                              idea.status === 'outlined' ? 'bg-blue-500/20 text-blue-300' :
                              'bg-purple-500/20 text-purple-300'
                            }`}>
                              {idea.status === 'idea' ? '💡 Idea' : 
                               idea.status === 'outlined' ? '📝 Outlined' :
                               idea.status === 'in-progress' ? '🚧 In Progress' :
                               '✅ Complete'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-400 line-clamp-2">{idea.description}</p>
                          <p className="text-xs text-gray-500 mt-2">{new Date(idea.createdAt).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CONTACTS TAB */}
            {activeTab === 'contacts' && (
              <div className="space-y-6">
                {/* Add Contact */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-4">👥 Add Contact</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Name *"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="contact-name"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="contact-email"
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="contact-company"
                    />
                    <input
                      type="tel"
                      placeholder="Phone"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="contact-phone"
                    />
                    <input
                      type="date"
                      placeholder="Last Contact"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                      id="contact-last"
                    />
                    <select
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400"
                      id="contact-followup"
                    >
                      <option value="true">🔔 Follow-up Reminders ON</option>
                      <option value="false">🔕 Follow-up Reminders OFF</option>
                    </select>
                    <textarea
                      placeholder="Notes..."
                      className="md:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 h-24"
                      id="contact-notes"
                    />
                  </div>
                  <button
                    onClick={async () => {
                      const name = (document.getElementById('contact-name') as HTMLInputElement).value;
                      const email = (document.getElementById('contact-email') as HTMLInputElement).value;
                      const company = (document.getElementById('contact-company') as HTMLInputElement).value;
                      const phone = (document.getElementById('contact-phone') as HTMLInputElement).value;
                      const lastContact = (document.getElementById('contact-last') as HTMLInputElement).value || new Date().toISOString().split('T')[0];
                      const followUpEnabled = (document.getElementById('contact-followup') as HTMLSelectElement).value === 'true';
                      const notes = (document.getElementById('contact-notes') as HTMLTextAreaElement).value;
                      
                      if (!name) return;
                      
                      try {
                        const res = await fetch('/api/contacts', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ name, email, company, phone, lastContact, followUpEnabled, notes })
                        });
                        if (res.ok) {
                          (document.getElementById('contact-name') as HTMLInputElement).value = '';
                          (document.getElementById('contact-email') as HTMLInputElement).value = '';
                          (document.getElementById('contact-company') as HTMLInputElement).value = '';
                          (document.getElementById('contact-phone') as HTMLInputElement).value = '';
                          (document.getElementById('contact-notes') as HTMLTextAreaElement).value = '';
                          fetchStats();
                        }
                      } catch (error) {
                        console.error('Failed to save contact:', error);
                      }
                    }}
                    className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                  >
                    💾 Save Contact
                  </button>
                </div>

                {/* Contacts List */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-xl font-bold text-white mb-4">📇 Contacts ({contacts.length})</h3>
                  {contacts.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p>No contacts yet. Add your first contact above!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {contacts.map(contact => {
                        const daysSince = Math.floor((Date.now() - new Date(contact.lastContact).getTime()) / (1000 * 60 * 60 * 24));
                        const needsFollowUp = daysSince > 30 && contact.followUpEnabled;
                        return (
                          <div key={contact.id} className={`bg-white/5 rounded-xl p-4 border transition-all ${needsFollowUp ? 'border-red-500/30' : 'border-white/10 hover:border-purple-400/30'}`}>
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="text-lg font-semibold text-white">{contact.name}</h4>
                              {needsFollowUp && <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded-full">⚠️ Follow up!</span>}
                            </div>
                            {contact.company && <p className="text-sm text-purple-300">{contact.company}</p>}
                            {contact.email && <p className="text-sm text-gray-400">{contact.email}</p>}
                            <div className="flex justify-between items-center mt-2">
                              <p className="text-xs text-gray-500">Last contact: {daysSince} days ago</p>
                              {contact.followUpEnabled && <span className="text-xs text-green-400">🔔 Reminders on</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STATS TAB */}
            {activeTab === 'stats' && (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl">
                <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mb-6">📈 Statistics</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-2">📅</div>
                    <div className="text-2xl font-bold text-purple-300">{stats?.totalMeetings || 0}</div>
                    <div className="text-gray-400 text-sm">Meetings</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-2">🧠</div>
                    <div className="text-2xl font-bold text-pink-300">{stats?.totalKnowledge || 0}</div>
                    <div className="text-gray-400 text-sm">Knowledge</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-2">💡</div>
                    <div className="text-2xl font-bold text-purple-300">{stats?.totalIdeas || 0}</div>
                    <div className="text-gray-400 text-sm">Ideas</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-2">👥</div>
                    <div className="text-2xl font-bold text-pink-300">{stats?.totalContacts || 0}</div>
                    <div className="text-gray-400 text-sm">Contacts</div>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">LLM Usage</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-xl p-4 text-center">
                      <div className="text-3xl font-bold text-green-300">{stats?.totalLLMCalls || 0}</div>
                      <div className="text-gray-400 text-sm">Total API Calls</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-4 text-center">
                      <div className="text-3xl font-bold text-yellow-300">${(stats?.totalCost || 0).toFixed(4)}</div>
                      <div className="text-gray-400 text-sm">Total Cost</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="border-t border-white/10 bg-white/5 backdrop-blur-xl mt-12 relative z-10">
        <div className="container mx-auto px-6 py-6 text-center">
          <p className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300/60 to-pink-300/60 font-medium">
            Second Brain v2.1 • OpenClaw Memory System • Powered by LexiVPS 🔥
          </p>
        </div>
      </footer>
    </div>
  );
}
