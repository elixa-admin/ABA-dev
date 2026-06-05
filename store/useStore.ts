import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db, auth } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

export type EmotionalState = 'white' | 'yellow' | 'orange' | 'red' | 'black';
export type StrategyStatus = 'working' | 'not_working' | 'not_now' | 'in_progress';

export interface Strategy {
  id: string;
  anchorId: string;
  description: string;
  targetFrequency: number;
  status: 'active' | 'archived';
  createdAt: string;
}

export interface DailyEntry {
  id: string;
  date: string;
  anchorRatings: Record<string, number>;
  subAnchorRatings?: Record<string, number>;
  emotionalState: EmotionalState;
  strategyStatuses: Record<string, StrategyStatus>;
  notes?: string;
  createdAt: string;
  synced?: boolean;
}

export interface TriggerLog {
  id: string;
  dateLogged: string;
  triggerSource: string;
  thought: string;
  emotion: string;
  emotionIntensity: number;
  physiology: string;
  reaction: string;
  isReasonable: boolean;
  synced?: boolean;
}

export interface CoreBeliefsState {
  viewOfSelfUnhealthy: string;
  viewOfOthersUnhealthy: string;
  viewOfWorldUnhealthy: string;
  viewOfFutureUnhealthy: string;
  viewOfLifeUnhealthy: string;
  mentorBeliefs: string;
  createdExperiences: string;
  doRulesForSafety: string;
  avoidRulesForSafety: string;
  doRulesForAcceptance: string;
  avoidRulesForAcceptance: string;
}

export interface CoinAllocation {
  practical: number;
  intellectual: number;
  emotional: number;
  physical: number;
  overinvestmentIndicator: string;
  lowerInvestmentStrategy: string;
}

interface AnchoredState {
  currentSession: number;
  scores: Record<string, number>;
  emotionalState: EmotionalState;
  strategies: Strategy[];
  dailyEntries: DailyEntry[];
  triggerLogs: TriggerLog[];
  coreBeliefs: CoreBeliefsState | null;
  coinAllocation: CoinAllocation | null;
  
  // Actions
  setSession: (session: number) => void;
  updateScore: (anchorId: string, score: number) => void;
  setEmotionalState: (state: EmotionalState) => void;
  
  addStrategy: (anchorId: string, description: string, targetFrequency: number) => void;
  archiveStrategy: (id: string) => void;
  
  saveDailyEntry: (
    anchorRatings: Record<string, number>,
    emotionalState: EmotionalState,
    strategyStatuses: Record<string, StrategyStatus>,
    notes?: string,
    subAnchorRatings?: Record<string, number>
  ) => void;

  addTriggerLog: (log: Omit<TriggerLog, 'id' | 'dateLogged'>) => void;
  saveCoreBeliefs: (beliefs: CoreBeliefsState) => void;
  saveCoinAllocation: (coins: CoinAllocation) => void;
  syncOfflineData: () => Promise<void>;
}

// Custom base64 serializer for local storage obfuscation (POPIA compliance)
const customStorage = {
  getItem: (name: string) => {
    if (typeof window === 'undefined') return null;
    const value = localStorage.getItem(name);
    if (!value) return null;
    try {
      const decrypted = atob(value);
      return JSON.parse(decrypted);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: any) => {
    if (typeof window === 'undefined') return;
    const str = JSON.stringify(value);
    const encrypted = btoa(str);
    localStorage.setItem(name, encrypted);
  },
  removeItem: (name: string) => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(name);
  }
};

