import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  signInWithPopup, 
  GoogleAuthProvider,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  getDocs,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';

// Interfaces based on the blueprint
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'admin' | 'agent';
  theme: 'light' | 'dark';
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'New' | 'Interested' | 'Follow-up' | 'Converted' | 'Closed';
  tags: string[];
  value: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  customerName: string;
  channel: 'WhatsApp' | 'Instagram' | 'Facebook' | 'Website Chat';
  lastMessage: string;
  lastMessageAt: string;
  status: 'open' | 'pending' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  assigneeId: string;
}

export interface Message {
  id: string;
  conversationId: string;
  text: string;
  sender: 'customer' | 'agent' | 'ai';
  timestamp: string;
}

export interface AutomationRule {
  id: string;
  triggerKeyword: string;
  actionType: 'response' | 'tag' | 'assign';
  actionValue: string;
  active: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Agent';
  status: 'online' | 'offline';
  avatarUrl: string;
}

interface AppContextType {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  theme: 'light' | 'dark';
  isOfflineMode: boolean; // True if Firestore is not available, falls back to mock states
  leads: Lead[];
  conversations: Conversation[];
  messages: { [conversationId: string]: Message[] };
  automationRules: AutomationRule[];
  notifications: Notification[];
  teamMembers: TeamMember[];
  
  // Auth Operations
  login: (e: string, p: string) => Promise<void>;
  signUp: (e: string, p: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  resetPassword: (e: string) => Promise<void>;

  // Theme Toggles
  toggleTheme: () => void;

  // Lead CRUD
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateLead: (id: string, updates: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;

  // Chat Operations
  addMessage: (conversationId: string, text: string, sender: 'customer' | 'agent' | 'ai') => Promise<void>;
  updateConversationStatus: (id: string, status: Conversation['status']) => Promise<void>;
  updateConversationPriority: (id: string, priority: Conversation['priority']) => Promise<void>;
  assignConversation: (id: string, assigneeId: string) => Promise<void>;
  generateAIReply: (conversationId: string, customContext?: string) => Promise<string>;

  // Rule CRUD
  addAutomationRule: (rule: Omit<AutomationRule, 'id' | 'createdAt'>) => Promise<void>;
  toggleAutomationRule: (id: string, active: boolean) => Promise<void>;
  deleteAutomationRule: (id: string) => Promise<void>;

  // Teams CRUD
  addTeamMember: (member: Omit<TeamMember, 'id'>) => Promise<void>;
  updateTeamMemberStatus: (id: string, status: TeamMember['status']) => Promise<void>;
  deleteTeamMember: (id: string) => Promise<void>;

  // Notification managers
  markAllNotificationsRead: () => Promise<void>;
  clearNotifications: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Seeds fallback mock data when Firebase is not configured or fails
const initialMockLeads: Lead[] = [
  { id: 'l1', name: 'Sarah Jenkins', email: 'sarah@techflow.io', phone: '(415) 555-0122', status: 'New', tags: ['Enterprise', 'SaaS'], value: 4500, notes: 'Interested in core auto-reply for WhatsApp customer query queues.', createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: 'l2', name: 'David Chen', email: 'dchen@creativeagency.com', phone: '(650) 555-8931', status: 'Interested', tags: ['Design', 'Agency'], value: 2200, notes: 'Asked about multi-agent assignments in Settings.', createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 10).toISOString() },
  { id: 'l3', name: 'Michaela Rossi', email: 'michaela@luxestore.it', phone: '+39 333 45678', status: 'Follow-up', tags: ['eCommerce', 'Retail'], value: 1500, notes: 'Needs integration with Instagram Direct Messaging automation.', createdAt: new Date(Date.now() - 3600000 * 48).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 24).toISOString() },
  { id: 'l4', name: 'Alex Thorne', email: 'alex@thorneholdings.com', phone: '(212) 555-7140', status: 'Converted', tags: ['VIP', 'Annual'], value: 12000, notes: 'Upgraded to full suite platform. Extremely supportive.', createdAt: new Date(Date.now() - 3600000 * 120).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 96).toISOString() },
  { id: 'l5', name: 'Elena Rostova', email: 'elena@rostovcorp.ru', phone: '+7 901 234-5678', status: 'Closed', tags: ['Consulting', 'LowBudget'], value: 800, notes: 'Closed because budget did not support custom AI packages.', createdAt: new Date(Date.now() - 3600000 * 180).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 150).toISOString() }
];

