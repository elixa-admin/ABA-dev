import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
}

export const useStore = create<AnchoredState>()(
  persist(
    (set) => ({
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
        set((state) => ({
          strategies: [
            ...state.strategies,
            {
              id: Math.random().toString(36).substring(2, 9),
              anchorId,
              description,
              targetFrequency,
              status: 'active',
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      archiveStrategy: (id) =>
        set((state) => ({
          strategies: state.strategies.map((strat) =>
            strat.id === id ? { ...strat, status: 'archived' } : strat
          ),
        })),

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
          };

          // Filter out existing entry for today to avoid duplicate entries
          const filteredEntries = state.dailyEntries.filter((entry) => entry.date !== dateStr);

          return {
            dailyEntries: [...filteredEntries, newEntry],
            // Align current scores with logged ratings
            scores: { ...state.scores, ...anchorRatings },
            emotionalState,
          };
        }),

      addTriggerLog: (log) =>
        set((state) => ({
          triggerLogs: [
            ...state.triggerLogs,
            {
              ...log,
              id: Math.random().toString(36).substring(2, 9),
              dateLogged: new Date().toISOString().split('T')[0],
            },
          ],
        })),

      saveCoreBeliefs: (coreBeliefs) => set({ coreBeliefs }),
      
      saveCoinAllocation: (coinAllocation) => set({ coinAllocation }),
    }),
    {
      name: 'anchored-store', // localStorage item key
    }
  )
);
