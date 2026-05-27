import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  UserProfile, 
  Lead, 
  Conversation, 
  Message, 
  AutomationRule, 
  Notification, 
  TeamMember,
  LeadStatus,
  ConversationPriority,
  ConversationStatus,
  ChannelType
} from '../types';

// Pre-populated realistic demo data for pristine default viewing in Hackathon MVP
const defaultLeads: Lead[] = [
  {
    id: "lead-1",
    name: "Sarah Jenkins",
    email: "sarah.jenkins@techcorp.io",
    phone: "+1 (555) 0192-384",
    status: "Interested",
    source: "WhatsApp",
    tags: ["Enterprise", "Pricing", "Retail"],
    notes: "Wants an auto-reply integration for 50 sales agents across North America. Emailed her the catalog.",
    lastActive: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() // 2 days ago
  },
  {
    id: "lead-2",
    name: "Elena Rostova",
    email: "elena.r@rostov-design.com",
    phone: "+44 (20) 7946-092",
    status: "Follow-up",
    source: "Instagram",
    tags: ["Influencer", "Agency", "UK"],
    notes: "E-commerce shop designer. Reached out about our white-label SaaS agency affiliate partnership Program.",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString()
  },
  {
    id: "lead-3",
    name: "David Chen",
    email: "dchen_dev@gmail.com",
    phone: "+1 (555) 048-2831",
    status: "Converted",
    source: "Website Chat",
    tags: ["VIP", "SaaS", "Annual"],
    notes: "Completed signup using annual coupon codes. Upgraded to Professional Tier dashboard.",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString()
  },
  {
    id: "lead-4",
    name: "Marcus Aurelius",
    email: "philosopher_marcus@rome.it",
    phone: "+39 06 6982",
    status: "New",
    source: "Facebook",
    tags: ["Inquiry", "Developer"],
    notes: "Requested webhook docs for synchronizing automated responses directly to internal ERP servers.",
    lastActive: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
  },
  {
    id: "lead-5",
    name: "Chloe Patel",
    email: "chloe.p@marketingedge.co",
    phone: "+61 2 9382 0482",
    status: "Closed",
    source: "Website Chat",
    tags: ["Spam", "Unqualified"],
    notes: "Random bot submission offering SEO listing upgrades. Marked disqualified.",
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString()
  }
];

const defaultConversations: Conversation[] = [
  {
    id: "conv-1",
    customerName: "Sarah Jenkins",
    channel: "WhatsApp",
    lastMessage: "Is there an additional fee for connecting custom AI templates?",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    priority: "High",
    status: "Open",
    assigneeId: "team-1",
    leadId: "lead-1"
  },
  {
    id: "conv-2",
    customerName: "Elena Rostova",
    channel: "Instagram",
    lastMessage: "I see your auto-reply pricing tier. Do you support multi-brands?",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    priority: "Medium",
    status: "Open",
    assigneeId: "team-2",
    leadId: "lead-2"
  },
  {
    id: "conv-3",
    customerName: "Marcus Aurelius",
    channel: "Facebook",
    lastMessage: "What is your support SLA on Sundays?",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    priority: "High",
    status: "Open",
    assigneeId: "team-1",
    leadId: "lead-4"
  },
  {
    id: "conv-4",
    customerName: "David Chen",
    channel: "Website Chat",
    lastMessage: "Everything works. Thanks for the swift support setup!",
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
    priority: "Low",
    status: "Resolved",
    assigneeId: "team-3",
    leadId: "lead-3"
  }
];