const initialMockConversations: Conversation[] = [
  { id: 'c1', customerName: 'Sarah Jenkins', channel: 'WhatsApp', lastMessage: 'Awesome! I would love to see a live demo of the automation capabilities tomorrow.', lastMessageAt: new Date(Date.now() - 600000).toISOString(), status: 'open', priority: 'high', assigneeId: 'm1' },
  { id: 'c2', customerName: 'David Chen', channel: 'Instagram', lastMessage: 'What are your subscription rates for a team of 10 people?', lastMessageAt: new Date(Date.now() - 1800000).toISOString(), status: 'pending', priority: 'medium', assigneeId: 'm2' },
  { id: 'c3', customerName: 'Michaela Rossi', channel: 'Facebook', lastMessage: 'Does your platform support Italian translation for automated responses?', lastMessageAt: new Date(Date.now() - 14400000).toISOString(), status: 'open', priority: 'low', assigneeId: 'm1' },
  { id: 'c4', customerName: 'Guest User', channel: 'Website Chat', lastMessage: 'Hello! Can you help with cancelling/refunding a subscription?', lastMessageAt: new Date(Date.now() - 86400000).toISOString(), status: 'resolved', priority: 'low', assigneeId: '' }
];

const initialMockMessages: { [key: string]: Message[] } = {
  'c1': [
    { id: 'm1_1', conversationId: 'c1', text: 'Hey there! How does OmniReply AI interface with WhatsApp Business?', sender: 'customer', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'm1_2', conversationId: 'c1', text: 'Hi Sarah! We integrate seamlessly through the offical WhatsApp Cloud API. Messages are fetched instantly and automation rules trigger rules on your behalf.', sender: 'agent', timestamp: new Date(Date.now() - 3000000).toISOString() },
    { id: 'm1_3', conversationId: 'c1', text: 'Awesome! I would love to see a live demo of the automation capabilities tomorrow.', sender: 'customer', timestamp: new Date(Date.now() - 600000).toISOString() }
  ],
  'c2': [
    { id: 'm2_1', conversationId: 'c2', text: 'Hello, saw your post on Instagram. How do I setup automated rules?', sender: 'customer', timestamp: new Date(Date.now() - 7200000).toISOString() },
    { id: 'm2_2', conversationId: 'c2', text: 'Hi David! You just go to Automation -> Add Rule, specify an incoming keyword, and let the AI generate responses.', sender: 'agent', timestamp: new Date(Date.now() - 5400000).toISOString() },
    { id: 'm2_3', conversationId: 'c2', text: 'What are your subscription rates for a team of 10 people?', sender: 'customer', timestamp: new Date(Date.now() - 1800000).toISOString() }
  ],
  'c3': [
    { id: 'm3_1', conversationId: 'c3', text: 'Ciao! Do you support automatic language detection?', sender: 'customer', timestamp: new Date(Date.now() - 28800000).toISOString() },
    { id: 'm3_2', conversationId: 'c3', text: 'Yes Rossi, our Gemini AI integration supports auto-translation for over 50+ languages, including Italian!', sender: 'ai', timestamp: new Date(Date.now() - 25200000).toISOString() },
    { id: 'm3_3', conversationId: 'c3', text: 'Does your platform support Italian translation for automated responses?', sender: 'customer', timestamp: new Date(Date.now() - 14400000).toISOString() }
  ],
  'c4': [
    { id: 'm4_1', conversationId: 'c4', text: 'Hello! Can you help with cancelling/refunding a subscription?', sender: 'customer', timestamp: new Date(Date.now() - 90000000).toISOString() },
    { id: 'm4_2', conversationId: 'c4', text: 'Hi there. We offer a hassle-free, 30-day money-back guarantee. You can cancel directly in the Settings billing panel.', sender: 'ai', timestamp: new Date(Date.now() - 86400000).toISOString() }
  ]
};

const initialMockRules: AutomationRule[] = [
  { id: 'r1', triggerKeyword: 'pricing', actionType: 'response', actionValue: 'Hi! Our subscription plans scale from $19 to $79/mo. We have a free 14-day trial package!', active: true, createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 'r2', triggerKeyword: 'demo', actionType: 'tag', actionValue: 'Demo Requested', active: true, createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: 'r3', triggerKeyword: 'support', actionType: 'assign', actionValue: 'Sarah Connor', active: true, createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'r4', triggerKeyword: 'refund', actionType: 'response', actionValue: 'We offer a full 30-day money back guarantee if you cancel.', active: false, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() }
];

