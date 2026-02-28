'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, RefreshCw, Pause, Play, Brain, CheckSquare, FileText, Clock, Users, Calendar, FolderOpen, BookOpen, File, User, Building, Handshake } from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================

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
  totalTokens: number;
  totalCost: number;
  recentMemory: string;
}

// ============================================================================
// HELPERS
// ============================================================================

function formatTokens(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

interface Memory {
  id: string;
  content: string;
  preview: string;
  source: string;
  tags: string;
  word_count: number;
  created_at: string;
  updated_at: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

type ModuleType = 'dashboard' | 'tasks' | 'content' | 'approval' | 'council' | 'calendar' | 'projects' | 'memory' | 'docs' | 'people' | 'office' | 'team';

// ============================================================================
// SIDEBAR MODULES
// ============================================================================

const modules: { id: ModuleType; icon: React.ReactNode; label: string }[] = [
  { id: 'dashboard', icon: <Brain className="w-5 h-5" />, label: 'Dashboard' },
  { id: 'tasks', icon: <CheckSquare className="w-5 h-5" />, label: 'Tasks' },
  { id: 'content', icon: <FileText className="w-5 h-5" />, label: 'Content' },
  { id: 'approval', icon: <Clock className="w-5 h-5" />, label: 'Approval' },
  { id: 'council', icon: <Users className="w-5 h-5" />, label: 'Council' },
  { id: 'calendar', icon: <Calendar className="w-5 h-5" />, label: 'Calendar' },
  { id: 'projects', icon: <FolderOpen className="w-5 h-5" />, label: 'Projects' },
  { id: 'memory', icon: <BookOpen className="w-5 h-5" />, label: 'Memory' },
  { id: 'docs', icon: <File className="w-5 h-5" />, label: 'Docs' },
  { id: 'people', icon: <User className="w-5 h-5" />, label: 'People' },
  { id: 'office', icon: <Building className="w-5 h-5" />, label: 'Office' },
  { id: 'team', icon: <Handshake className="w-5 h-5" />, label: 'Team' },
];

// ============================================================================
// ANIMATION VARIANTS
// ============================================================================

const sidebarVariants = {
  closed: { x: '-100%' },
  open: { x: 0 }
};

const navItemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.05, duration: 0.2 }
  })
};

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } }
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.2 } }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function MissionControl() {
  const [activeModule, setActiveModule] = useState<ModuleType>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [newMemory, setNewMemory] = useState('');
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium' as const });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchData();
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) setStats(await res.json());
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
    setLoading(false);
  }

  async function fetchData() {
    try {
      const [memoriesRes, tasksRes] = await Promise.all([
        fetch('/api/memories'),
        fetch('/api/tasks')
      ]);
      if (memoriesRes.ok) {
        const memoriesData = await memoriesRes.json();
        setMemories(memoriesData.memories || memoriesData);
      }
      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        setTasks(tasksData.tasks || tasksData);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }

  function handleModuleChange(module: ModuleType) {
    setActiveModule(module);
    setSidebarOpen(false);
  }

  // ============================================================================
  // RENDER MODULES
  // ============================================================================

  function renderDashboard() {
    if (!stats) return <div className="text-gray-400">Loading...</div>;
    
    return (
      <motion.div 
        className="space-y-6"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-white">Mission Control</h2>
        
        {/* Stats Grid */}
        <motion.div 
          className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.1 } }
          }}
        >
          <StatCard icon="🧠" label="Memories" value={stats.totalMemories} delay={0} />
          <StatCard icon="✅" label="Tasks" value={stats.totalTasks} delay={1} />
          <StatCard icon="⏰" label="Pending" value={stats.pendingTasks} color="yellow" delay={2} />
          <StatCard icon="🔥" label="Critical" value={stats.criticalTasks} color="red" delay={3} />
        </motion.div>

        {/* Token Usage Row */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          variants={{
            hidden: { opacity: 0 },
            visible: { transition: { staggerChildren: 0.1 } }
          }}
        >
          <StatCard icon="🔢" label="LLM Calls" value={stats.totalLLMCalls || 0} delay={4} />
          <StatCard icon="📊" label="Tokens Used" value={formatTokens(stats.totalTokens || 0)} delay={5} />
          <StatCard icon="💰" label="Est. Cost" value={`$${(stats.totalCost || 0).toFixed(2)}`} color="green" delay={6} />
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-2 md:gap-3">
            <motion.button 
              onClick={() => handleModuleChange('memory')} 
              className="px-3 md:px-4 py-2 bg-purple-500/20 text-purple-300 rounded-xl hover:bg-purple-500/30 transition text-sm md:text-base"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              + Add Memory
            </motion.button>
            <motion.button 
              onClick={() => handleModuleChange('tasks')} 
              className="px-3 md:px-4 py-2 bg-blue-500/20 text-blue-300 rounded-xl hover:bg-blue-500/30 transition text-sm md:text-base"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              + New Task
            </motion.button>
            <motion.button 
              onClick={() => handleModuleChange('content')} 
              className="px-3 md:px-4 py-2 bg-green-500/20 text-green-300 rounded-xl hover:bg-green-500/30 transition text-sm md:text-base"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              + Create Content
            </motion.button>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Recent Memories</h3>
          {memories.length === 0 ? (
            <p className="text-gray-400">No memories yet. Start adding notes!</p>
          ) : (
            <div className="space-y-2">
              {memories.slice(0, 5).map((memory, i) => (
                <motion.div 
                  key={memory.id} 
                  className="p-3 bg-white/5 rounded-xl text-gray-300 text-sm"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  {memory.preview || memory.content.substring(0, 100) + '...'}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    );
  }

  function renderTasks() {
    const todoTasks = tasks.filter(t => t.status === 'pending');
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
    const doneTasks = tasks.filter(t => t.status === 'completed');

    return (
      <motion.div 
        className="space-y-6"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-white">Tasks</h2>
        
        {/* Add Task */}
        <motion.div 
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <h3 className="text-lg font-semibold text-white mb-4">New Task</h3>
          <input
            type="text"
            placeholder="Task title..."
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 mb-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition"
          />
          <textarea
            placeholder="Description..."
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 mb-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition resize-none"
            rows={3}
          />
          <motion.button 
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Add Task
          </motion.button>
        </motion.div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KanbanColumn title="To Do" tasks={todoTasks} color="yellow" />
          <KanbanColumn title="In Progress" tasks={inProgressTasks} color="blue" />
          <KanbanColumn title="Done" tasks={doneTasks} color="green" />
        </div>
      </motion.div>
    );
  }

  function renderMemory() {
    return (
      <motion.div 
        className="space-y-6"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-white">Memory</h2>
        
        {/* Add Memory */}
        <motion.div 
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Add New Memory</h3>
          <textarea
            placeholder="What do you want to remember?"
            value={newMemory}
            onChange={(e) => setNewMemory(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 min-h-[120px] text-base focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition resize-none"
          />
          <motion.button 
            className="mt-3 px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            💾 Save Memory
          </motion.button>
        </motion.div>

        {/* Memory List */}
        <motion.div 
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <h3 className="text-lg font-semibold text-white mb-4">All Memories ({memories.length})</h3>
          {memories.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No memories yet. Start saving notes!</p>
          ) : (
            <div className="space-y-3">
              {memories.map((memory, i) => (
                <motion.div 
                  key={memory.id} 
                  className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.01 }}
                >
                  <p className="text-gray-300">{memory.preview || memory.content.substring(0, 200)}</p>
                  <p className="text-xs text-gray-500 mt-2">{memory.created_at?.split('T')[0] || 'Unknown date'}</p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    );
  }

  function renderPlaceholder(title: string, description: string) {
    return (
      <motion.div 
        className="space-y-6"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-white">{title}</h2>
        <motion.div 
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <p className="text-gray-400">{description}</p>
        </motion.div>
      </motion.div>
    );
  }

  function renderModule() {
    switch (activeModule) {
      case 'dashboard': return renderDashboard();
      case 'tasks': return renderTasks();
      case 'memory': return renderMemory();
      case 'content': return renderPlaceholder('Content Factory', 'Content creation module - coming soon!');
      case 'approval': return renderPlaceholder('Approval Queue', 'Approval workflow - coming soon!');
      case 'council': return renderPlaceholder('Business Brain Trust', 'Council chat with AI advisors - coming soon!');
      case 'calendar': return renderPlaceholder('Calendar', 'Calendar view - coming soon!');
      case 'projects': return renderPlaceholder('Projects', 'Project tracking - coming soon!');
      case 'docs': return renderPlaceholder('Documents', 'Document management - coming soon!');
      case 'people': return renderPlaceholder('People', 'Contact management - coming soon!');
      case 'office': return renderPlaceholder('Office', 'Admin settings - coming soon!');
      case 'team': return renderPlaceholder('Team', 'Team management - coming soon!');
      default: return renderDashboard();
    }
  }

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        className={`
          fixed md:relative inset-y-0 left-0 z-30
          w-64 bg-black/30 backdrop-blur-xl border-r border-white/10 flex flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📌</span>
              <span className="text-white font-bold">LexiVPS</span>
            </div>
            <div className="flex gap-1">
              <motion.button 
                onClick={fetchStats}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="Refresh"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <RefreshCw className="w-4 h-4" />
              </motion.button>
              <motion.button 
                onClick={() => setIsPaused(!isPaused)}
                className={`p-2 rounded-lg transition ${isPaused ? 'text-red-400 bg-red-500/10' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
                title={isPaused ? 'Resume' : 'Pause'}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </motion.button>
              {/* Mobile close button */}
              <motion.button 
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition md:hidden"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {modules.map((module, i) => (
            <motion.button
              key={module.id}
              onClick={() => handleModuleChange(module.id)}
              custom={i}
              variants={navItemVariants}
              initial="hidden"
              animate="visible"
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeModule === module.id
                  ? 'bg-white/10 text-white border border-white/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              {module.icon}
              <span className="font-medium">{module.label}</span>
            </motion.button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-gray-500">Second Brain v4.1</p>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 z-10 overflow-auto">
        {/* Mobile Header */}
        <div className="md:hidden sticky top-0 z-10 bg-black/30 backdrop-blur-xl border-b border-white/10 p-4">
          <div className="flex items-center justify-between">
            <motion.button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-white hover:bg-white/10 rounded-xl transition"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Menu className="w-6 h-6" />
            </motion.button>
            <div className="flex items-center gap-2">
              <span className="text-purple-400">
                {modules.find(m => m.id === activeModule)?.icon}
              </span>
              <span className="text-white font-semibold">
                {modules.find(m => m.id === activeModule)?.label}
              </span>
            </div>
            <div className="w-10" />
          </div>
        </div>

        {/* Content Area */}
        <div className="p-4 md:p-8">
          <AnimatePresence mode="wait">
            {renderModule()}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function StatCard({ icon, label, value, color = 'white', delay = 0 }: { 
  icon: string; 
  label: string; 
  value: number | string; 
  color?: string;
  delay?: number;
}) {
  const colorClasses = {
    white: 'from-white/20 to-white/10 text-white',
    yellow: 'from-yellow-500/20 to-yellow-500/10 text-yellow-300',
    red: 'from-red-500/20 to-red-500/10 text-red-300',
    blue: 'from-blue-500/20 to-blue-500/10 text-blue-300',
    green: 'from-green-500/20 to-green-500/10 text-green-300',
  };

  return (
    <motion.div 
      className={`bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} backdrop-blur-sm border border-white/10 rounded-2xl p-4 md:p-6`}
      variants={cardVariants}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ delay: delay * 0.1 }}
    >
      <div className="text-2xl md:text-3xl mb-2">{icon}</div>
      <div className="text-2xl md:text-3xl font-bold">{value}</div>
      <div className="text-xs md:text-sm opacity-70">{label}</div>
    </motion.div>
  );
}

function KanbanColumn({ title, tasks, color }: { title: string; tasks: Task[]; color: string }) {
  const colorClasses = {
    yellow: 'border-yellow-500/30 bg-yellow-500/5',
    blue: 'border-blue-500/30 bg-blue-500/5',
    green: 'border-green-500/30 bg-green-500/5',
  };

  return (
    <motion.div 
      className={`rounded-2xl border ${colorClasses[color as keyof typeof colorClasses]} p-4`}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
    >
      <h3 className="text-white font-semibold mb-4">{title} ({tasks.length})</h3>
      <div className="space-y-3">
        {tasks.map((task, i) => (
          <motion.div 
            key={task.id} 
            className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-white/20 transition cursor-pointer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.02, y: -2 }}
          >
            <h4 className="text-white font-medium">{task.title}</h4>
            {task.description && <p className="text-gray-400 text-sm mt-1 line-clamp-2">{task.description}</p>}
            <div className="flex justify-between items-center mt-3">
              <span className={`text-xs px-2 py-1 rounded-lg ${
                task.priority === 'critical' ? 'bg-red-500/20 text-red-300' :
                task.priority === 'high' ? 'bg-orange-500/20 text-orange-300' :
                task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                'bg-gray-500/20 text-gray-300'
              }`}>
                {task.priority}
              </span>
            </div>
          </motion.div>
        ))}
        {tasks.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-4">No tasks</p>
        )}
      </div>
    </motion.div>
  );
}