export const useStore = create<AnchoredState>()(
  persist(
    (set, get) => ({
      currentSession: 1,
      scores: {
        workCareer: 5,
        financialSecurity: 5,
        family: 5,
        friends: 5,
        romanticCompanionship: 5,
        diet: 5,
        exercise: 5,
        sleep: 5,
        medicalHealth: 5,
      },
      emotionalState: 'yellow',
      strategies: [],
      dailyEntries: [],
      triggerLogs: [],
      coreBeliefs: null,
      coinAllocation: null,

      setSession: (session) => set({ currentSession: session }),
      
      updateScore: (anchorId, score) =>
        set((state) => ({
          scores: { ...state.scores, [anchorId]: score },
        })),

      setEmotionalState: (emotionalState) => set({ emotionalState }),
      
      addStrategy: (anchorId, description, targetFrequency) =>
        set((state) => {
          const newStrategy: Strategy = {
            id: Math.random().toString(36).substring(2, 9),
            anchorId,
            description,
            targetFrequency,
            status: 'active',
            createdAt: new Date().toISOString(),
          };
          
          const updated = [...state.strategies, newStrategy];
          
          // Background sync for strategies if logged in
          const user = auth.currentUser;
          if (user && navigator.onLine) {
            setDoc(doc(db, 'users', user.uid, 'blueprints', newStrategy.id), newStrategy)
              .catch(err => console.warn("Failed to sync strategy to Firestore:", err));
          }

          return { strategies: updated };
        }),

      archiveStrategy: (id) =>
        set((state) => {
          const updated = state.strategies.map((strat) =>
            strat.id === id ? { ...strat, status: 'archived' as const } : strat
          );

          const archivedStrat = updated.find(s => s.id === id);
          const user = auth.currentUser;
          if (user && archivedStrat && navigator.onLine) {
            setDoc(doc(db, 'users', user.uid, 'blueprints', id), archivedStrat)
              .catch(err => console.warn("Failed to sync archived strategy:", err));
          }

          return { strategies: updated };
        }),

      saveDailyEntry: (anchorRatings, emotionalState, strategyStatuses, notes, subAnchorRatings) =>
        set((state) => {
          const dateStr = new Date().toISOString().split('T')[0];
          const newEntry: DailyEntry = {
            id: Math.random().toString(36).substring(2, 9),
            date: dateStr,
            anchorRatings,
            subAnchorRatings,
            emotionalState,
            strategyStatuses,
            notes,
            createdAt: new Date().toISOString(),
            synced: false
          };

          const filteredEntries = state.dailyEntries.filter((entry) => entry.date !== dateStr);
          const updatedEntries = [...filteredEntries, newEntry];

          // Try sync
          const user = auth.currentUser;
          if (user && navigator.onLine) {
            newEntry.synced = true;
            setDoc(doc(db, 'users', user.uid, 'diaries', newEntry.id), newEntry)
              .catch(() => {
                newEntry.synced = false;
              });
          }

          return {
            dailyEntries: updatedEntries,
            scores: { ...state.scores, ...anchorRatings },
            emotionalState,
          };
        }),

      addTriggerLog: (log) =>
        set((state) => {
          const newLog: TriggerLog = {
            ...log,
            id: Math.random().toString(36).substring(2, 9),
            dateLogged: new Date().toISOString().split('T')[0],
            synced: false
          };

          const updatedLogs = [...state.triggerLogs, newLog];

          const user = auth.currentUser;
          if (user && navigator.onLine) {
            newLog.synced = true;
            setDoc(doc(db, 'users', user.uid, 'triggerLogs', newLog.id), newLog)
              .catch(() => {
                newLog.synced = false;
              });
          }

          return { triggerLogs: updatedLogs };
        }),

      saveCoreBeliefs: (coreBeliefs) =>
        set((state) => {
          const user = auth.currentUser;
          if (user && navigator.onLine) {
            setDoc(doc(db, 'users', user.uid, 'worksheets', 'coreBeliefs'), coreBeliefs)
              .catch(err => console.warn("Failed to sync core beliefs:", err));
          }
          return { coreBeliefs };
        }),
      
      saveCoinAllocation: (coinAllocation) =>
        set((state) => {
          const user = auth.currentUser;
          if (user && navigator.onLine) {
            setDoc(doc(db, 'users', user.uid, 'worksheets', 'coinAllocation'), coinAllocation)
              .catch(err => console.warn("Failed to sync coin allocation:", err));
          }
          return { coinAllocation };
        }),

      syncOfflineData: async () => {
        const state = get();
        const user = auth.currentUser;
        if (!user || !navigator.onLine) return;

        // Sync unsynced diaries
        const unsyncedDiaries = state.dailyEntries.filter(e => !e.synced);
        for (const entry of unsyncedDiaries) {
          try {
            await setDoc(doc(db, 'users', user.uid, 'diaries', entry.id), { ...entry, synced: true });
            set((state) => ({
              dailyEntries: state.dailyEntries.map(e => e.id === entry.id ? { ...e, synced: true } : e)
            }));
          } catch (e) {
            console.warn("Failed to flush offline diary:", e);
          }
        }

        // Sync unsynced triggers
        const unsyncedTriggers = state.triggerLogs.filter(t => !t.synced);
        for (const log of unsyncedTriggers) {
          try {
            await setDoc(doc(db, 'users', user.uid, 'triggerLogs', log.id), { ...log, synced: true });
            set((state) => ({
              triggerLogs: state.triggerLogs.map(t => t.id === log.id ? { ...t, synced: true } : t)
            }));
          } catch (e) {
            console.warn("Failed to flush offline trigger:", e);
          }
        }
      }
    }),
    {
      name: 'anchored-store',
      storage: customStorage,
    }
  )
);
