import { create } from 'zustand';

export interface InterviewParticipant {
  id: string;
  name: string;
  socketId?: string;
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  stream?: MediaStream;
  peerConnection?: RTCPeerConnection;
}

export interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: Date;
}

interface InterviewState {
  participants: InterviewParticipant[];
  messages: Message[];
  localStream: MediaStream | null;
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  currentInterviewId: string | null;
  socketConnected: boolean;
  currentUserId: string | null;
  
  setLocalStream: (stream: MediaStream | null) => void;
  toggleVideo: () => void;
  toggleAudio: () => void;
  addParticipant: (participant: InterviewParticipant) => void;
  removeParticipant: (id: string) => void;
  updateParticipant: (id: string, updates: Partial<InterviewParticipant>) => void;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  setCurrentInterview: (id: string | null) => void;
  setSocketConnected: (connected: boolean) => void;
  setCurrentUserId: (userId: string | null) => void;
  reset: () => void;
}

export const useInterviewStore = create<InterviewState>((set) => ({
  participants: [],
  messages: [],
  localStream: null,
  isVideoEnabled: true,
  isAudioEnabled: true,
  currentInterviewId: null,
  socketConnected: false,
  currentUserId: null,

  setLocalStream: (stream) => set({ localStream: stream }),
  
  setSocketConnected: (connected) => set({ socketConnected: connected }),
  
  setCurrentUserId: (userId) => set({ currentUserId: userId }),
  
  toggleVideo: () => set((state) => {
    const newValue = !state.isVideoEnabled;
    if (state.localStream) {
      state.localStream.getVideoTracks().forEach(track => {
        track.enabled = newValue;
      });
    }
    return { isVideoEnabled: newValue };
  }),
  
  toggleAudio: () => set((state) => {
    const newValue = !state.isAudioEnabled;
    if (state.localStream) {
      state.localStream.getAudioTracks().forEach(track => {
        track.enabled = newValue;
      });
    }
    return { isAudioEnabled: newValue };
  }),
  
  addParticipant: (participant) => set((state) => ({
    participants: [...state.participants, participant],
  })),
  
  removeParticipant: (id) => set((state) => ({
    participants: state.participants.filter(p => p.id !== id),
  })),
  
  updateParticipant: (id, updates) => set((state) => ({
    participants: state.participants.map(p =>
      p.id === id ? { ...p, ...updates } : p
    ),
  })),
  
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    }],
  })),
  
  setCurrentInterview: (id) => set({ currentInterviewId: id }),
  
  reset: () => set({
    participants: [],
    messages: [],
    localStream: null,
    isVideoEnabled: true,
    isAudioEnabled: true,
    currentInterviewId: null,
    socketConnected: false,
    currentUserId: null,
  }),
}));

