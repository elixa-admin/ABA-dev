'use client';

import React, { useState } from 'react';
import AnchorWheel from '../components/AnchorWheel';

type EmotionalState = 'white' | 'yellow' | 'orange' | 'red' | 'black';

export default function Home() {
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({
    workCareer: 6,
    financialSecurity: 5,
    family: 8,
    friends: 7,
    romanticCompanionship: 4,
    diet: 3,
    exercise: 0,
    sleep: 8,
    medicalHealth: 9,
  });

  const [emotionalState, setEmotionalState] = useState<EmotionalState>('yellow');

  const handleScoreChange = (newScore: number) => {
    if (selectedAnchor) {
      setScores(prev => ({
        ...prev,
        [selectedAnchor]: newScore,
      }));
    }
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
    <main style={styles.main}>
      <header style={styles.header}>
        <h1 style={styles.title}>Anchored</h1>
        <p style={styles.subtitle}>ABA Tracking Companion</p>
      </header>

      <div style={styles.layout}>
        {/* Left Card: The Wheel & State */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>My Calibration</h2>
          <p style={styles.cardSubtitle}>Tap a segment to adjust your anchor balance</p>
          
          <div style={styles.wheelWrapper}>
            <AnchorWheel 
              scores={scores} 
              onSelectAnchor={(id) => setSelectedAnchor(id)} 
            />
          </div>

          {/* Emotional State Selector */}
          <div style={styles.stateWrapper}>
            <h3 style={styles.sectionLabel}>Current Emotional State</h3>
            <div style={styles.stateGrid}>
              {(['white', 'yellow', 'orange', 'red', 'black'] as EmotionalState[]).map((state) => {
                const isActive = emotionalState === state;
                return (
                  <button
                    key={state}
                    onClick={() => setEmotionalState(state)}
                    style={{
                      ...styles.stateButton,
                      backgroundColor: `var(--aba-state-${state})`,
                      borderColor: isActive ? 'var(--color-charcoal)' : 'transparent',
                      color: state === 'black' ? '#ffffff' : 'var(--color-charcoal)',
                      fontWeight: isActive ? 700 : 400,
                      transform: isActive ? 'scale(1.08)' : 'scale(1)',
                    }}
                  >
                    {state.charAt(0).toUpperCase() + state.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Card: Focus / Controls */}
        <section style={styles.card}>
          {selectedAnchor ? (
            <div style={styles.editor}>
              <h2 style={styles.cardTitle}>{getAnchorFriendlyName(selectedAnchor)}</h2>
              <p style={styles.cardSubtitle}>Behavioral strategy calibration</p>

              <div style={styles.controlGroup}>
                <label style={styles.label}>
                  Current Score: <span style={styles.scoreText}>{scores[selectedAnchor] || 0}/10</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={scores[selectedAnchor] || 0}
                  onChange={(e) => handleScoreChange(parseInt(e.target.value))}
                  style={styles.slider}
                />
                <div style={styles.sliderTicks}>
                  <span>0 (None)</span>
                  <span>5 (Stable)</span>
                  <span>10 (Strong)</span>
                </div>
              </div>

              <div style={styles.infoBox}>
                <h4 style={styles.infoTitle}>ABA Principle Reminder:</h4>
                <p style={styles.infoText}>
                  "Behaviour is King." If your score is low, define a single, simple, free-text strategy in your blueprint and focus on consistent execution today.
                </p>
              </div>
            </div>
          ) : (
            <div style={styles.emptyState}>
              <h2 style={styles.emptyTitle}>No Selected Anchor</h2>
              <p style={styles.emptyText}>
                Select a segment on the visual Anchor Wheel to calibrate its behavioral health or log daily progress.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

// Inline CSS Styles matching the "Warm Lifestyle Companion" Design Tokens
const styles: Record<string, React.CSSProperties> = {
  main: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '2.5rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  header: {
    textAlign: 'center',
  },
  title: {
    fontSize: '2.5rem',
    color: 'var(--color-charcoal)',
    letterSpacing: '-0.025em',
  },
  subtitle: {
    fontSize: '1rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '0.25rem',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '2rem',
    alignItems: 'start',
  },
  card: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '24px',
    padding: '2rem',
    boxShadow: '0 4px 20px -2px rgba(39, 39, 42, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  cardTitle: {
    fontSize: '1.5rem',
    color: 'var(--color-charcoal)',
  },
  cardSubtitle: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
  },
  wheelWrapper: {
    margin: '1.5rem 0',
    display: 'flex',
    justifyContent: 'center',
  },
  stateWrapper: {
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  sectionLabel: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  stateGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
    gap: '0.5rem',
  },
  stateButton: {
    border: '2px solid transparent',
    borderRadius: '12px',
    padding: '0.625rem 0.5rem',
    fontSize: '0.75rem',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  editor: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  controlGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  label: {
    fontSize: '1rem',
    fontWeight: 500,
    color: 'var(--color-charcoal)',
  },
  scoreText: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--color-sage)',
  },
  slider: {
    width: '100%',
    height: '6px',
    backgroundColor: 'var(--color-neutral-border)',
    borderRadius: '3px',
    outline: 'none',
    cursor: 'pointer',
    accentColor: 'var(--color-sage)',
  },
  sliderTicks: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
  },
  infoBox: {
    backgroundColor: 'var(--color-sage-light)',
    borderLeft: '4px solid var(--color-sage)',
    padding: '1.25rem',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  infoTitle: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-sage)',
  },
  infoText: {
    fontSize: '0.875rem',
    lineHeight: '1.4',
    color: 'var(--color-charcoal)',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: '1.25rem',
    color: 'var(--color-charcoal-light)',
  },
  emptyText: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.5',
    maxWidth: '240px',
  },
};
