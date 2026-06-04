'use client';

import React, { useState } from 'react';
import { useStore, CoreBeliefsState, CoinAllocation } from '../store/useStore';
import { Save, AlertCircle, Coins, Heart, Brain, UserCheck, Flame } from 'lucide-react';

export default function SessionWorksheets() {
  const { 
    currentSession, 
    setSession,
    coreBeliefs,
    saveCoreBeliefs,
    coinAllocation,
    saveCoinAllocation
  } = useStore();

  // Local State for Core Beliefs (Sessions 2 & 3)
  const [beliefs, setBeliefs] = useState<CoreBeliefsState>({
    viewOfSelfUnhealthy: coreBeliefs?.viewOfSelfUnhealthy || '',
    viewOfOthersUnhealthy: coreBeliefs?.viewOfOthersUnhealthy || '',
    viewOfWorldUnhealthy: coreBeliefs?.viewOfWorldUnhealthy || '',
    viewOfFutureUnhealthy: coreBeliefs?.viewOfFutureUnhealthy || '',
    viewOfLifeUnhealthy: coreBeliefs?.viewOfLifeUnhealthy || '',
    mentorBeliefs: coreBeliefs?.mentorBeliefs || '',
    createdExperiences: coreBeliefs?.createdExperiences || '',
    doRulesForSafety: coreBeliefs?.doRulesForSafety || '',
    avoidRulesForSafety: coreBeliefs?.avoidRulesForSafety || '',
    doRulesForAcceptance: coreBeliefs?.doRulesForAcceptance || '',
    avoidRulesForAcceptance: coreBeliefs?.avoidRulesForAcceptance || '',
  });

  // Local State for Coin Theory (Session 5)
  const [coins, setCoins] = useState<Omit<CoinAllocation, 'overinvestmentIndicator'>>({
    practical: coinAllocation?.practical || 5,
    intellectual: coinAllocation?.intellectual || 5,
    emotional: coinAllocation?.emotional || 5,
    physical: coinAllocation?.physical || 5,
    lowerInvestmentStrategy: coinAllocation?.lowerInvestmentStrategy || '',
  });

  const totalCoinsSpent = coins.practical + coins.intellectual + coins.emotional + coins.physical;
  const isOverinvested = totalCoinsSpent > 24; // If spending >24 out of 40 potential coins

  const getOverinvestmentIndicator = () => {
    if (totalCoinsSpent > 32) return 'Resentful & Emotionally Spent';
    if (totalCoinsSpent > 24) return 'Frustrated & Disappointed';
    return 'Stable boundary level';
  };

  const handleSaveBeliefs = () => {
    saveCoreBeliefs(beliefs);
    alert('Core Beliefs worksheet saved to local vault.');
  };

  const handleSaveCoins = () => {
    saveCoinAllocation({
      ...coins,
      overinvestmentIndicator: getOverinvestmentIndicator(),
    });
    alert('Coin allocation worksheet saved.');
  };

  return (
    <div style={styles.container}>
      {/* Session Progress selector */}
      <div style={styles.sessionHeaderRow}>
        <div>
          <h2 style={styles.title}>ABA Session Worksheets</h2>
          <p style={styles.subtitle}>Align inputs with your psychologist consultation session</p>
        </div>
        <select 
          value={currentSession} 
          onChange={(e) => setSession(parseInt(e.target.value))}
          style={styles.sessionSelect}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num => (
            <option key={num} value={num}>Session {num} Homework</option>
          ))}
        </select>
      </div>

      {/* Session 1: Trigger logs details link */}
      {currentSession === 1 && (
        <div style={styles.sheetCard}>
          <h3 style={styles.sheetTitle}>Session 1: The 5 Emotional States</h3>
          <p style={styles.sheetDesc}>
            Your homework task is to log triggers in orange, red, or black emotional states. Move to the **Triage Wizard** tab to process triggers in real-time. Logged triggers will automatically compile below the triage panel.
          </p>
        </div>
      )}

      {/* Sessions 2 & 3: Core Beliefs */}
      {(currentSession === 2 || currentSession === 3) && (
        <div style={styles.sheetCard}>
          <h3 style={styles.sheetTitle}>Sessions 2 & 3: Unhealthy Core Beliefs Identifier</h3>
          <p style={styles.sheetDesc}>Formulate and document the self-limiting assumptions that guide your actions.</p>
          
          <div style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>How do I view/feel about myself that is unhealthy?</label>
              <textarea 
                value={beliefs.viewOfSelfUnhealthy} 
                onChange={(e) => setBeliefs({ ...beliefs, viewOfSelfUnhealthy: e.target.value })}
                style={styles.textarea}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>How do I view/feel about others (family, friends, authority) that is unhealthy?</label>
              <textarea 
                value={beliefs.viewOfOthersUnhealthy} 
                onChange={(e) => setBeliefs({ ...beliefs, viewOfOthersUnhealthy: e.target.value })}
                style={styles.textarea}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>What do I believe about my future that is unhealthy?</label>
              <textarea 
                value={beliefs.viewOfFutureUnhealthy} 
                onChange={(e) => setBeliefs({ ...beliefs, viewOfFutureUnhealthy: e.target.value })}
                style={styles.textarea}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>What would the best version of myself believe that I don't?</label>
              <textarea 
                value={beliefs.mentorBeliefs} 
                onChange={(e) => setBeliefs({ ...beliefs, mentorBeliefs: e.target.value })}
                style={styles.textarea}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>For me to feel safe, I must: (DO / AVOID)</label>
              <div style={styles.gridTwo}>
                <input 
                  type="text" 
                  placeholder="Do: (e.g. Please everyone)" 
                  value={beliefs.doRulesForSafety} 
                  onChange={(e) => setBeliefs({ ...beliefs, doRulesForSafety: e.target.value })}
                  style={styles.input}
                />
                <input 
                  type="text" 
                  placeholder="Avoid: (e.g. Direct conflict)" 
                  value={beliefs.avoidRulesForSafety} 
                  onChange={(e) => setBeliefs({ ...beliefs, avoidRulesForSafety: e.target.value })}
                  style={styles.input}
                />
              </div>
            </div>

            <button onClick={handleSaveBeliefs} style={styles.saveBtn}>
              <Save size={16} /> Save Core Beliefs
            </button>
          </div>
        </div>
      )}

      {/* Session 5: Coin Theory */}
      {currentSession === 5 && (
        <div style={styles.sheetCard}>
          <div style={styles.coinHeader}>
            <Coins size={28} color="var(--color-chamomile-dark)" />
            <div>
              <h3 style={styles.sheetTitle}>Session 5: Coin Theory Energy Budget</h3>
              <p style={styles.sheetDesc}>Track where you expend your 4 daily coins (Practical, Intellectual, Emotional, Physical).</p>
            </div>
          </div>

          <div style={styles.coinGrid}>
            {/* Practical */}
            <div style={styles.coinSliderCard}>
              <label style={styles.coinLabel}><Flame size={16} /> Practical Coins: {coins.practical}</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.practical} 
                onChange={(e) => setCoins({ ...coins, practical: parseInt(e.target.value) })}
                style={styles.slider}
              />
            </div>
            {/* Intellectual */}
            <div style={styles.coinSliderCard}>
              <label style={styles.coinLabel}><Brain size={16} /> Intellectual Coins: {coins.intellectual}</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.intellectual} 
                onChange={(e) => setCoins({ ...coins, intellectual: parseInt(e.target.value) })}
                style={styles.slider}
              />
            </div>
            {/* Emotional */}
            <div style={styles.coinSliderCard}>
              <label style={styles.coinLabel}><Heart size={16} /> Emotional Coins: {coins.emotional}</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.emotional} 
                onChange={(e) => setCoins({ ...coins, emotional: parseInt(e.target.value) })}
                style={styles.slider}
              />
            </div>
            {/* Physical */}
            <div style={styles.coinSliderCard}>
              <label style={styles.coinLabel}><UserCheck size={16} /> Physical Coins: {coins.physical}</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.physical} 
                onChange={(e) => setCoins({ ...coins, physical: parseInt(e.target.value) })}
                style={styles.slider}
              />
            </div>
          </div>

          {/* Overinvestment Warnings */}
          <div style={styles.warningWrapper}>
            <div style={styles.indicatorRow}>
              <span>Total energy coins allocated:</span>
              <span style={{ fontWeight: 700, color: isOverinvested ? 'var(--aba-state-red)' : 'var(--color-sage)' }}>
                {totalCoinsSpent} / 40
              </span>
            </div>
            {isOverinvested && (
              <div style={styles.alertBox}>
                <AlertCircle size={20} color="var(--aba-state-red)" />
                <div style={{ fontSize: '0.8125rem' }}>
                  <strong>Overinvestment alert:</strong> You are expending too much coin energy. You may feel: <em>{getOverinvestmentIndicator()}</em>. Define a strategy to lower your investment or boundaries.
                </div>
              </div>
            )}
          </div>

          {isOverinvested && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>What is your strategy to lower investment / set boundary?</label>
              <input 
                type="text"
                placeholder="e.g. Mute work emails after 6pm, say 'no' to weekend tasks"
                value={coins.lowerInvestmentStrategy}
                onChange={(e) => setCoins({ ...coins, lowerInvestmentStrategy: e.target.value })}
                style={styles.input}
              />
            </div>
          )}

          <button onClick={handleSaveCoins} style={styles.saveBtn}>
            <Save size={16} /> Save Coin Budget
          </button>
        </div>
      )}

      {/* Session 6: Escher & The Fence */}
      {currentSession === 6 && (
        <Session6EscherWidget />
      )}

      {/* Session 7: Physiology Calm & Reset Breath Pacer */}
      {currentSession === 7 && (
        <Session7CalmWidget />
      )}

      {/* Unhandled Sessions */}
      {(currentSession !== 1 && currentSession !== 2 && currentSession !== 3 && currentSession !== 5 && currentSession !== 6 && currentSession !== 7) && (
        <div style={styles.sheetCard}>
          <h3 style={styles.sheetTitle}>Session {currentSession}: General Reflection</h3>
          <p style={styles.sheetDesc}>
            This session focuses on reinforcing the core principles. Continue utilizing the **Daily Diary** (Barbara System) and checking off your blueprint strategies to build consistency.
          </p>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sessionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  title: {
    fontSize: '1.5rem',
    color: 'var(--color-charcoal)',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '-0.25rem',
  },
  sessionSelect: {
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.625rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    outline: 'none',
    backgroundColor: 'var(--color-surface-white)',
  },
  sheetCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sheetTitle: {
    fontSize: '1.25rem',
    color: 'var(--color-charcoal)',
  },
  sheetDesc: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.5',
    marginTop: '-0.75rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.8125rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  textarea: {
    width: '100%',
    minHeight: '60px',
    borderRadius: '10px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.625rem',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    outline: 'none',
    resize: 'none',
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
  },
  input: {
    width: '100%',
    borderRadius: '10px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.625rem',
    fontSize: '0.875rem',
    outline: 'none',
  },
  saveBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  coinHeader: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  },
  coinGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  coinSliderCard: {
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '12px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  coinLabel: {
    fontSize: '0.8125rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    color: 'var(--color-charcoal)',
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-sage)',
    cursor: 'pointer',
  },
  warningWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1rem',
  },
  indicatorRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.875rem',
  },
  alertBox: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: '10px',
    padding: '0.75rem 1rem',
    color: 'var(--color-charcoal)',
  },
};