const defaultMessages: Message[] = [
  // Conversation 1
  {
    id: "msg-1-1",
    conversationId: "conv-1",
    sender: "Customer",
    text: "Hello! Inquiry regarding OmniReply AI configurations.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: "msg-1-2",
    conversationId: "conv-1",
    sender: "Agent",
    text: "Hi Sarah! Welcome to OmniReply AI. I would love to answer any setup questions.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString()
  },
  {
    id: "msg-1-3",
    conversationId: "conv-1",
    sender: "Customer",
    text: "Is there an additional fee for connecting custom AI templates?",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  },
  // Conversation 2
  {
    id: "msg-2-1",
    conversationId: "conv-2",
    sender: "Customer",
    text: "I see your auto-reply pricing tier. Do you support multi-brands?",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
  },
  // Conversation 3
  {
    id: "msg-3-1",
    conversationId: "conv-3",
    sender: "Customer",
    text: "Hello, looking to sync this auto-replier with our database. What is your support SLA on Sundays?",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  },
  // Conversation 4
  {
    id: "msg-4-1",
    conversationId: "conv-4",
    sender: "Customer",
    text: "Hi, I just upgraded to annual, do I get the VIP onboarding session?",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString()
  },
  {
    id: "msg-4-2",
    conversationId: "conv-4",
    sender: "Agent",
    text: "Yes David, we've scheduled an engineer to hop on tomorrow. Check your email for Calendly link!",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25.5).toISOString()
  },
  {
    id: "msg-4-3",
    conversationId: "conv-4",
    sender: "Customer",
    text: "Everything works. Thanks for the swift support setup!",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString()
  }
];

const defaultRules: AutomationRule[] = [
  {
    id: "rule-1",
    trigger: "pricing",
    type: "Auto Reply",
    action: "OmniReply AI Plans:\n- Starter: $29/mo (1 automated channel)\n- Professional: $79/mo (Multi-channel + Unified CRM)\n- Enterprise: $199/mo (Custom LLMs)\nBilled annually with 20% savings.",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
  },
  {
    id: "rule-2",
    trigger: "demo",
    type: "Auto Reply",
    action: "Excellent, we'd love to host an interactive 1-to-1 live demo showing OmniReply AI in action! Secure your preferred schedule at calendly.com/omnireply-mvp",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString()
  },
  {
    id: "rule-3",
    trigger: "support",
    type: "Support Tag",
    action: "Agent Handover triggered automatically.",
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
  }
];

const defaultTeam: TeamMember[] = [
  {
    id: "team-1",
    name: "Marcus Brody",
    role: "Admin",
    status: "Online",
    assignedConversationsCount: 2
  },
  {
    id: "team-2",
    name: "Lisa Vance",
    role: "Support Specialist",
    status: "Online",
    assignedConversationsCount: 1
  },
  {
    id: "team-3",
    name: "Arthur Dent",
    role: "Sales Associate",
    status: "Away",
    assignedConversationsCount: 1
  }
];

const defaultNotifications: Notification[] = [
  {
    id: "notif-1",
    title: "New WhatsApp Lead",
    body: "Sarah Jenkins matched interest status via automated auto-reply response.",
    channel: "WhatsApp",
    isRead: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  },
  {
    id: "notif-2",
    title: "Automation Triggered",
    body: "Auto-reply dispatched for Marcus Aurelius on Facebook Messenger under 'support' keyword.",
    channel: "Facebook",
    isRead: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  },
  {
    id: "notif-3",
    title: "System Update Complete",
    body: "Gemini 3.5-Flash processing pipelines have been upgraded globally.",
    isRead: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString()
  }
];

interface SaaSContextType {
  // Authentication Space
  fUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  authLoading: boolean;
  logIn: (e: string, p: string) => Promise<void>;
  signUp: (email: string, pass: string, name: string, company: string) => Promise<void>;
  logOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  updateProfileSettings: (name: string, company: string, customApiKey: string) => Promise<void>;

  // SaaS CRM & Features Space
  leads: Lead[];
  conversations: Conversation[];
  messages: Message[];
  rules: AutomationRule[];
  notifications: Notification[];
  team: TeamMember[];
  
  // Settings / Core state
  customGeminiKey: string;
  setCustomGeminiKey: (k: string) => void;
  uiTheme: 'light' | 'dark';
  setUiTheme: (t: 'light' | 'dark') => void;
  autoReplyEnabled: boolean;
  setAutoReplyEnabled: (enabled: boolean) => void;
  aiTypingMap: {[convId: string]: boolean};
  setAiTypingMap: React.Dispatch<React.SetStateAction<{[convId: string]: boolean}>>;

