'use client';

import { useState, useEffect } from 'react';

interface Task {
  filename: string;
  title: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'critical' | 'high' | 'medium' | 'low';
  created: string;
  content: string;
}

const priorityColors = {
  critical: 'bg-red-500/20 border-red-500 text-red-300',
  high: 'bg-orange-500/20 border-orange-500 text-orange-300',
  medium: 'bg-yellow-500/20 border-yellow-500 text-yellow-300',
  low: 'bg-green-500/20 border-green-500 text-green-300'
};

const priorityEmojis = {
  critical: '🔴',
  high: '🟠',
  medium: '🟡',
  low: '🟢'
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    setLoading(true);
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
    setLoading(false);
  }

  const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.priority === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <header className="border-b border-purple-500/30 bg-black/20 backdrop-blur-lg sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                ✅ Second Brain - Tasks
              </h1>
              <p className="text-gray-400 mt-2">Track pending tasks and projects</p>
            </div>
            <a href="/" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition-all">
              ← Back to Dashboard
            </a>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 mt-6">
        {/* Filter Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'all' ? 'bg-purple-600 text-white' : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'}`}
          >
            All Tasks
          </button>
          <button
            onClick={() => setFilter('critical')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'critical' ? 'bg-red-600 text-white' : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'}`}
          >
            🔴 Critical
          </button>
          <button
            onClick={() => setFilter('high')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'high' ? 'bg-orange-600 text-white' : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'}`}
          >
            🟠 High
          </button>
          <button
            onClick={() => setFilter('medium')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'medium' ? 'bg-yellow-600 text-white' : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'}`}
          >
            🟡 Medium
          </button>
          <button
            onClick={() => setFilter('low')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'low' ? 'bg-green-600 text-white' : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700'}`}
          >
            🟢 Low
          </button>
        </div>

        {/* Tasks List */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading tasks...</div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div
                key={task.filename}
                onClick={() => setSelectedTask(task)}
                className={`border rounded-lg p-4 hover:bg-gray-800/70 cursor-pointer transition-all ${priorityColors[task.priority]}`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{priorityEmojis[task.priority]}</span>
                      <h3 className="text-lg font-semibold">{task.title}</h3>
                    </div>
                    <p className="text-sm text-gray-400">Created: {task.created}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${priorityColors[task.priority]}`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredTasks.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-400">
            No tasks found for this filter.
          </div>
        )}
      </div>

      {/* Task Modal */}
      {selectedTask && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="bg-gray-900 border border-purple-500/50 rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-purple-500/30">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{priorityEmojis[selectedTask.priority]}</span>
                  <h2 className="text-2xl font-bold text-purple-300">{selectedTask.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="flex gap-4 mt-2 text-sm text-gray-400">
                <span>Priority: {selectedTask.priority}</span>
                <span>Created: {selectedTask.created}</span>
                <span>File: {selectedTask.filename}</span>
              </div>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm">
                {selectedTask.content}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
