// Second Brain v3.0 - Shared Type Definitions

// ==================== MEETINGS ====================
export interface Meeting {
  id: string;
  title: string;
  transcript: string;
  actionItems: ActionItem[];
  decisions: string[];
  attendees: string[];
  topics: string[];
  timestamp: number;
  createdAt: string;
}

export interface ActionItem {
  id: string;
  text: string;
  completed: boolean;
  assignee?: string;
  dueDate?: string;
}

export interface MeetingInput {
  title: string;
  transcript: string;
}

// ==================== KNOWLEDGE ====================
export interface Knowledge {
  id: string;
  title: string;
  content: string;
  url?: string;
  tags: string[];
  embedding?: number[];
  timestamp: number;
  createdAt: string;
}

export interface KnowledgeInput {
  title: string;
  content: string;
  url?: string;
  tags: string[];
}

// ==================== IDEAS ====================
export type IdeaStatus = 'idea' | 'outlined' | 'in-progress' | 'complete';

export interface Idea {
  id: string;
  title: string;
  description: string;
  status: IdeaStatus;
  outline?: string;
  timestamp: number;
  createdAt: string;
}

export interface IdeaInput {
  title: string;
  description: string;
  status: IdeaStatus;
}

// ==================== CONTACTS ====================
export interface Contact {
  id: string;
  name: string;
  email?: string;
  company?: string;
  phone?: string;
  notes: string;
  lastContact: string;
  followUpEnabled: boolean;
  timestamp: number;
  createdAt: string;
}

export interface ContactInput {
  name: string;
  email?: string;
  company?: string;
  phone?: string;
  notes: string;
  lastContact: string;
  followUpEnabled: boolean;
}

// ==================== LLM USAGE ====================
export type LLMModel = 
  | 'gemini-2.5-flash'
  | 'gemini-3-flash'
  | 'gemini-3-pro'
  | 'glm-5'
  | 'glm-4.7'
  | 'minimax-m2.5'
  | 'qwen3-coder-next'
  | 'qwen3-coder-plus'
  | 'qwen3.5-plus'
  | 'openai-gpt4'
  | 'anthropic-claude'
  | 'claude-3-opus'
  | 'claude-3-sonnet'
  | 'claude-3-haiku';

export interface LLMUsage {
  id: string;
  model: LLMModel;
  tokensIn: number;
  tokensOut: number;
  tokens?: number;  // Total tokens (in + out)
  prompts?: number;  // Number of prompts
  tokensPerPrompt?: number;  // Average tokens per prompt
  cost: number;
  purpose: string;
  timestamp: number;
}

export interface LLMUsageInput {
  model: LLMModel;
  tokensIn: number;
  tokensOut: number;
  prompts?: number;
  purpose: string;
}

// ==================== STATS ====================
export interface Stats {
  // Memory stats
  totalMemories: number;
  totalWords: number;
  
  // Task stats
  totalTasks: number;
  pendingTasks: number;
  criticalTasks: number;
  
  // New v3.0 stats
  totalMeetings: number;
  totalKnowledge: number;
  totalIdeas: number;
  totalContacts: number;
  contactsNeedingFollowUp: number;
  
  // LLM usage
  totalLLMCalls: number;
  totalTokens: number;
  totalCost: number;
  
  // Recent
  recentMemory: string;
  recentMeeting?: string;
}

// ==================== DATABASE ====================
export interface Database {
  meetings: Meeting[];
  knowledge: Knowledge[];
  ideas: Idea[];
  contacts: Contact[];
  llmUsage: LLMUsage[];
}

// ==================== UTILITY ====================
export type Priority = 'critical' | 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: 'pending' | 'in-progress' | 'complete';
  assignedTo?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}
