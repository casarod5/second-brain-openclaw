// Second Brain v3.0 - Database Schema (JSON-based file storage)
import fs from 'fs';
import path from 'path';
import { 
  Meeting, 
  Knowledge, 
  Idea, 
  Contact, 
  LLMUsage,
  MeetingInput,
  KnowledgeInput,
  IdeaInput,
  ContactInput,
  LLMUsageInput,
  Stats,
  ActionItem
} from './types';

// Database file paths
const DB_DIR = path.join(process.cwd(), 'data');
const MEETINGS_FILE = path.join(DB_DIR, 'meetings.json');
const KNOWLEDGE_FILE = path.join(DB_DIR, 'knowledge.json');
const IDEAS_FILE = path.join(DB_DIR, 'ideas.json');
const CONTACTS_FILE = path.join(DB_DIR, 'contacts.json');
const LLM_USAGE_FILE = path.join(DB_DIR, 'llm-usage.json');

// Ensure database directory exists
function ensureDB(): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

// Generic JSON file operations
function readJSON<T>(filePath: string, defaultValue: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
  }
  return defaultValue;
}

function writeJSON<T>(filePath: string, data: T): void {
  try {
    ensureDB();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
  }
}

// Generate unique ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ==================== MEETINGS ====================
export function getMeetings(): Meeting[] {
  return readJSON<Meeting[]>(MEETINGS_FILE, []);
}

export function getMeeting(id: string): Meeting | undefined {
  const meetings = getMeetings();
  return meetings.find(m => m.id === id);
}

export function createMeeting(input: MeetingInput): Meeting {
  const meetings = getMeetings();
  
  // Extract action items from transcript
  const actionItems = extractActionItems(input.transcript);
  const decisions = extractDecisions(input.transcript);
  const attendees = extractAttendees(input.transcript);
  const topics = extractTopics(input.transcript);
  
  const meeting: Meeting = {
    id: generateId(),
    title: input.title,
    transcript: input.transcript,
    actionItems,
    decisions,
    attendees,
    topics,
    timestamp: Date.now(),
    createdAt: new Date().toISOString()
  };
  
  meetings.push(meeting);
  writeJSON(MEETINGS_FILE, meetings);
  return meeting;
}

export function updateMeeting(id: string, updates: Partial<Meeting>): Meeting | undefined {
  const meetings = getMeetings();
  const index = meetings.findIndex(m => m.id === id);
  if (index === -1) return undefined;
  
  meetings[index] = { ...meetings[index], ...updates };
  writeJSON(MEETINGS_FILE, meetings);
  return meetings[index];
}

export function deleteMeeting(id: string): boolean {
  const meetings = getMeetings();
  const filtered = meetings.filter(m => m.id !== id);
  if (filtered.length === meetings.length) return false;
  writeJSON(MEETINGS_FILE, filtered);
  return true;
}

// Extract action items from transcript
function extractActionItems(transcript: string): ActionItem[] {
  const actionItems: ActionItem[] = [];
  const patterns = [
    /(?:action|todo|to-do|follow up|need to|will|should|must|remember to)\s*[:\-]?\s*(.+)/gi,
    /\[ \]\s*(.+)/g,
    /(?:@\w+)\s+(.+)/g
  ];
  
  const lines = transcript.split('\n');
  lines.forEach(line => {
    const lower = line.toLowerCase();
    if (lower.includes('action:') || lower.includes('todo:') || 
        lower.includes('follow up') || lower.includes('need to') ||
        line.startsWith('[ ]')) {
      const text = line.replace(/^(?:action:|todo:|\[ \]\s*|@\w+\s*)/i, '').trim();
      if (text && text.length > 3) {
        actionItems.push({
          id: generateId(),
          text,
          completed: false
        });
      }
    }
  });
  
  return actionItems;
}

function extractDecisions(transcript: string): string[] {
  const decisions: string[] = [];
  const lines = transcript.split('\n');
  lines.forEach(line => {
    const lower = line.toLowerCase();
    if (lower.includes('decided') || lower.includes('agreed') || 
        lower.includes('will do') || lower.includes('decision:')) {
      const text = line.replace(/^(?:decided|agreed|decision:)\s*/i, '').trim();
      if (text && text.length > 3) {
        decisions.push(text);
      }
    }
  });
  return decisions;
}

