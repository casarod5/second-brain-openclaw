// lib/turso.ts
// Turso database client for Second Brain

import { createClient, type Client } from '@libsql/client';

// Turso connection - requires environment variables
const TURSO_URL = process.env.TURSO_DATABASE_URL;
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN;

if (!TURSO_URL || !TURSO_TOKEN) {
  throw new Error('Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN environment variables');
}

let client: Client | null = null;

export function getTursoClient(): Client {
  if (!client) {
    client = createClient({
      url: TURSO_URL,
      authToken: TURSO_TOKEN,
    });
  }
  return client;
}

// ============================================================================
// MEMORY OPERATIONS
// ============================================================================

export interface Memory {
  id: string;
  content: string;
  preview: string;
  source: string;
  tags: string;
  word_count: number;
  created_at: string;
  updated_at: string;
}

export async function getMemories(limit = 50): Promise<Memory[]> {
  const db = getTursoClient();
  const result = await db.execute({
    sql: 'SELECT * FROM memories ORDER BY created_at DESC LIMIT ?',
    args: [limit]
  });
  return result.rows as unknown as Memory[];
}

export async function getMemory(id: string): Promise<Memory | null> {
  const db = getTursoClient();
  const result = await db.execute({
    sql: 'SELECT * FROM memories WHERE id = ?',
    args: [id]
  });
  return (result.rows[0] as unknown as Memory) || null;
}

export async function createMemory(memory: Omit<Memory, 'id' | 'created_at' | 'updated_at'>): Promise<Memory> {
  const db = getTursoClient();
  const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();
  
  await db.execute({
    sql: `INSERT INTO memories (id, content, preview, source, tags, word_count, created_at, updated_at) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, memory.content, memory.preview, memory.source || '', memory.tags || '', memory.word_count || 0, now, now]
  });
  
  return getMemory(id) as Promise<Memory>;
}

export async function searchMemories(query: string): Promise<Memory[]> {
  const db = getTursoClient();
  const searchTerm = `%${query}%`;
  const result = await db.execute({
    sql: `SELECT * FROM memories 
          WHERE content LIKE ? OR preview LIKE ? OR tags LIKE ?
          ORDER BY created_at DESC`,
    args: [searchTerm, searchTerm, searchTerm]
  });
  return result.rows as unknown as Memory[];
}

// ============================================================================
// TASK OPERATIONS
// ============================================================================

export interface Task {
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

export async function getTasks(limit = 50): Promise<Task[]> {
  const db = getTursoClient();
  const result = await db.execute({
    sql: 'SELECT * FROM tasks ORDER BY created_at DESC LIMIT ?',
    args: [limit]
  });
  return result.rows as unknown as Task[];
}

export async function getTask(id: string): Promise<Task | null> {
  const db = getTursoClient();
  const result = await db.execute({
    sql: 'SELECT * FROM tasks WHERE id = ?',
    args: [id]
  });
  return (result.rows[0] as unknown as Task) || null;
}

export async function createTask(task: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'completed_at'>): Promise<Task> {
  const db = getTursoClient();
  const id = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();
  
  await db.execute({
    sql: `INSERT INTO tasks (id, title, description, status, priority, assignee, created_at, updated_at, completed_at) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    args: [id, task.title, task.description || '', task.status || 'pending', task.priority || 'medium', task.assignee || '', now, now]
  });
  
  return getTask(id) as Promise<Task>;
}

export async function updateTaskStatus(id: string, status: Task['status']): Promise<Task | null> {
  const db = getTursoClient();
  const now = new Date().toISOString();
  const completedAt = status === 'completed' ? now : null;
  
  await db.execute({
    sql: `UPDATE tasks SET status = ?, updated_at = ?, completed_at = ? WHERE id = ?`,
    args: [status, now, completedAt, id]
  });
  
  return getTask(id);
}

// ============================================================================
// STATS
// ============================================================================

export interface Stats {
  totalMemories: number;
  totalWords: number;
  totalTasks: number;
  pendingTasks: number;
  criticalTasks: number;
  recentMemory: string;
}

export async function getStats(): Promise<Stats> {
  const db = getTursoClient();
  
  const [memoriesCount, wordsSum, tasksCount, pendingCount, criticalCount, recentMem] = await Promise.all([
    db.execute('SELECT COUNT(*) as count FROM memories'),
    db.execute('SELECT SUM(word_count) as total FROM memories'),
    db.execute('SELECT COUNT(*) as count FROM tasks'),
    db.execute("SELECT COUNT(*) as count FROM tasks WHERE status = 'pending'"),
    db.execute("SELECT COUNT(*) as count FROM tasks WHERE priority = 'critical'"),
    db.execute("SELECT created_at FROM memories ORDER BY created_at DESC LIMIT 1")
  ]);
  
  return {
    totalMemories: (memoriesCount.rows[0] as any)?.count || 0,
    totalWords: (wordsSum.rows[0] as any)?.total || 0,
    totalTasks: (tasksCount.rows[0] as any)?.count || 0,
    pendingTasks: (pendingCount.rows[0] as any)?.count || 0,
    criticalTasks: (criticalCount.rows[0] as any)?.count || 0,
    recentMemory: (recentMem.rows[0] as any)?.created_at?.split('T')[0] || 'N/A'
  };
}
