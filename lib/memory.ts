// lib/memory.ts
// Memory utilities for Second Brain

import fs from 'fs';
import path from 'path';

const MEMORY_DIR = '/root/.openclaw/workspace/memory';
const PROJECTS_DIR = '/root/.openclaw/workspace/projects/Main';

export interface Memory {
  filename: string;
  date: string;
  content: string;
  preview: string;
  wordCount: number;
}

export interface Task {
  filename: string;
  title: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'critical' | 'high' | 'medium' | 'low';
  created: string;
  content: string;
}

export function getMemories(): Memory[] {
  try {
    const files = fs.readdirSync(MEMORY_DIR)
      .filter(f => f.endsWith('.md'))
      .sort((a, b) => b.localeCompare(a)); // Most recent first

    return files.map(filename => {
      const filePath = path.join(MEMORY_DIR, filename);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');
      const preview = lines.slice(0, 5).join('\n').substring(0, 200) + '...';
      const wordCount = content.split(/\s+/).length;

      // Extract date from filename (YYYY-MM-DD.md)
      const date = filename.replace('.md', '');

      return {
        filename,
        date,
        content,
        preview,
        wordCount
      };
    });
  } catch (error) {
    console.error('Error reading memories:', error);
    return [];
  }
}

export function getMemory(filename: string): Memory | null {
  try {
    const filePath = path.join(MEMORY_DIR, filename);
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const preview = lines.slice(0, 5).join('\n').substring(0, 200) + '...';
    const wordCount = content.split(/\s+/).length;
    const date = filename.replace('.md', '');

    return {
      filename,
      date,
      content,
      preview,
      wordCount
    };
  } catch (error) {
    return null;
  }
}

export function getTasks(): Task[] {
  try {
    const pendingDir = path.join(PROJECTS_DIR, 'pending');
    const files = fs.readdirSync(pendingDir)
      .filter(f => f.endsWith('.md'));

    return files.map(filename => {
      const filePath = path.join(pendingDir, filename);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');
      const title = lines[0]?.replace('#', '').trim() || filename;

      // Try to extract status and priority from content
      let status: Task['status'] = 'pending';
      let priority: Task['priority'] = 'medium';

      if (content.toLowerCase().includes('critical') || content.includes('🔴')) {
        priority = 'critical';
      } else if (content.toLowerCase().includes('high') || content.includes('🟠')) {
        priority = 'high';
      } else if (content.toLowerCase().includes('low') || content.includes('🟢')) {
        priority = 'low';
      }

      const stats = fs.statSync(filePath);

      return {
        filename,
        title,
        status,
        priority,
        created: stats.birthtime.toISOString().split('T')[0],
        content
      };
    });
  } catch (error) {
    console.error('Error reading tasks:', error);
    return [];
  }
}

export function searchMemories(query: string): Memory[] {
  const memories = getMemories();
  const lowerQuery = query.toLowerCase();

  return memories.filter(memory =>
    memory.content.toLowerCase().includes(lowerQuery) ||
    memory.filename.toLowerCase().includes(lowerQuery)
  );
}

export function getStats() {
  const memories = getMemories();
  const tasks = getTasks();

  const totalWords = memories.reduce((sum, m) => sum + m.wordCount, 0);

  return {
    totalMemories: memories.length,
    totalWords,
    totalTasks: tasks.length,
    pendingTasks: tasks.filter(t => t.status === 'pending').length,
    criticalTasks: tasks.filter(t => t.priority === 'critical').length,
    recentMemory: memories[0]?.date || 'N/A'
  };
}