  // Mutators & Workflows
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'lastActive'>) => Promise<Lead>;
  updateLeadStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  updateLeadNotes: (leadId: string, notes: string) => Promise<void>;
  deleteLead: (leadId: string) => Promise<void>;
  
  addMessage: (convId: string, text: string, sender: 'Customer' | 'Agent' | 'AI') => Promise<void>;
  resolveConversation: (convId: string) => Promise<void>;
  updateConversationPriority: (convId: string, priority: ConversationPriority) => Promise<void>;
  linkConversationLead: (convId: string, leadId: string) => Promise<void>;
  
  generateAIReply: (convId: string) => Promise<string>;
  
  addRule: (rule: Omit<AutomationRule, 'id' | 'createdAt'>) => Promise<void>;
  toggleRuleActive: (ruleId: string) => Promise<void>;
  deleteRule: (ruleId: string) => Promise<void>;
  
  addTeamMember: (member: Omit<TeamMember, 'id'>) => Promise<void>;
  updateTeamStatus: (memberId: string, status: 'Online' | 'Offline' | 'Away') => Promise<void>;

  markNotificationsRead: () => void;
}

const SaaSContext = createContext<SaaSContextType | undefined>(undefined);

export function SaaSProvider({ children }: { children: React.ReactNode }) {
  // Auth state
  const [fUser, setFUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Settings
  const [customGeminiKey, setCustomGeminiKeyState] = useState<string>(() => {
    return localStorage.getItem('omnireply_gemini_key') || '';
  });
  const [uiTheme, setUiThemeState] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('omnireply_theme') as 'light' | 'dark') || 'dark';
  });
  const [autoReplyEnabled, setAutoReplyEnabledState] = useState<boolean>(() => {
    const stored = localStorage.getItem('omnireply_auto_reply_enabled');
    return stored === null ? true : stored === 'true';
  });
  const [aiTypingMap, setAiTypingMap] = useState<{[convId: string]: boolean}>({});

  const setAutoReplyEnabled = (enabled: boolean) => {
    setAutoReplyEnabledState(enabled);
    localStorage.setItem('omnireply_auto_reply_enabled', String(enabled));
  };

  // Client dynamic state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);

  const processedMessagesRef = React.useRef<Set<string>>(new Set());

  // On mount, load initial state from localStorage or load the polished defaults
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  useEffect(() => {
    // Apply standard browser theme layout styling
    document.documentElement.classList.toggle('dark', uiTheme === 'dark');
  }, [uiTheme]);

  // Auth Listener mapping standard Firebase User Session along with real-time active listeners
  useEffect(() => {
    let unsubLeads = () => {};
    let unsubConvs = () => {};
    let unsubRules = () => {};
    let unsubNotifs = () => {};
    let unsubTeam = () => {};
    let unsubMessagesMap: { [key: string]: () => void } = {};

    const unsubscribe = onAuthStateChanged(auth, async (parsedUser) => {
      setFUser(parsedUser);
      
      // Clean up previous listeners
      unsubLeads();
      unsubConvs();
      unsubRules();
      unsubNotifs();
      unsubTeam();
      Object.values(unsubMessagesMap).forEach(unsub => unsub());
      unsubMessagesMap = {};

      if (parsedUser) {
        // Authenticated! Attempt to load user profile document
        const userDocRef = doc(db, 'users', parsedUser.uid);
        try {
          const uDoc = await getDoc(userDocRef);
          if (uDoc.exists()) {
            const data = uDoc.data() as UserProfile;
            setUserProfile(data);
            if (data.geminiApiKey) {
              setCustomGeminiKey(data.geminiApiKey);
            }
          } else {
            // Profile doesn't exist yet, initialize it
            const newProfile: UserProfile = {
              uid: parsedUser.uid,
              email: parsedUser.email || '',
              displayName: parsedUser.displayName || parsedUser.email?.split('@')[0] || 'Member',
              companyName: 'My Startup Business',
              role: 'Owner',
              createdAt: new Date().toISOString()
            };
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (error) {
          console.error("Error reading authenticated user profile", error);
        }

        // --- Subscribe to Firestore Collections with default seeding fallback ---
        
        // 1. Leads
        try {
          unsubLeads = onSnapshot(collection(db, 'leads'), async (snapshot) => {
            if (snapshot.empty) {
              for (const lead of defaultLeads) {
                await setDoc(doc(db, 'leads', lead.id), lead);
              }
            } else {
              const fetchedLeads: Lead[] = [];
              snapshot.forEach(docSnap => {
                fetchedLeads.push(docSnap.data() as Lead);
              });
              fetchedLeads.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
              setLeads(fetchedLeads);
              persistLocally('omnireply_leads', fetchedLeads);
            }
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'leads'));
        } catch (e) {
          console.error("Error setting up leads listener", e);
        }

        // 2. Conversations and nested Messages
        try {
          unsubConvs = onSnapshot(collection(db, 'conversations'), async (snapshot) => {
            if (snapshot.empty) {
              for (const conv of defaultConversations) {
                await setDoc(doc(db, 'conversations', conv.id), conv);
              }
            } else {
              const fetchedConvs: Conversation[] = [];
              snapshot.forEach(docSnap => {
                fetchedConvs.push(docSnap.data() as Conversation);
              });
              fetchedConvs.sort((a,b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
              setConversations(fetchedConvs);
              persistLocally('omnireply_conversations', fetchedConvs);

              // Setup messages subcollection nested observers for each active conversation
              snapshot.forEach(docSnap => {
                const convId = docSnap.id;
                if (!unsubMessagesMap[convId]) {
                  unsubMessagesMap[convId] = onSnapshot(collection(db, 'conversations', convId, 'messages'), async (msgSnap) => {
                    if (msgSnap.empty) {
                      const relevantDefaults = defaultMessages.filter(m => m.conversationId === convId);
                      for (const msg of relevantDefaults) {
                        await setDoc(doc(db, 'conversations', convId, 'messages', msg.id), msg);
                      }
                    } else {
                      const listMsgs: Message[] = [];
                      msgSnap.forEach(mDoc => {
                        listMsgs.push(mDoc.data() as Message);
                      });
                      setMessages(prev => {
                        const filtered = prev.filter(m => m.conversationId !== convId);
                        const sortedMerged = [...filtered, ...listMsgs].sort((a,b) => a.timestamp.localeCompare(b.timestamp));
                        persistLocally('omnireply_messages', sortedMerged);
                        return sortedMerged;
                      });

                      // Real-time Firestore sync trigger for external/internal incoming customer messages
                      msgSnap.docChanges().forEach((change) => {
                        if (change.type === 'added') {
                          const mData = change.doc.data() as Message;
                          if (mData.sender === 'Customer') {
                            const msgTime = new Date(mData.timestamp).getTime();
                            const now = Date.now();
                            if (now - msgTime < 12000) {
                              const lowerText = mData.text.toLowerCase().trim();
                              const matchedRule = rules.find(r => r.isActive && lowerText.includes(r.trigger.toLowerCase().trim()));
                              if (!matchedRule) {
                                triggerAutoReply(convId, mData);
                              }
                            }
                          }
                        }
                      });
                    }
                  }, (err) => handleFirestoreError(err, OperationType.LIST, `conversations/${convId}/messages`));
                }
              });
            }
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'conversations'));
        } catch (e) {
          console.error("Error setting up conversations listener", e);
        }

        // 3. Automation Rules
        try {
          unsubRules = onSnapshot(collection(db, 'automation_rules'), async (snapshot) => {
            if (snapshot.empty) {
              for (const rule of defaultRules) {
                await setDoc(doc(db, 'automation_rules', rule.id), rule);
              }
            } else {
              const fetchedRules: AutomationRule[] = [];
              snapshot.forEach(docSnap => {
                fetchedRules.push(docSnap.data() as AutomationRule);
              });
              fetchedRules.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
              setRules(fetchedRules);
              persistLocally('omnireply_rules', fetchedRules);
            }
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'automation_rules'));
        } catch (e) {
          console.error("Error setting up automation rules listener", e);
        }

        // 4. Notifications
        try {
          unsubNotifs = onSnapshot(collection(db, 'notifications'), async (snapshot) => {
            if (snapshot.empty) {
              for (const notif of defaultNotifications) {
                await setDoc(doc(db, 'notifications', notif.id), notif);
              }
            } else {
              const fetchedNotifs: Notification[] = [];
              snapshot.forEach(docSnap => {
                fetchedNotifs.push(docSnap.data() as Notification);
              });
              fetchedNotifs.sort((a,b) => b.timestamp.localeCompare(a.timestamp));
              setNotifications(fetchedNotifs);
              persistLocally('omnireply_notifications', fetchedNotifs);
            }
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'notifications'));
        } catch (e) {
          console.error("Error setting up notifications listener", e);
        }

        // 5. Team Members
        try {
          unsubTeam = onSnapshot(collection(db, 'team_members'), async (snapshot) => {
            if (snapshot.empty) {
              for (const member of defaultTeam) {
                await setDoc(doc(db, 'team_members', member.id), member);
              }
            } else {
              const fetchedTeam: TeamMember[] = [];
              snapshot.forEach(docSnap => {
                fetchedTeam.push(docSnap.data() as TeamMember);
              });
              setTeam(fetchedTeam);
              persistLocally('omnireply_team', fetchedTeam);
            }
          }, (err) => handleFirestoreError(err, OperationType.LIST, 'team_members'));
        } catch (e) {
          console.error("Error setting up team members listener", e);
        }

      } else {
        setUserProfile(null);
        // Load default/local values for guest mode
        const localLeads = localStorage.getItem('omnireply_leads');
        const localConvs = localStorage.getItem('omnireply_conversations');
        const localMsgs = localStorage.getItem('omnireply_messages');
        const localRules = localStorage.getItem('omnireply_rules');
        const localNotifs = localStorage.getItem('omnireply_notifications');
        const localTeam = localStorage.getItem('omnireply_team');

        setLeads(localLeads ? JSON.parse(localLeads) : defaultLeads);
        setConversations(localConvs ? JSON.parse(localConvs) : defaultConversations);
        setMessages(localMsgs ? JSON.parse(localMsgs) : defaultMessages);
        setRules(localRules ? JSON.parse(localRules) : defaultRules);
        setNotifications(localNotifs ? JSON.parse(localNotifs) : defaultNotifications);
        setTeam(localTeam ? JSON.parse(localTeam) : defaultTeam);
      }
      setAuthLoading(false);
    });

    return () => {
      unsubscribe();
      unsubLeads();
      unsubConvs();
      unsubRules();
      unsubNotifs();
      unsubTeam();
      Object.values(unsubMessagesMap).forEach(unsub => unsub());
    };
  }, []);

  // Sync state helpers for offline-first local storage fallback
  const persistLocally = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // State mutation methods with dynamic dual support (Firebase + Local fallback)

  const logIn = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (e: any) {
      console.error("Login failed: ", e.message);
      throw e;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      
      const userDocRef = doc(db, 'users', cred.user.uid);
      const userSnap = await getDoc(userDocRef);
      if (!userSnap.exists()) {
        const newProfile: UserProfile = {
          uid: cred.user.uid,
          email: cred.user.email || '',
          displayName: cred.user.displayName || 'Member',
          companyName: 'My Business',
          role: 'Owner',
          createdAt: new Date().toISOString()
        };
        await setDoc(userDocRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (e: any) {
      console.error("Google sign in failed: ", e.message);
      throw e;
    }
  };

  const signUp = async (email: string, pass: string, name: string, company: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        email: email,
        displayName: name,
        companyName: company,
        role: 'Owner',
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      setUserProfile(newProfile);
    } catch (e: any) {
      console.error("Sign up failed: ", e.message);
      throw e;
    }
  };

  const logOut = async () => {
    await signOut(auth);
    setFUser(null);
    setUserProfile(null);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updateProfileSettings = async (name: string, company: string, customApiKey: string) => {
    if (fUser) {
      try {
        const profileRef = doc(db, 'users', fUser.uid);
        await updateDoc(profileRef, {
          displayName: name,
          companyName: company,
          geminiApiKey: customApiKey
        });
        setUserProfile(prev => prev ? { ...prev, displayName: name, companyName: company, geminiApiKey: customApiKey } : null);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${fUser.uid}`);
      }
    } else {
      setUserProfile(prev => prev ? { ...prev, displayName: name, companyName: company, geminiApiKey: customApiKey } : {
        uid: 'guest',
        email: 'guest@omnireply.io',
        displayName: name,
        companyName: company,
        role: 'Owner',
        geminiApiKey: customApiKey,
        createdAt: new Date().toISOString()
      });
    }
    setCustomGeminiKey(customApiKey);
  };

  const setCustomGeminiKey = (key: string) => {
    setCustomGeminiKeyState(key);
    localStorage.setItem('omnireply_gemini_key', key);
  };

  const setUiTheme = (theme: 'light' | 'dark') => {
    setUiThemeState(theme);
    localStorage.setItem('omnireply_theme', theme);
  };

  // Leads mutators
  const addLead = async (leadInput: Omit<Lead, 'id' | 'createdAt' | 'lastActive'>) => {
    const newLead: Lead = {
      ...leadInput,
      id: 'lead-' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString()
    };
    
    const updated = [newLead, ...leads];
    setLeads(updated);
    persistLocally('omnireply_leads', updated);

    if (fUser) {
      try {
        await setDoc(doc(db, 'leads', newLead.id), newLead);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `leads/${newLead.id}`);
      }
    }
    return newLead;
  };

  const updateLeadStatus = async (leadId: string, status: LeadStatus) => {
    const updated = leads.map(l => l.id === leadId ? { ...l, status, lastActive: new Date().toISOString() } : l);
    setLeads(updated);
    persistLocally('omnireply_leads', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'leads', leadId), { status, lastActive: new Date().toISOString() });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `leads/${leadId}`);
      }
    }
  };

  const updateLeadNotes = async (leadId: string, notes: string) => {
    const updated = leads.map(l => l.id === leadId ? { ...l, notes, lastActive: new Date().toISOString() } : l);
    setLeads(updated);
    persistLocally('omnireply_leads', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'leads', leadId), { notes, lastActive: new Date().toISOString() });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `leads/${leadId}`);
      }
    }
  };

  const deleteLead = async (leadId: string) => {
    const updated = leads.filter(l => l.id !== leadId);
    setLeads(updated);
    persistLocally('omnireply_leads', updated);

    if (fUser) {
      try {
        await deleteDoc(doc(db, 'leads', leadId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `leads/${leadId}`);
      }
    }
  };

  // Inbox threads mapping auto replies checking triggers
  const addMessage = async (convId: string, text: string, sender: 'Customer' | 'Agent' | 'AI') => {
    const newMsg: Message = {
      id: 'msg-' + Math.random().toString(36).substr(2, 9),
      conversationId: convId,
      sender,
      text,
      timestamp: new Date().toISOString()
    };

    const updatedMsgs = [...messages, newMsg];
    setMessages(updatedMsgs);
    persistLocally('omnireply_messages', updatedMsgs);

    // Update conversation state info
    const updatedConvs = conversations.map(c => {
      if (c.id === convId) {
        return {
          ...c,
          lastMessage: text,
          lastMessageAt: new Date().toISOString(),
          status: sender === 'Customer' ? ('Open' as const) : c.status
        };
      }
      return c;
    });
    setConversations(updatedConvs);
    persistLocally('omnireply_conversations', updatedConvs);

    // Dynamic Keyword Trigger Automation scanning
    if (sender === 'Customer') {
      const lowerText = text.toLowerCase().trim();
      const matchedRule = rules.find(r => r.isActive && lowerText.includes(r.trigger.toLowerCase().trim()));
      
      if (matchedRule) {
        // Trigger simulated automatic reply sequence
        setTimeout(() => {
          const autoResponseText = matchedRule.action;
          const ruleType = matchedRule.type;

          // Dispatch reply
          addMessage(convId, autoResponseText, 'AI');

          // Add automation triggered notification
          const newNotif: Notification = {
            id: 'notif-' + Math.random().toString(36).substr(2, 9),
            title: `Auto-Reply Triggered (${matchedRule.trigger})`,
            body: `Automatically replied via key triggers for search keyword '${matchedRule.trigger}'.`,
            channel: conversations.find(c => c.id === convId)?.channel || 'Inbox',
            isRead: false,
            timestamp: new Date().toISOString()
          };
          setNotifications(prev => {
            const up = [newNotif, ...prev];
            persistLocally('omnireply_notifications', up);
            return up;
          });

          // CRM callback webhook automation
          if (ruleType === 'Create Lead') {
            const conv = conversations.find(c => c.id === convId);
            if (conv && !conv.leadId) {
              addLead({
                name: conv.customerName,
                email: `${conv.customerName.toLowerCase().replace(/\s+/g, '')}@lead-inbox.com`,
                phone: '+1 (555) 0100-200',
                status: 'New',
                source: conv.channel,
                tags: ['Auto-Captured', matchedRule.trigger],
                notes: 'Created automatically via keyword automation match.'
              });
            }
          }
        }, 1200);
      } else if (autoReplyEnabled) {
        triggerAutoReply(convId, newMsg);
      }
    }

    if (fUser) {
      try {
        await setDoc(doc(db, 'conversations', convId, 'messages', newMsg.id), newMsg);
        await updateDoc(doc(db, 'conversations', convId), {
          lastMessage: text,
          lastMessageAt: new Date().toISOString(),
          status: sender === 'Customer' ? 'Open' : 'Pending'
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}/messages/${newMsg.id}`);
      }
    }
  };

  const resolveConversation = async (convId: string) => {
    const updated = conversations.map(c => c.id === convId ? { ...c, status: 'Resolved' as const } : c);
    setConversations(updated);
    persistLocally('omnireply_conversations', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'conversations', convId), { status: 'Resolved' });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `conversations/${convId}`);
      }
    }
  };

  const updateConversationPriority = async (convId: string, priority: ConversationPriority) => {
    const updated = conversations.map(c => c.id === convId ? { ...c, priority } : c);
    setConversations(updated);
    persistLocally('omnireply_conversations', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'conversations', convId), { priority });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `conversations/${convId}`);
      }
    }
  };

  const linkConversationLead = async (convId: string, leadId: string) => {
    const updated = conversations.map(c => c.id === convId ? { ...c, leadId } : c);
    setConversations(updated);
    persistLocally('omnireply_conversations', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'conversations', convId), { leadId });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `conversations/${convId}`);
      }
    }
  };

  // AI Reply dispatcher interfacing with server proxy route secure endpoints
  const generateAIReply = async (convId: string): Promise<string> => {
    const conversation = conversations.find(c => c.id === convId);
    if (!conversation) return '';

    // Extract current thread history to give AI relevant visual content
    const thread = messages
      .filter(m => m.conversationId === convId)
      .slice(-4)
      .map(m => `${m.sender}: ${m.text}`)
      .join('\n');

    try {
      const response = await fetch('/api/gemini/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerMessage: conversation.lastMessage,
          context: `You are replying inside a ${conversation.channel} support conversation with ${conversation.customerName}. Chat History:\n${thread}`,
          customKey: customGeminiKey
        })
      });

      const data = await response.json();
      if (response.ok && data.text) {
        return data.text;
      } else {
        throw new Error(data.error || "Generation payload failed.");
      }
    } catch (error) {
      console.warn("API AI generation error, utilizing offline-fallback: ", error);
      // Resilience rule fallback
      return "Hi there! I'm scanning our database to assist with your inquiry regarding " + conversation.lastMessage.substring(0, 30) + "... Is there a specific email we should coordinate with for premium onboarding packages?";
    }
  };

  const triggerAutoReply = React.useCallback((convId: string, customerMsg: Message) => {
    if (!autoReplyEnabled) return;
    if (processedMessagesRef.current.has(customerMsg.id)) return;
    processedMessagesRef.current.add(customerMsg.id);

    // Set typing state
    setAiTypingMap(prev => ({ ...prev, [convId]: true }));

    // Simulate standard 1.5s delay
    setTimeout(async () => {
      try {
        const aiReplyText = await generateAIReply(convId);
        
        await addMessage(convId, aiReplyText, 'AI');

        // Add "AI replied successfully" notification
        const cVal = conversations.find(c => c.id === convId);
        const newNotif: Notification = {
          id: 'notif-' + Math.random().toString(36).substr(2, 9),
          title: `AI Replied Successfully`,
          body: `Auto AI replied with response: "${aiReplyText.substring(0, 50)}..."`,
          channel: cVal ? cVal.channel : 'Inbox',
          isRead: false,
          timestamp: new Date().toISOString()
        };
        setNotifications(prev => {
          const up = [newNotif, ...prev];
          persistLocally('omnireply_notifications', up);
          return up;
        });

        // Write to Firestore if logged in
        if (fUser) {
          try {
            await setDoc(doc(db, 'notifications', newNotif.id), newNotif);
          } catch (e) {
            console.error("error writing notification", e);
          }
        }

      } catch (err) {
        console.error("Auto AI reply failed", err);
      } finally {
        setAiTypingMap(prev => ({ ...prev, [convId]: false }));
      }
    }, 1500); // 1.5s typing delay
  }, [autoReplyEnabled, conversations, fUser, generateAIReply, addMessage]);

  // Automation rules modifiers
  const addRule = async (ruleInput: Omit<AutomationRule, 'id' | 'createdAt'>) => {
    const newRule: AutomationRule = {
      ...ruleInput,
      id: 'rule-' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    const updated = [newRule, ...rules];
    setRules(updated);
    persistLocally('omnireply_rules', updated);

    if (fUser) {
      try {
        await setDoc(doc(db, 'automation_rules', newRule.id), newRule);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `automation_rules/${newRule.id}`);
      }
    }
  };

  const toggleRuleActive = async (ruleId: string) => {
    const rule = rules.find(r => r.id === ruleId);
    if (!rule) return;
    const updated = rules.map(r => r.id === ruleId ? { ...r, isActive: !r.isActive } : r);
    setRules(updated);
    persistLocally('omnireply_rules', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'automation_rules', ruleId), { isActive: !rule.isActive });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `automation_rules/${ruleId}`);
      }
    }
  };

  const deleteRule = async (ruleId: string) => {
    const updated = rules.filter(r => r.id !== ruleId);
    setRules(updated);
    persistLocally('omnireply_rules', updated);

    if (fUser) {
      try {
        await deleteDoc(doc(db, 'automation_rules', ruleId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `automation_rules/${ruleId}`);
      }
    }
  };

  // Team management modifiers
  const addTeamMember = async (memberInput: Omit<TeamMember, 'id'>) => {
    const newMember: TeamMember = {
      ...memberInput,
      id: 'team-' + Math.random().toString(36).substr(2, 9)
    };
    const updated = [...team, newMember];
    setTeam(updated);
    persistLocally('omnireply_team', updated);

    if (fUser) {
      try {
        await setDoc(doc(db, 'team_members', newMember.id), newMember);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `team_members/${newMember.id}`);
      }
    }
  };

  const updateTeamStatus = async (memberId: string, status: 'Online' | 'Offline' | 'Away') => {
    const updated = team.map(t => t.id === memberId ? { ...t, status } : t);
    setTeam(updated);
    persistLocally('omnireply_team', updated);

    if (fUser) {
      try {
        await updateDoc(doc(db, 'team_members', memberId), { status });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `team_members/${memberId}`);
      }
    }
  };

  const markNotificationsRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    persistLocally('omnireply_notifications', updated);

    if (fUser) {
      notifications.forEach(async (n) => {
        if (!n.isRead) {
          try {
            await updateDoc(doc(db, 'notifications', n.id), { isRead: true });
          } catch (e) {
            console.error("error read status", e);
          }
        }
      });
    }
  };

  return (
    <SaaSContext.Provider value={{
      fUser,
      userProfile,
      authLoading,
      logIn,
      signUp,
      logOut,
      resetPassword,
      signInWithGoogle,
      updateProfileSettings,
      
      leads,
      conversations,
      messages,
      rules,
      notifications,
      team,

      customGeminiKey,
      setCustomGeminiKey,
      uiTheme,
      setUiTheme,
      autoReplyEnabled,
      setAutoReplyEnabled,
      aiTypingMap,
      setAiTypingMap,

      addLead,
      updateLeadStatus,
      updateLeadNotes,
      deleteLead,

      addMessage,
      resolveConversation,
      updateConversationPriority,
      linkConversationLead,
      generateAIReply,

      addRule,
      toggleRuleActive,
      deleteRule,

      addTeamMember,
      updateTeamStatus,

      markNotificationsRead
    }}>
      {children}
    </SaaSContext.Provider>
  );
}

export function useSaaS() {
  const context = useContext(SaaSContext);
  if (context === undefined) {
    throw new Error('useSaaS must be used within a SaaSProvider environment');
  }
  return context;
}