function extractAttendees(transcript: string): string[] {
  const attendees: string[] = [];
  const lines = transcript.split('\n');
  const namePattern = /(?:attendees|present|participants|people)\s*[:\-]?\s*(.+)/i;
  
  lines.forEach(line => {
    const match = line.match(namePattern);
    if (match) {
      const names = match[1].split(/[,&]/).map(n => n.trim()).filter(n => n);
      attendees.push(...names);
    }
  });
  
  return [...new Set(attendees)];
}

function extractTopics(transcript: string): string[] {
  const topics: string[] = [];
  const lines = transcript.split('\n');
  
  lines.forEach(line => {
    if (line.startsWith('#') || line.startsWith('##')) {
      const topic = line.replace(/^#+\s*/, '').trim();
      if (topic) topics.push(topic);
    }
  });
  
  return topics;
}

// ==================== KNOWLEDGE ====================
export function getKnowledge(): Knowledge[] {
  return readJSON<Knowledge[]>(KNOWLEDGE_FILE, []);
}

export function getKnowledgeItem(id: string): Knowledge | undefined {
  const knowledge = getKnowledge();
  return knowledge.find(k => k.id === id);
}

export function createKnowledge(input: KnowledgeInput): Knowledge {
  const knowledge = getKnowledge();
  
  const item: Knowledge = {
    id: generateId(),
    title: input.title,
    content: input.content,
    url: input.url,
    tags: input.tags,
    timestamp: Date.now(),
    createdAt: new Date().toISOString()
  };
  
  knowledge.push(item);
  writeJSON(KNOWLEDGE_FILE, knowledge);
  return item;
}

export function searchKnowledge(query: string): Knowledge[] {
  const knowledge = getKnowledge();
  const lowerQuery = query.toLowerCase();
  
  return knowledge.filter(k => 
    k.title.toLowerCase().includes(lowerQuery) ||
    k.content.toLowerCase().includes(lowerQuery) ||
    k.tags.some(t => t.toLowerCase().includes(lowerQuery))
  );
}

export function deleteKnowledge(id: string): boolean {
  const knowledge = getKnowledge();
  const filtered = knowledge.filter(k => k.id !== id);
  if (filtered.length === knowledge.length) return false;
  writeJSON(KNOWLEDGE_FILE, filtered);
  return true;
}

// ==================== IDEAS ====================
export function getIdeas(): Idea[] {
  return readJSON<Idea[]>(IDEAS_FILE, []);
}

export function getIdea(id: string): Idea | undefined {
  const ideas = getIdeas();
  return ideas.find(i => i.id === id);
}

export function createIdea(input: IdeaInput): Idea {
  const ideas = getIdeas();
  
  const idea: Idea = {
    id: generateId(),
    title: input.title,
    description: input.description,
    status: input.status,
    timestamp: Date.now(),
    createdAt: new Date().toISOString()
  };
  
  ideas.push(idea);
  writeJSON(IDEAS_FILE, ideas);
  return idea;
}

export function updateIdea(id: string, updates: Partial<Idea>): Idea | undefined {
  const ideas = getIdeas();
  const index = ideas.findIndex(i => i.id === id);
  if (index === -1) return undefined;
  
  ideas[index] = { ...ideas[index], ...updates };
  writeJSON(IDEAS_FILE, ideas);
  return ideas[index];
}

export function deleteIdea(id: string): boolean {
  const ideas = getIdeas();
  const filtered = ideas.filter(i => i.id !== id);
  if (filtered.length === ideas.length) return false;
  writeJSON(IDEAS_FILE, filtered);
  return true;
}

// ==================== CONTACTS ====================
export function getContacts(): Contact[] {
  return readJSON<Contact[]>(CONTACTS_FILE, []);
}

export function getContact(id: string): Contact | undefined {
  const contacts = getContacts();
  return contacts.find(c => c.id === id);
}

export function createContact(input: ContactInput): Contact {
  const contacts = getContacts();
  
  const contact: Contact = {
    id: generateId(),
    name: input.name,
    email: input.email,
    company: input.company,
    phone: input.phone,
    notes: input.notes,
    lastContact: input.lastContact,
    followUpEnabled: input.followUpEnabled,
    timestamp: Date.now(),
    createdAt: new Date().toISOString()
  };
  
  contacts.push(contact);
  writeJSON(CONTACTS_FILE, contacts);
  return contact;
}

export function updateContact(id: string, updates: Partial<Contact>): Contact | undefined {
  const contacts = getContacts();
  const index = contacts.findIndex(c => c.id === id);
  if (index === -1) return undefined;
  
  contacts[index] = { ...contacts[index], ...updates };
  writeJSON(CONTACTS_FILE, contacts);
  return contacts[index];
}

export function deleteContact(id: string): boolean {
  const contacts = getContacts();
  const filtered = contacts.filter(c => c.id !== id);
  if (filtered.length === contacts.length) return false;
  writeJSON(CONTACTS_FILE, filtered);
  return true;
}

export function getContactsNeedingFollowUp(): Contact[] {
  const contacts = getContacts();
  const now = new Date();
  
  return contacts.filter(c => {
    if (!c.followUpEnabled) return false;
    const lastContact = new Date(c.lastContact);
    const daysSince = Math.floor((now.getTime() - lastContact.getTime()) / (1000 * 60 * 60 * 24));
    return daysSince > 30;
  });
}

// ==================== LLM USAGE ====================
export function getLLMUsage(): LLMUsage[] {
  return readJSON<LLMUsage[]>(LLM_USAGE_FILE, []);
}

export function logLLMCall(input: LLMUsageInput): LLMUsage {
  const usage = getLLMUsage();
  
  // Calculate cost based on model (simplified pricing)
  const pricing: Record<string, { input: number; output: number }> = {
    'gemini-2.5-flash': { input: 0.00015, output: 0.0006 },
    'gemini-3-flash': { input: 0.0001, output: 0.0004 },
    'glm-5': { input: 0.0001, output: 0.0003 },
    'minimax-m2.5': { input: 0.0001, output: 0.0003 },
    'openai-gpt4': { input: 0.03, output: 0.06 },
    'anthropic-claude': { input: 0.015, output: 0.075 }
  };
  
  const modelPricing = pricing[input.model] || { input: 0.001, output: 0.001 };
  const cost = (input.tokensIn * modelPricing.input) + (input.tokensOut * modelPricing.output);
  
  const entry: LLMUsage = {
    id: generateId(),
    model: input.model,
    tokensIn: input.tokensIn,
    tokensOut: input.tokensOut,
    cost,
    purpose: input.purpose,
    timestamp: Date.now()
  };
  
  usage.push(entry);
  writeJSON(LLM_USAGE_FILE, usage);
  return entry;
}

export function getLLMStats(): { totalCalls: number; totalTokens: number; totalCost: number; byModel: Record<string, number> } {
  const usage = getLLMUsage();
  
  const byModel: Record<string, number> = {};
  let totalTokens = 0;
  let totalCost = 0;
  
  usage.forEach(u => {
    byModel[u.model] = (byModel[u.model] || 0) + 1;
    totalTokens += u.tokensIn + u.tokensOut;
    totalCost += u.cost;
  });
  
  return {
    totalCalls: usage.length,
    totalTokens,
    totalCost,
    byModel
  };
}

// ==================== STATS ====================
export function getStats(): Stats {
  // Get memory stats from the memory.ts module
  const { getStats: getMemoryStats } = require('./memory');
  const memoryStats = getMemoryStats();
  
  const llmStats = getLLMStats();
  return {
    totalMemories: memoryStats.totalMemories,
    totalWords: memoryStats.totalWords,
    totalTasks: memoryStats.totalTasks,
    pendingTasks: memoryStats.pendingTasks,
    criticalTasks: memoryStats.criticalTasks,
    totalMeetings: getMeetings().length,
    totalKnowledge: getKnowledge().length,
    totalIdeas: getIdeas().length,
    totalContacts: getContacts().length,
    contactsNeedingFollowUp: getContactsNeedingFollowUp().length,
    totalLLMCalls: llmStats.totalCalls,
    totalTokens: llmStats.totalTokens,
    totalCost: llmStats.totalCost,
    recentMemory: memoryStats.recentMemory
  };
}

// Initialize database
ensureDB();