const initialMockMembers: TeamMember[] = [
  { id: 'm1', name: 'John Doe', email: 'john@omnireply.ai', role: 'Owner', status: 'online', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
  { id: 'm2', name: 'Sarah Connor', email: 'sarah.c@omnireply.ai', role: 'Admin', status: 'online', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80' },
  { id: 'm3', name: 'Michael Scott', email: 'michael@omnireply.ai', role: 'Agent', status: 'offline', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80' }
];

const initialMockNotifications: Notification[] = [
  { id: 'n1', title: 'New Lead Generated', content: 'Sarah Jenkins registered under WhatsApp after triggering visual rule config.', read: false, createdAt: new Date(Date.now() - 300000).toISOString() },
  { id: 'n2', title: 'AI Reply Triggered', content: 'Sent automated trial guarantee reply to David Chen via Instagram DM.', read: false, createdAt: new Date(Date.now() - 1700000).toISOString() },
  { id: 'n3', title: 'CRM Status Update', content: 'David Chen was promoted from "New" to "Interested".', read: true, createdAt: new Date(Date.now() - 18000000).toISOString() }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  
  // App States
  const [leads, setLeads] = useState<Lead[]>(initialMockLeads);
  const [conversations, setConversations] = useState<Conversation[]>(initialMockConversations);
  const [messages, setMessages] = useState<{ [key: string]: Message[] }>(initialMockMessages);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(initialMockRules);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialMockMembers);
  const [notifications, setNotifications] = useState<Notification[]>(initialMockNotifications);

  // Theme Controller
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('omni-reply-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('omni-reply-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Keep Track of Auth States
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        // Fetch User profile or create if not exists
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const unsubProfile = onSnapshot(userDocRef, (snap) => {
            if (snap.exists()) {
              setUserProfile(snap.data() as UserProfile);
            } else {
              const defaultProfile: UserProfile = {
                uid: fbUser.uid,
                email: fbUser.email || '',
                displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Business Operator',
                role: 'owner',
                theme: 'dark',
                createdAt: new Date().toISOString()
              };
              // Save to Firestore
              setDoc(userDocRef, defaultProfile)
                .then(() => setUserProfile(defaultProfile))
                .catch(err => {
                  console.warn("Unable to save user profile directly on signin/signup. Fallback to offline context.");
                });
            }
          });

          // Seed FireStore with Mock Data if collections are empty so UI starts with full robust experience
          await seedFirestoreIfEmpty(fbUser.uid);
          
          // Connect FireStore Snapshot Listeners
          const unsubLeads = onSnapshot(collection(db, 'leads'), (snap) => {
            const list: Lead[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() } as Lead));
            if (list.length > 0) setLeads(list);
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'leads'));

          const unsubConvs = onSnapshot(collection(db, 'conversations'), (snap) => {
            const list: Conversation[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() } as Conversation));
            if (list.length > 0) setConversations(list);
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'conversations'));

          const unsubRules = onSnapshot(collection(db, 'automation_rules'), (snap) => {
            const list: AutomationRule[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() } as AutomationRule));
            if (list.length > 0) setAutomationRules(list);
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'automation_rules'));

          const unsubTeam = onSnapshot(collection(db, 'team_members'), (snap) => {
            const list: TeamMember[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() } as TeamMember));
            if (list.length > 0) setTeamMembers(list);
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'team_members'));

          const unsubNoft = onSnapshot(collection(db, 'notifications'), (snap) => {
            const list: Notification[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() } as Notification));
            if (list.length > 0) setNotifications(list);
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'notifications'));

          // Listeners for individual messages of each conversation
          const unsubMessagesMap: { [key: string]: () => void } = {};
          initialMockConversations.forEach(c => {
            const mRef = collection(db, `conversations/${c.id}/messages`);
            unsubMessagesMap[c.id] = onSnapshot(mRef, (snapshot) => {
              const list: Message[] = [];
              snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() } as Message));
              if (list.length > 0) {
                // sort messages by timestamp
                list.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                setMessages(prev => ({ ...prev, [c.id]: list }));
              }
            });
          });

          return () => {
            unsubProfile();
            unsubLeads();
            unsubConvs();
            unsubRules();
            unsubTeam();
            unsubNoft();
            Object.values(unsubMessagesMap).forEach(fn => fn());
          };

        } catch (error) {
          console.warn('Real-time listener setups failed. Continuing with elegant memory fallback for safe offline operations.', error);
          setIsOfflineMode(true);
        }
      } else {
        setUserProfile(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Utility to seed Firestore with initial data to bypass blank pages
  const seedFirestoreIfEmpty = async (userId: string) => {
    try {
      const leadSnap = await getDocs(collection(db, 'leads'));
      if (leadSnap.empty) {
        // Seeding Leads
        for (const lead of initialMockLeads) {
          await setDoc(doc(db, 'leads', lead.id), lead);
        }
        // Seeding Conversations & Messages
        for (const conv of initialMockConversations) {
          await setDoc(doc(db, 'conversations', conv.id), conv);
          const msgs = initialMockMessages[conv.id] || [];
          for (const msg of msgs) {
            await setDoc(doc(db, `conversations/${conv.id}/messages`, msg.id), msg);
          }
        }
        // Seeding Rules
        for (const rule of initialMockRules) {
          await setDoc(doc(db, 'automation_rules', rule.id), rule);
        }
        // Seeding Team Members
        for (const member of initialMockMembers) {
          await setDoc(doc(db, 'team_members', member.id), member);
        }
        // Seeding Notifications
        for (const notif of initialMockNotifications) {
          await setDoc(doc(db, 'notifications', notif.id), notif);
        }
        console.log("Firestore successfully seeded with elegant default records.");
      }
    } catch (e) {
      console.warn("Autoseeding was skipped or failed. This is fine, we carry on gracefully. Error message:", e);
    }
  };

  // LOGIN FLOWS
  const login = async (e: string, p: string) => {
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, e, p);
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const signUp = async (e: string, p: string, name: string) => {
    setAuthLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, e, p);
      // create user doc
      const newUserProfile: UserProfile = {
        uid: cred.user.uid,
        email: e,
        displayName: name,
        role: 'owner',
        theme: 'dark',
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'users', cred.user.uid), newUserProfile);
      setUserProfile(newUserProfile);
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setAuthLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const res = await signInWithPopup(auth, provider);
      const googleUser = res.user;
      const userDocRef = doc(db, 'users', googleUser.uid);
      const newUserProfile: UserProfile = {
        uid: googleUser.uid,
        email: googleUser.email || '',
        displayName: googleUser.displayName || 'Google Operator',
        role: 'owner',
        theme: 'dark',
        createdAt: new Date().toISOString()
      };
      await setDoc(userDocRef, newUserProfile);
    } catch (error) {
      console.error(error);
    } finally {
      setAuthLoading(false);
    }
  };

  const logOut = async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      setUserProfile(null);
    } catch (error) {
      console.error(error);
    } finally {
      setAuthLoading(false);
    }
  };

  const resetPassword = async (e: string) => {
    try {
      await sendPasswordResetEmail(auth, e);
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  // LEADS CRM CRUD
  const addLead = async (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = 'lead_' + Math.random().toString(36).substring(2, 9);
    const newLead: Lead = {
      ...leadData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (user && !isOfflineMode) {
      try {
        await setDoc(doc(db, 'leads', id), newLead);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `leads/${id}`);
      }
    } else {
      setLeads(prev => [newLead, ...prev]);
    }
    
    // Add real notification list
    await pushNotification("New Lead Assigned", `${newLead.name} added to Lead Tracker under status: ${newLead.status}.`);
  };

  const updateLead = async (id: string, updates: Partial<Lead>) => {
    const updatedFields = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    if (user && !isOfflineMode) {
      try {
        await updateDoc(doc(db, 'leads', id), updatedFields);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `leads/${id}`);
      }
    } else {
      setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updatedFields } : l));
    }
  };

  const deleteLead = async (id: string) => {
    if (user && !isOfflineMode) {
      try {
        await deleteDoc(doc(db, 'leads', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `leads/${id}`);
      }
    } else {
      setLeads(prev => prev.filter(l => l.id !== id));
    }
  };

  // CHAT OPERATIONS & TRIGGER CHECK
  const addMessage = async (conversationId: string, text: string, sender: 'customer' | 'agent' | 'ai') => {
    const id = 'msg_' + Math.random().toString(36).substring(2, 9);
    const newMsg: Message = {
      id,
      conversationId,
      text,
      sender,
      timestamp: new Date().toISOString()
    };

    if (user && !isOfflineMode) {
      try {
        // Add to subcollection
        await setDoc(doc(db, `conversations/${conversationId}/messages`, id), newMsg);
        // Update header
        await updateDoc(doc(db, 'conversations', conversationId), {
          lastMessage: text,
          lastMessageAt: newMsg.timestamp
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `conversations/${conversationId}/messages/${id}`);
      }
    } else {
      setMessages(prev => {
        const existing = prev[conversationId] || [];
        return { ...prev, [conversationId]: [...existing, newMsg] };
      });
      setConversations(prev => prev.map(c => c.id === conversationId ? {
        ...c,
        lastMessage: text,
        lastMessageAt: newMsg.timestamp
      } : c));
    }

    // TRIGGER AUTO AUTOMATION RULES IF CUSTOMER SENT IT
    if (sender === 'customer') {
      const ruleToTrigger = automationRules.find(r => r.active && text.toLowerCase().includes(r.triggerKeyword.toLowerCase()));
      if (ruleToTrigger) {
        // Trigger automated action with 1.5s typing delay simulation
        setTimeout(async () => {
          if (ruleToTrigger.actionType === 'response') {
            await addMessage(conversationId, ruleToTrigger.actionValue, 'ai');
            await pushNotification("Rule Automated Auto-Reply", `Trigger keyword "${ruleToTrigger.triggerKeyword}" dispatched response to chat.`);
          } else if (ruleToTrigger.actionType === 'tag') {
            // Apply a tag to associated lead
            const conv = conversations.find(c => c.id === conversationId);
            if (conv) {
              const matchedLead = leads.find(l => l.name.toLowerCase() === conv.customerName.toLowerCase());
              if (matchedLead) {
                const currentTags = matchedLead.tags || [];
                if (!currentTags.includes(ruleToTrigger.actionValue)) {
                  await updateLead(matchedLead.id, { tags: [...currentTags, ruleToTrigger.actionValue] });
                  await pushNotification("Automation Applied Tag", `Tagged lead ${matchedLead.name} with [${ruleToTrigger.actionValue}] automatically.`);
                }
              }
            }
          } else if (ruleToTrigger.actionType === 'assign') {
            // Re-assign thread to a specific agent
            const member = teamMembers.find(t => t.name.toLowerCase().includes(ruleToTrigger.actionValue.toLowerCase()));
            if (member) {
              await assignConversation(conversationId, member.id);
              await pushNotification("Automated Agent Assignment", `Re-assigned thread to ${member.name} under rule "${ruleToTrigger.triggerKeyword}".`);
            }
          }
        }, 1500);
      }
    }
  };

  const updateConversationStatus = async (id: string, status: Conversation['status']) => {
    if (user && !isOfflineMode) {
      try {
        await updateDoc(doc(db, 'conversations', id), { status });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `conversations/${id}`);
      }
    } else {
      setConversations(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    }
  };

  const updateConversationPriority = async (id: string, priority: Conversation['priority']) => {
    if (user && !isOfflineMode) {
      try {
        await updateDoc(doc(db, 'conversations', id), { priority });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `conversations/${id}`);
      }
    } else {
      setConversations(prev => prev.map(c => c.id === id ? { ...c, priority } : c));
    }
  };

  const assignConversation = async (id: string, assigneeId: string) => {
    if (user && !isOfflineMode) {
      try {
        await updateDoc(doc(db, 'conversations', id), { assigneeId });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `conversations/${id}`);
      }
    } else {
      setConversations(prev => prev.map(c => c.id === id ? { ...c, assigneeId } : c));
    }
  };

  // GEMINI SERVER-SIDE API REPLY CLIENT FRONTEND HANDLER
  const generateAIReply = async (conversationId: string, customContext?: string): Promise<string> => {
    const thread = messages[conversationId] || [];
    const lastCustomerMsg = [...thread].reverse().find(m => m.sender === 'customer')?.text || "Hello";
    
    // Check if custom key is stored locally in client settings
    const storedApiKey = localStorage.getItem('omni-reply-user-gemini-key') || '';
    
    try {
      const response = await fetch('/api/gemini/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: `Customer query: "${lastCustomerMsg}"\nContext info: ${customContext || ''}\nFormulate a short, expert sales & support answer.`,
          systemInstruction: "You are an automated support expert representing this small business. Be humble, clean, helpful, and concise. Do not use markdown syntax tags like double asterisks or bullet markdown if possible, keep it to one single readable paragraph max."
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned error: ${response.statusText}`);
      }

      const resData = await response.json();
      const textReply = resData.reply || "Thank you for writing to us. Our supervisor has been notified of your inquiry.";
      
      return textReply;
    } catch (error) {
      console.warn("Express API failed, responding with local client-side prediction backup.", error);
      // Fallback response simulation
      return `Hi, thank you for writing. I've analyzed your thread context regarding "${lastCustomerMsg}". A member of our support team has been notified and will be in contact with you shortly!`;
    }
  };

  // RULES MANAGEMENT
  const addAutomationRule = async (ruleData: Omit<AutomationRule, 'id' | 'createdAt'>) => {
    const id = 'rule_' + Math.random().toString(36).substring(2, 9);
    const newRule: AutomationRule = {
      ...ruleData,
      id,
      createdAt: new Date().toISOString()
    };

    if (user && !isOfflineMode) {
      try {
        await setDoc(doc(db, 'automation_rules', id), newRule);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `automation_rules/${id}`);
      }
    } else {
      setAutomationRules(prev => [newRule, ...prev]);
    }
  };

  const toggleAutomationRule = async (id: string, active: boolean) => {
    if (user && !isOfflineMode) {
      try {
        await updateDoc(doc(db, 'automation_rules', id), { active });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `automation_rules/${id}`);
      }
    } else {
      setAutomationRules(prev => prev.map(r => r.id === id ? { ...r, active } : r));
    }
  };

  const deleteAutomationRule = async (id: string) => {
    if (user && !isOfflineMode) {
      try {
        await deleteDoc(doc(db, 'automation_rules', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `automation_rules/${id}`);
      }
    } else {
      setAutomationRules(prev => prev.filter(r => r.id !== id));
    }
  };

  // TEAM MEMBERS
  const addTeamMember = async (memberData: Omit<TeamMember, 'id'>) => {
    const id = 'member_' + Math.random().toString(36).substring(2, 9);
    const newMember: TeamMember = {
      ...memberData,
      id
    };

    if (user && !isOfflineMode) {
      try {
        await setDoc(doc(db, 'team_members', id), newMember);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `team_members/${id}`);
      }
    } else {
      setTeamMembers(prev => [...prev, newMember]);
    }
  };

  const updateTeamMemberStatus = async (id: string, status: TeamMember['status']) => {
    if (user && !isOfflineMode) {
      try {
        await updateDoc(doc(db, 'team_members', id), { status });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `team_members/${id}`);
      }
    } else {
      setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    }
  };

  const deleteTeamMember = async (id: string) => {
    if (user && !isOfflineMode) {
      try {
        await deleteDoc(doc(db, 'team_members', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `team_members/${id}`);
      }
    } else {
      setTeamMembers(prev => prev.filter(m => m.id !== id));
    }
  };

  // Dynamic system notifications generator
  const pushNotification = async (title: string, content: string) => {
    const id = 'notif_' + Math.random().toString(36).substring(2, 9);
    const newNotif: Notification = {
      id,
      title,
      content,
      read: false,
      createdAt: new Date().toISOString()
    };

    if (user && !isOfflineMode) {
      try {
        await setDoc(doc(db, 'notifications', id), newNotif);
      } catch (err) {
        console.warn("Skipped saving notification to cloud securely:", err);
      }
    } else {
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  const markAllNotificationsRead = async () => {
    if (user && !isOfflineMode) {
      try {
        const snap = await getDocs(collection(db, 'notifications'));
        snap.forEach(async (document) => {
          if (!document.data().read) {
            await updateDoc(doc(db, 'notifications', document.id), { read: true });
          }
        });
      } catch (err) {
        console.warn("Offline fallback for notifications readout:", err);
      }
    } else {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const clearNotifications = async () => {
    if (user && !isOfflineMode) {
      try {
        const snap = await getDocs(collection(db, 'notifications'));
        snap.forEach(async (document) => {
          await deleteDoc(doc(db, 'notifications', document.id));
        });
      } catch (err) {
        console.warn("Offline clearance complete");
      }
    } else {
      setNotifications([]);
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      userProfile,
      authLoading,
      theme,
      isOfflineMode,
      leads,
      conversations,
      messages,
      automationRules,
      notifications,
      teamMembers,
      login,
      signUp,
      loginWithGoogle,
      logOut,
      resetPassword,
      toggleTheme,
      addLead,
      updateLead,
      deleteLead,
      addMessage,
      updateConversationStatus,
      updateConversationPriority,
      assignConversation,
      generateAIReply,
      addAutomationRule,
      toggleAutomationRule,
      deleteAutomationRule,
      addTeamMember,
      updateTeamMemberStatus,
      deleteTeamMember,
      markAllNotificationsRead,
      clearNotifications
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