import { useEffect, useRef } from 'react';

function Session6EscherWidget() {
  const [decision, setDecision] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [fenceCost, setFenceCost] = useState('Paralysis, constant anxiety, lack of progression.');
  const [chosenOption, setChosenOption] = useState<'A' | 'B' | null>(null);

  const handleTakeStand = () => {
    if (decision && optionA && optionB) {
      alert(`Decision recorded! You chose Option ${chosenOption} to resolve this loop: "${chosenOption === 'A' ? optionA : optionB}". This will be added to your Blueprint strategy log.`);
    }
  };

  return (
    <div style={styles.sheetCard}>
      <h3 style={styles.sheetTitle}>Session 6: Escher & The Fence Loop Solver</h3>
      <p style={styles.sheetDesc}>Address choice paralysis. Sitting on the fence consumes more cognitive energy than picking a side.</p>
      
      <div style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>What decision/choice loop are you currently stuck on?</label>
          <input 
            type="text" 
            placeholder="e.g. Should I leave my stressful job or stay for security?"
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            style={styles.input}
          />
        </div>

        <div style={styles.gridTwo}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Option A Path</label>
            <input 
              type="text" 
              placeholder="e.g. Leave job and consult"
              value={optionA}
              onChange={(e) => setOptionA(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Option B Path</label>
            <input 
              type="text" 
              placeholder="e.g. Stay and negotiate bounds"
              value={optionB}
              onChange={(e) => setOptionB(e.target.value)}
              style={styles.input}
            />
          </div>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>What is the cost of NOT choosing (staying on the fence)?</label>
          <input 
            type="text"
            value={fenceCost}
            onChange={(e) => setFenceCost(e.target.value)}
            style={styles.input}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Take a Stand: Pick a Path</label>
          <div style={styles.gridTwo}>
            <button 
              type="button" 
              onClick={() => setChosenOption('A')}
              style={{
                ...styles.saveBtn,
                backgroundColor: chosenOption === 'A' ? 'var(--color-active-primary)' : 'var(--color-neutral-border)',
                color: chosenOption === 'A' ? '#ffffff' : 'var(--color-charcoal)',
                marginTop: 0
              }}
            >
              Commit to Option A
            </button>
            <button 
              type="button" 
              onClick={() => setChosenOption('B')}
              style={{
                ...styles.saveBtn,
                backgroundColor: chosenOption === 'B' ? 'var(--color-active-primary)' : 'var(--color-neutral-border)',
                color: chosenOption === 'B' ? '#ffffff' : 'var(--color-charcoal)',
                marginTop: 0
              }}
            >
              Commit to Option B
            </button>
          </div>
        </div>

        <button 
          onClick={handleTakeStand} 
          disabled={!decision || !optionA || !optionB || !chosenOption}
          style={{ ...styles.saveBtn, opacity: (decision && optionA && optionB && chosenOption) ? 1 : 0.5 }}
        >
          Resolve Loop & Save Commitment
        </button>
      </div>
    </div>
  );
}

function Session7CalmWidget() {
  const [breathingState, setBreathingState] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (breathingState === 'idle') return;

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (breathingState === 'inhale') {
            setBreathingState('hold');
            return 4;
          } else if (breathingState === 'hold') {
            setBreathingState('exhale');
            return 4;
          } else {
            setBreathingState('inhale');
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [breathingState]);

  const handleStartCalm = () => {
    setBreathingState('inhale');
    setSecondsLeft(4);
  };

  const handleStopCalm = () => {
    setBreathingState('idle');
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const getBreatheLabel = () => {
    switch (breathingState) {
      case 'inhale': return 'Breathe In...';
      case 'hold': return 'Hold...';
      case 'exhale': return 'Exhale...';
      case 'idle':
      default:
        return 'Ready to Calm?';
    }
  };

  const getCircleScale = () => {
    if (breathingState === 'inhale') return 1.3;
    if (breathingState === 'hold') return 1.3;
    if (breathingState === 'exhale') return 1.0;
    return 1.1;
  };

  return (
    <div style={styles.sheetCard}>
      <h3 style={styles.sheetTitle}>Session 7: Sensory Physiology Calm Reset</h3>
      <p style={styles.sheetDesc}>Use the box-breathing visual pacer to reset physical escalation indicators (Red/Black zones) back to White.</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', padding: '1rem 0' }}>
        
        {/* Interactive Breathing circle */}
        <div style={{
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          backgroundColor: breathingState === 'idle' ? 'var(--color-bg-sand)' : breathingState === 'inhale' ? '#FFF2E6' : breathingState === 'hold' ? '#FEF7DE' : '#EBF3EB',
          border: '2px solid var(--color-neutral-border)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${getCircleScale()})`,
          transition: 'all 4s linear',
          boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
        }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-charcoal)' }}>{getBreatheLabel()}</span>
          {breathingState !== 'idle' && <span style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{secondsLeft}</span>}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {breathingState === 'idle' ? (
            <button onClick={handleStartCalm} style={styles.saveBtn}>Start Pacer</button>
          ) : (
            <button onClick={handleStopCalm} style={{ ...styles.saveBtn, backgroundColor: 'var(--aba-state-red)', color: 'var(--color-charcoal)' }}>Stop Pacer</button>
          )}
        </div>
      </div>
    </div>
  );
}
