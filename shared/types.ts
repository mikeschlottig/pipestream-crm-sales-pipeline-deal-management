export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface User {
  id: string;
  name: string;
}
export interface Organization {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  createdAt: number;
}
export interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  orgId?: string;
  createdAt: number;
}
export interface Stage {
  id: string;
  title: string;
  order: number;
}
export interface Deal {
  id: string;
  title: string;
  value: number;
  currency: string;
  stageId: string;
  orgId?: string;
  contactId?: string;
  status: 'open' | 'won' | 'lost';
  expectedCloseDate?: number;
  createdAt: number;
  updatedAt: number;
}
export interface Activity {
  id: string;
  dealId: string;
  title: string;
  type: 'call' | 'meeting' | 'email' | 'task';
  dueDate: number;
  completed: boolean;
  createdAt: number;
}
export interface Email {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  body: string;
  timestamp: number;
  read: boolean;
  dealId?: string;
}
export interface UserSettings {
  id: string; // userId
  connectedEmails: string[];
}