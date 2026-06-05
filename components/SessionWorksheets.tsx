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
          <h3 style={styles.sheetTitle}>Sessions 2 & 3: Unhealthy Core Beliefs & Schema Mapper</h3>
          <p style={styles.sheetDesc}>Formulate and document the self-limiting assumptions that guide your actions, and map your behavioral safety rules.</p>
          
          <div style={styles.form}>
            <div style={styles.gridTwo}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>How do I view/feel about myself (Unhealthy)?</label>
                <textarea 
                  placeholder="e.g. I am only valuable if I am constantly achieving."
                  value={beliefs.viewOfSelfUnhealthy} 
                  onChange={(e) => setBeliefs({ ...beliefs, viewOfSelfUnhealthy: e.target.value })}
                  style={styles.textarea}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>How do I view/feel about others (Unhealthy)?</label>
                <textarea 
                  placeholder="e.g. People will reject me if I reveal my boundaries."
                  value={beliefs.viewOfOthersUnhealthy} 
                  onChange={(e) => setBeliefs({ ...beliefs, viewOfOthersUnhealthy: e.target.value })}
                  style={styles.textarea}
                />
              </div>
            </div>

            <div style={styles.gridTwo}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>What do I believe about my future/life?</label>
                <textarea 
                  placeholder="e.g. It will always be stressful and exhausting."
                  value={beliefs.viewOfFutureUnhealthy} 
                  onChange={(e) => setBeliefs({ ...beliefs, viewOfFutureUnhealthy: e.target.value })}
                  style={styles.textarea}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>What would my ideal Mentor believe instead?</label>
                <textarea 
                  placeholder="e.g. I can fail and still be completely worthy."
                  value={beliefs.mentorBeliefs} 
                  onChange={(e) => setBeliefs({ ...beliefs, mentorBeliefs: e.target.value })}
                  style={styles.textarea}
                />
              </div>
            </div>

            {/* Do vs Avoid Node Mapper */}
            <div style={{ ...styles.inputGroup, borderTop: '1px solid var(--color-neutral-border)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
              <label style={styles.label}>My Relational Safety Schema (DO vs. AVOID)</label>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-charcoal-light)', marginBottom: '0.5rem' }}>
                To feel safe and accepted, I unconsciously trigger these behaviors (Tap suggestions to copy to inputs):
              </p>
              
              {/* Presets Row */}
              <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <button 
                  type="button"
                  onClick={() => setBeliefs({ ...beliefs, doRulesForSafety: 'Say yes to every demand', avoidRulesForSafety: 'Saying no or setting limits' })}
                  style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid var(--color-neutral-border)', backgroundColor: 'var(--color-bg-sand)', cursor: 'pointer' }}
                >
                  💡 Pleaser Loop
                </button>
                <button 
                  type="button"
                  onClick={() => setBeliefs({ ...beliefs, doRulesForSafety: 'Control all project outputs', avoidRulesForSafety: 'Delegating or showing vulnerability' })}
                  style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid var(--color-neutral-border)', backgroundColor: 'var(--color-bg-sand)', cursor: 'pointer' }}
                >
                  💡 Control Loop
                </button>
                <button 
                  type="button"
                  onClick={() => setBeliefs({ ...beliefs, doRulesForSafety: 'Over-prepare and stay silent', avoidRulesForSafety: 'Expressing direct conflict/opinions' })}
                  style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', borderRadius: '6px', border: '1px solid var(--color-neutral-border)', backgroundColor: 'var(--color-bg-sand)', cursor: 'pointer' }}
                >
                  💡 Conflict Avoider
                </button>
              </div>

              <div style={styles.gridTwo}>
                <div style={styles.inputGroup}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-soft-sage)' }}>Rules I DO (Over-control):</span>
                  <input 
                    type="text" 
                    placeholder="e.g. Always apologize, overwork" 
                    value={beliefs.doRulesForSafety} 
                    onChange={(e) => setBeliefs({ ...beliefs, doRulesForSafety: e.target.value })}
                    style={styles.input}
                  />
                </div>
                <div style={styles.inputGroup}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--aba-state-red)' }}>Rules I AVOID (Avoidance):</span>
                  <input 
                    type="text" 
                    placeholder="e.g. Showing emotion, speaking up" 
                    value={beliefs.avoidRulesForSafety} 
                    onChange={(e) => setBeliefs({ ...beliefs, avoidRulesForSafety: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>
            </div>

            {/* Visual Mentor Quote Card */}
            {beliefs.mentorBeliefs.trim() && (
              <div style={{
                background: 'linear-gradient(135deg, var(--color-warm-sand) 0%, #ffffff 100%)',
                border: '1px dashed var(--color-golden-sunrise)',
                borderRadius: '16px',
                padding: '1.25rem',
                marginTop: '0.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                position: 'relative'
              }}>
                <span style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--color-sunrise-orange)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>My White State Mentor Belief</span>
                <p style={{ fontSize: '0.9375rem', fontStyle: 'italic', color: 'var(--color-charcoal)', fontWeight: 600, lineHeight: '1.4' }}>
                  "{beliefs.mentorBeliefs}"
                </p>
                <span style={{ fontSize: '0.7rem', color: 'var(--color-charcoal-light)', textAlign: 'right' }}>— The Calm Version of Me</span>
              </div>
            )}

            <button onClick={handleSaveBeliefs} style={styles.saveBtn}>
              <Save size={16} /> Save Core Beliefs Vault
            </button>
          </div>
        </div>
      )}

      {/* Session 5: Coin Theory */}
      {currentSession === 5 && (
        <div style={styles.sheetCard}>
          <div style={styles.coinHeader}>
            <Coins size={28} color="var(--color-sunrise-orange)" />
            <div>
              <h3 style={styles.sheetTitle}>Session 5: Coin Theory Energy Budget Wallet</h3>
              <p style={styles.sheetDesc}>Manage your daily 40-coin energy budget. Avoid overinvesting to prevent emotional burnout.</p>
            </div>
          </div>

          <div style={styles.coinGrid}>
            {/* Practical */}
            <div style={{ ...styles.coinSliderCard, borderLeft: '4px solid var(--color-deep-teal)' }}>
              <label style={styles.coinLabel}><Flame size={16} color="var(--color-deep-teal)" /> Practical: {coins.practical} Coins</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.practical} 
                onChange={(e) => setCoins({ ...coins, practical: parseInt(e.target.value) })}
                style={styles.slider}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--color-charcoal-light)' }}>Work, chores, scheduling, logistics.</span>
            </div>
            {/* Intellectual */}
            <div style={{ ...styles.coinSliderCard, borderLeft: '4px solid var(--color-ocean-blue)' }}>
              <label style={styles.coinLabel}><Brain size={16} color="var(--color-ocean-blue)" /> Intellectual: {coins.intellectual} Coins</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.intellectual} 
                onChange={(e) => setCoins({ ...coins, intellectual: parseInt(e.target.value) })}
                style={styles.slider}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--color-charcoal-light)' }}>Focus, studying, solving complex problems.</span>
            </div>
            {/* Emotional */}
            <div style={{ ...styles.coinSliderCard, borderLeft: '4px solid var(--color-sunrise-orange)' }}>
              <label style={styles.coinLabel}><Heart size={16} color="var(--color-sunrise-orange)" /> Emotional: {coins.emotional} Coins</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.emotional} 
                onChange={(e) => setCoins({ ...coins, emotional: parseInt(e.target.value) })}
                style={styles.slider}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--color-charcoal-light)' }}>Empathy, conflict resolution, relationship care.</span>
            </div>
            {/* Physical */}
            <div style={{ ...styles.coinSliderCard, borderLeft: '4px solid var(--color-soft-sage)' }}>
              <label style={styles.coinLabel}><UserCheck size={16} color="var(--color-soft-sage)" /> Physical: {coins.physical} Coins</label>
              <input 
                type="range" min="0" max="10" 
                value={coins.physical} 
                onChange={(e) => setCoins({ ...coins, physical: parseInt(e.target.value) })}
                style={styles.slider}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--color-charcoal-light)' }}>Exercise, manual labor, physical recovery.</span>
            </div>
          </div>

          {/* Visual coin count indicator */}
          <div style={{
            background: 'var(--color-bg-sand)',
            borderRadius: '16px',
            padding: '1.25rem',
            border: '1px solid var(--color-neutral-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>Total Wallet investment:</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: isOverinvested ? 'var(--aba-state-red)' : 'var(--color-soft-sage)' }}>
                {totalCoinsSpent} / 40 Coins
              </span>
            </div>

            {/* Visual Coin row indicator */}
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', backgroundColor: '#e2dacf', padding: '0.5rem', borderRadius: '10px' }}>
              {Array.from({ length: 40 }).map((_, i) => (
                <div 
                  key={i} 
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: i < totalCoinsSpent 
                      ? (isOverinvested ? 'var(--color-sunrise-orange)' : 'var(--color-deep-teal)') 
                      : '#c9bfae',
                    transition: 'all 0.2s ease'
                  }} 
                />
              ))}
            </div>

            {/* Overinvestment Warnings & Boundary Tips */}
            {isOverinvested ? (
              <div style={{
                backgroundColor: '#FFF2E6',
                borderLeft: '4px solid var(--color-sunrise-orange)',
                borderRadius: '8px',
                padding: '0.875rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem'
              }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-sunrise-orange)' }}>OVERINVESTMENT WARNING: {getOverinvestmentIndicator()}</span>
                <p style={{ fontSize: '0.8125rem', lineHeight: '1.4', color: 'var(--color-charcoal)' }}>
                  You are expending your daily energy budget too rapidly. Here are recommendations to lower your investment:
                </p>
                <ul style={{ fontSize: '0.75rem', color: 'var(--color-charcoal-light)', paddingLeft: '1rem', lineHeight: '1.4' }}>
                  {coins.practical > 6 && <li><strong>Practical Boundaries:</strong> Mute work notifications outside core hours and decline auxiliary tasks.</li>}
                  {coins.intellectual > 6 && <li><strong>Intellectual Boundaries:</strong> Step away from screen time and avoid over-analyzing insoluable situations.</li>}
                  {coins.emotional > 6 && <li><strong>Emotional Boundaries:</strong> Apply the "It is what it is" approach. Limit emotional coins on inconsistent relationships.</li>}
                  {coins.physical > 6 && <li><strong>Physical Boundaries:</strong> Schedule resting windows and decline strenuous physical obligations.</li>}
                </ul>
              </div>
            ) : (
              <p style={{ fontSize: '0.75rem', color: 'var(--color-soft-sage)', fontWeight: 600 }}>
                ✓ Your energy budget is balanced. You have stable boundaries.
              </p>
            )}
          </div>

          {isOverinvested && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Set your active boundary strategy:</label>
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

      {/* Session 12: Blueprint Studio */}
      {currentSession === 12 && (
        <Session12BlueprintWidget />
      )}

      {/* Unhandled Sessions (8, 9, 10, 11) */}
      {(currentSession === 8 || currentSession === 9 || currentSession === 10 || currentSession === 11) && (
        <div style={styles.sheetCard}>
          <h3 style={styles.sheetTitle}>Session {currentSession}: General Reflection & Practice</h3>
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
  const { setEmotionalState } = useStore();
  const [breathingState, setBreathingState] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sensory Grounding States
  const [sights, setSights] = useState('');
  const [touches, setTouches] = useState('');
  const [sounds, setSounds] = useState('');
  const [smells, setSmells] = useState('');
  const [taste, setTaste] = useState('');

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

  const handleGroundingComplete = () => {
    setEmotionalState('white');
    alert('Physiological reset registered! Your emotional state is calibrated back to WHITE (Calm). Keep up the consistency.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Box Breather Card */}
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

      {/* 5-4-3-2-1 Grounding Card */}
      <div style={styles.sheetCard}>
        <h3 style={styles.sheetTitle}>The 5-4-3-2-1 Sensory Grounding Tool</h3>
        <p style={styles.sheetDesc}>Engage your physical senses to halt cognitive loops and bring your awareness back to the present room.</p>
        
        <div style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>5 Sights: What are 5 things you can see around you?</label>
            <input 
              type="text" placeholder="e.g. A desk lamp, my phone, the chair, the window, a pen"
              value={sights} onChange={(e) => setSights(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>4 Touches: What are 4 textures/objects you can feel right now?</label>
            <input 
              type="text" placeholder="e.g. My feet on the carpet, texture of my shirt, keys, desk surface"
              value={touches} onChange={(e) => setTouches(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>3 Sounds: What are 3 distinct sounds you can hear?</label>
            <input 
              type="text" placeholder="e.g. Air conditioner hum, birds outside, clock ticking"
              value={sounds} onChange={(e) => setSounds(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>2 Smells: What are 2 things you can smell?</label>
            <input 
              type="text" placeholder="e.g. Coffee brewing, fresh rain outside"
              value={smells} onChange={(e) => setSmells(e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>1 Taste: What is 1 thing you can taste in your mouth?</label>
            <input 
              type="text" placeholder="e.g. Mint toothpaste, lingering tea"
              value={taste} onChange={(e) => setTaste(e.target.value)}
              style={styles.input}
            />
          </div>

          <button 
            onClick={handleGroundingComplete}
            disabled={!sights || !touches || !sounds || !smells || !taste}
            style={{ 
              ...styles.saveBtn, 
              backgroundColor: 'var(--color-soft-sage)', 
              opacity: (sights && touches && sounds && smells && taste) ? 1 : 0.6,
              color: '#ffffff'
            }}
          >
            I Feel Grounded (Reset State to WHITE)
          </button>
        </div>
      </div>
    </div>
  );
}

function Session12BlueprintWidget() {
  const { scores, addStrategy, coreBeliefs } = useStore();
  const [anchor, setAnchor] = useState('workCareer');
  const [desc, setDesc] = useState('');
  const [freq, setFreq] = useState(3);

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

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (desc.trim()) {
      addStrategy(anchor, desc, freq);
      setDesc('');
      alert(`Success! "${desc}" has been committed to your active Life Blueprint! You can track this weekly on the Blueprint tab.`);
    }
  };

  // Find low scoring anchors
  const lowAnchors = Object.entries(scores)
    .filter(([_, val]) => val < 6)
    .map(([key, _]) => key);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={styles.sheetCard}>
        <h3 style={styles.sheetTitle}>Session 12: The Life Blueprint Construction Studio</h3>
        <p style={styles.sheetDesc}>Co-construct your intellectual and practical blueprints to balance the 9 core life facets.</p>
        
        {/* Core Beliefs reference summary */}
        {coreBeliefs && (
          <div style={{
            backgroundColor: 'var(--color-bg-sand)',
            borderRadius: '12px',
            padding: '1rem',
            border: '1px solid var(--color-neutral-border)'
          }}>
            <span style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--color-sunrise-orange)', textTransform: 'uppercase' }}>Active Mentor Guidance</span>
            <p style={{ fontSize: '0.8125rem', fontStyle: 'italic', fontWeight: 600, color: 'var(--color-charcoal)', marginTop: '0.25rem' }}>
              "{coreBeliefs.mentorBeliefs || 'No mentor belief set yet. Complete Session 2 & 3 worksheets.'}"
            </p>
          </div>
        )}

        {/* Low scoring priorities indicator */}
        {lowAnchors.length > 0 && (
          <div style={{
            backgroundColor: '#FFF2E6',
            borderRadius: '12px',
            padding: '1rem',
            borderLeft: '4px solid var(--color-sunrise-orange)'
          }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-sunrise-orange)' }}>⚠️ Priority Anchors (Scores below 6)</span>
            <p style={{ fontSize: '0.8125rem', marginTop: '0.25rem', color: 'var(--color-charcoal-light)' }}>
              Consider drafting strategies for these specific facets: {lowAnchors.map(a => getAnchorFriendlyName(a)).join(', ')}.
            </p>
          </div>
        )}

        {/* Strategy Creator Form */}
        <form onSubmit={handleAdd} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>1. Select Target Anchor</label>
            <select 
              value={anchor} 
              onChange={(e) => setAnchor(e.target.value)} 
              style={styles.sessionSelect}
            >
              <option value="workCareer">Work / Career</option>
              <option value="financialSecurity">Financial Security</option>
              <option value="family">Family</option>
              <option value="friends">Friends</option>
              <option value="romanticCompanionship">Romantic / Companionship</option>
              <option value="diet">Diet</option>
              <option value="exercise">Exercise</option>
              <option value="sleep">Sleep</option>
              <option value="medicalHealth">Medical Health</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>2. Describe Practical Strategy</label>
            <input 
              type="text" 
              placeholder="e.g. Turn off work notifications by 7pm" 
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              style={styles.input}
            />
            <p style={{ fontSize: '0.7rem', color: 'var(--color-charcoal-light)', fontStyle: 'italic', marginTop: '0.125rem' }}>
              <strong>Tip:</strong> Keep strategies simple, action-oriented, and fully within your control.
            </p>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>3. Weekly Target Frequency: {freq}x / week</label>
            <input 
              type="range" min="1" max="7" 
              value={freq} 
              onChange={(e) => setFreq(parseInt(e.target.value))}
              style={styles.slider}
            />
          </div>

          <button type="submit" disabled={!desc.trim()} style={{ ...styles.saveBtn, opacity: desc.trim() ? 1 : 0.6 }}>
            Add Actionable Strategy to Blueprint
          </button>
        </form>
      </div>
    </div>
  );
}
