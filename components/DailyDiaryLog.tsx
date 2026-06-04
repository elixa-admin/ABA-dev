'use client';

import React, { useState } from 'react';
import { useStore, EmotionalState, StrategyStatus } from '../store/useStore';
import { Check, X, Clock, Play, Save } from 'lucide-react';

interface DailyDiaryLogProps {
  onSaveComplete?: () => void;
}

export default function DailyDiaryLog({ onSaveComplete }: DailyDiaryLogProps) {
  const { 
    scores, 
    emotionalState: currentMood, 
    strategies, 
    saveDailyEntry 
  } = useStore();

  // Local state initialized with current global store values
  const [localScores, setLocalScores] = useState<Record<string, number>>({ ...scores });
  const [localMood, setLocalMood] = useState<EmotionalState>(currentMood);
  const [strategyStatuses, setStrategyStatuses] = useState<Record<string, StrategyStatus>>({});
  const [notes, setNotes] = useState('');

  const activeStrategies = strategies.filter(s => s.status === 'active');

  const handleScoreChange = (anchorId: string, value: number) => {
    setLocalScores(prev => ({ ...prev, [anchorId]: value }));
  };

  const handleStatusToggle = (stratId: string, status: StrategyStatus) => {
    setStrategyStatuses(prev => ({ ...prev, [stratId]: status }));
  };

  const handleSave = () => {
    saveDailyEntry(localScores, localMood, strategyStatuses, notes);
    onSaveComplete?.();
  };

  const getAnchorFriendlyName = (id: string) => {
    const names: Record<string, string> = {
      workCareer: 'Work / Career',
      financialSecurity: 'Financial Security',
      family: 'Family',
      friends: 'Friends',
      romanticCompanionship: 'Romantic / Companionship',
      diet: 'Diet',
      exercise: 'Exercise',
      sleep: 'Sleep',
      medicalHealth: 'Medical Health',
    };
    return names[id] || id;
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Daily Log (Barbara System)</h2>
      <p style={styles.subtitle}>Calibrate your behavior and emotional balance for today</p>

      {/* Sliders for the 9 Core Anchors */}
      <div style={styles.section}>
        <h3 style={styles.sectionHeader}>1. Rate Your Core Anchors</h3>
        <div style={styles.grid}>
          {Object.keys(localScores).map((anchorId) => (
            <div key={anchorId} style={styles.sliderCard}>
              <div style={styles.sliderLabelRow}>
                <span style={styles.anchorName}>{getAnchorFriendlyName(anchorId)}</span>
                <span style={styles.scoreBadge}>{localScores[anchorId]}/10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={localScores[anchorId]}
                onChange={(e) => handleScoreChange(anchorId, parseInt(e.target.value))}
                style={styles.slider}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Active Blueprints Strategy Checklists */}
      {activeStrategies.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionHeader}>2. Blueprint Strategy Checks</h3>
          <div style={styles.strategyList}>
            {activeStrategies.map((strat) => {
              const currentStatus = strategyStatuses[strat.id] || 'not_now';
              return (
                <div key={strat.id} style={styles.strategyRow}>
                  <div style={styles.stratInfo}>
                    <span style={styles.stratAnchor}>[{getAnchorFriendlyName(strat.anchorId)}]</span>
                    <p style={styles.stratDesc}>{strat.description}</p>
                  </div>
                  {/* Status Badges */}
                  <div style={styles.badgeRow}>
                    <button
                      onClick={() => handleStatusToggle(strat.id, 'working')}
                      style={{
                        ...styles.statusBtn,
                        backgroundColor: currentStatus === 'working' ? 'var(--color-sage-light)' : 'transparent',
                        borderColor: currentStatus === 'working' ? 'var(--color-sage)' : 'var(--color-neutral-border)',
                      }}
                      title="Working"
                    >
                      <Check size={16} color="var(--color-sage)" />
                    </button>
                    <button
                      onClick={() => handleStatusToggle(strat.id, 'not_working')}
                      style={{
                        ...styles.statusBtn,
                        backgroundColor: currentStatus === 'not_working' ? '#FEE2E2' : 'transparent',
                        borderColor: currentStatus === 'not_working' ? 'var(--aba-state-red)' : 'var(--color-neutral-border)',
                      }}
                      title="Not Working"
                    >
                      <X size={16} color="var(--aba-state-red)" />
                    </button>
                    <button
                      onClick={() => handleStatusToggle(strat.id, 'in_progress')}
                      style={{
                        ...styles.statusBtn,
                        backgroundColor: currentStatus === 'in_progress' ? '#FEF3C7' : 'transparent',
                        borderColor: currentStatus === 'in_progress' ? 'var(--color-chamomile-dark)' : 'var(--color-neutral-border)',
                      }}
                      title="In Progress"
                    >
                      <Play size={16} color="var(--color-chamomile-dark)" />
                    </button>
                    <button
                      onClick={() => handleStatusToggle(strat.id, 'not_now')}
                      style={{
                        ...styles.statusBtn,
                        backgroundColor: currentStatus === 'not_now' ? 'var(--color-neutral-border)' : 'transparent',
                        borderColor: 'var(--color-neutral-border)',
                      }}
                      title="Not Now"
                    >
                      <Clock size={16} color="var(--color-charcoal-light)" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mood States */}
      <div style={styles.section}>
        <h3 style={styles.sectionHeader}>3. Daily Emotional State</h3>
        <div style={styles.moodRow}>
          {(['white', 'yellow', 'orange', 'red', 'black'] as EmotionalState[]).map((state) => {
            const isSelected = localMood === state;
            return (
              <button
                key={state}
                onClick={() => setLocalMood(state)}
                style={{
                  ...styles.moodBtn,
                  backgroundColor: `var(--aba-state-${state})`,
                  border: isSelected ? '2px solid var(--color-charcoal)' : '1px solid var(--color-neutral-border)',
                  color: state === 'black' ? '#ffffff' : 'var(--color-charcoal)',
                  transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                }}
              >
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Diary notes */}
      <div style={styles.section}>
        <h3 style={styles.sectionHeader}>4. Notes / Reflections</h3>
        <textarea
          placeholder="Type any reflections, wins, or trigger contexts here..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={styles.textarea}
        />
      </div>

      {/* Save Button */}
      <button onClick={handleSave} style={styles.saveBtn}>
        <Save size={18} />
        Save Daily Log
      </button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    color: 'var(--color-charcoal)',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '-1rem',
  },
  section: {
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  sectionHeader: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  sliderCard: {
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '16px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  sliderLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.875rem',
    fontWeight: 600,
  },
  anchorName: {
    color: 'var(--color-charcoal)',
  },
  scoreBadge: {
    color: 'var(--color-sage)',
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-sage)',
    cursor: 'pointer',
  },
  strategyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  strategyRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '16px',
    padding: '1rem',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  stratInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    flex: 1,
  },
  stratAnchor: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
  },
  stratDesc: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal)',
  },
  badgeRow: {
    display: 'flex',
    gap: '0.375rem',
  },
  statusBtn: {
    border: '1px solid transparent',
    borderRadius: '8px',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  moodRow: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  moodBtn: {
    borderRadius: '12px',
    padding: '0.625rem 1rem',
    fontSize: '0.875rem',
    cursor: 'pointer',
    flex: 1,
    textAlign: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
    transition: 'transform 0.2s ease',
  },
  textarea: {
    width: '100%',
    minHeight: '80px',
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    fontFamily: 'inherit',
    fontSize: '0.875rem',
    outline: 'none',
    resize: 'vertical',
  },
  saveBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--color-sage)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '1rem',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'opacity 0.2s ease',
  },
};
