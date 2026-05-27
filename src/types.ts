export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  companyName?: string;
  role?: 'Owner' | 'Admin' | 'Agent';
  geminiApiKey?: string;
  createdAt: string;
}

export type LeadStatus = 'New' | 'Interested' | 'Follow-up' | 'Converted' | 'Closed';
export type ChannelType = 'WhatsApp' | 'Instagram' | 'Facebook' | 'Website Chat';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: ChannelType;
  tags: string[];
  notes: string;
  lastActive: string;
  createdAt: string;
}

export type ConversationPriority = 'Low' | 'Medium' | 'High';
export type ConversationStatus = 'Open' | 'Pending' | 'Resolved';

export interface Conversation {
  id: string;
  customerName: string;
  channel: ChannelType;
  lastMessage: string;
  lastMessageAt: string;
  priority: ConversationPriority;
  status: ConversationStatus;
  assigneeId?: string;
  leadId?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: 'Customer' | 'Agent' | 'AI';
  text: string;
  timestamp: string;
}

export interface AutomationRule {
  id: string;
  trigger: string;
  type: 'Auto Reply' | 'Create Lead' | 'Support Tag';
  action: string;
  isActive: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  channel?: string;
  isRead: boolean;
  timestamp: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: 'Admin' | 'Support Specialist' | 'Sales Associate';
  status: 'Online' | 'Offline' | 'Away';
  avatarUrl?: string;
  assignedConversationsCount: number;
}
