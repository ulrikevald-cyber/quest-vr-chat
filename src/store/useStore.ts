import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  isSpeaking: boolean;
  color: string;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
}

interface AppState {
  isConnected: boolean;
  isVRMode: boolean;
  currentUser: User | null;
  users: User[];
  messages: Message[];
  roomId: string;
  userName: string;
  isMuted: boolean;
  isVoiceActive: boolean;
  
  setConnected: (connected: boolean) => void;
  setVRMode: (vr: boolean) => void;
  setCurrentUser: (user: User | null) => void;
  setUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  removeUser: (userId: string) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  addMessage: (message: Message) => void;
  setRoomId: (roomId: string) => void;
  setUserName: (name: string) => void;
  setMuted: (muted: boolean) => void;
  setVoiceActive: (active: boolean) => void;
  clearMessages: () => void;
}

export const useStore = create<AppState>((set) => ({
  isConnected: false,
  isVRMode: false,
  currentUser: null,
  users: [],
  messages: [],
  roomId: '',
  userName: '',
  isMuted: true,
  isVoiceActive: false,
  
  setConnected: (connected) => set({ isConnected: connected }),
  setVRMode: (vr) => set({ isVRMode: vr }),
  setCurrentUser: (user) => set({ currentUser: user }),
  setUsers: (users) => set({ users }),
  addUser: (user) => set((state) => ({ users: [...state.users, user] })),
  removeUser: (userId) => set((state) => ({
    users: state.users.filter((u) => u.id !== userId)
  })),
  updateUser: (userId, updates) => set((state) => ({
    users: state.users.map((u) =>
      u.id === userId ? { ...u, ...updates } : u
    )
  })),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message].slice(-100)
  })),
  setRoomId: (roomId) => set({ roomId }),
  setUserName: (name) => set({ userName: name }),
  setMuted: (muted) => set({ isMuted: muted }),
  setVoiceActive: (active) => set({ isVoiceActive: active }),
  clearMessages: () => set({ messages: [] }),
}));
