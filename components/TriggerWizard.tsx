'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { ShieldAlert, RefreshCw, ChevronRight, CheckCircle } from 'lucide-react';

interface TriggerWizardProps {
  onComplete?: () => void;
}

export default function TriggerWizard({ onComplete }: TriggerWizardProps) {
  const { addTriggerLog } = useStore();

  // Wizard Flow Step:
  // 1: Trigger logs input (external/internal, thoughts, body feelings)
  // 2: Emotion name & intensity
  // 3: Rationality evaluation (R+H vs UR/UH)
  // 4a: R+H sub-wizard (Control & Value questions)
  // 4b: UR/UH sub-wizard (Hold protocol instructions + action definition)
  // 5: Outcome display & Save
  const [step, setStep] = useState(1);

  // Form states
  const [triggerSource, setTriggerSource] = useState('');
  const [triggerType, setTriggerType] = useState<'external' | 'internal'>('external');
  const [thought, setThought] = useState('');
  const [physiology, setPhysiology] = useState('');
  const [emotion, setEmotion] = useState('');
  const [emotionIntensity, setEmotionIntensity] = useState(50);
  const [isReasonable, setIsReasonable] = useState<boolean | null>(null);
  
  // R+H branch state
  const [canControl, setCanControl] = useState<boolean | null>(null);
  const [alignsWithValues, setAlignsWithValues] = useState<boolean | null>(null);

  // UR/UH branch state
  const [definedThreat, setDefinedThreat] = useState('');
  const [copingAction, setCopingAction] = useState('');

  const handleNext = () => {
    if (step === 3) {
      if (isReasonable) {
        setStep(41); // Move to R+H sub-step
      } else {
        setStep(42); // Move to UR/UH sub-step
      }
    } else if (step === 41) {
      setStep(5); // Move to final outcome
    } else if (step === 42) {
      setStep(5);
    } else {
      setStep(prev => prev + 1);
    }
  };

  const getOutcome = () => {
    if (isReasonable) {
      if (canControl && alignsWithValues) {
        return {
          type: 'FIGHT / CONFRONT',
          text: 'This threat is reasonable, controllable, and aligns with your values. Act decisively and confront the situation productively.',
          color: 'var(--color-sage)',
        };
      } else {
        return {
          type: 'FLIGHT / ESCHER (Let Go)',
          text: 'This threat is either out of your control or does not align with your core values. Do not waste emotional coins. Apply the Escher Principle: let it go and redirect your focus.',
          color: 'var(--color-charcoal-light)',
        };
      }
    } else {
      return {
        type: 'HOLD PROTOCOL',
        text: 'This reaction is unreasonable or unhelpful. Stop acting on immediate emotions. Act as if you had the correct, calm interpretation. Focus on the defined threat actions.',
        color: 'var(--color-chamomile-dark)',
      };
    }
  };

  const handleSave = () => {
    const outcome = getOutcome();
    addTriggerLog({
      triggerSource: `${triggerType.toUpperCase()}: ${triggerSource}`,
      thought,
      emotion,
      emotionIntensity,
      physiology,
      reaction: `${outcome.type} - Action: ${isReasonable ? 'N/A' : copingAction}`,
      isReasonable: isReasonable ?? false,
    });
    onComplete?.();
  };

  const resetWizard = () => {
    setStep(1);
    setTriggerSource('');
    setThought('');
    setPhysiology('');
    setEmotion('');
    setEmotionIntensity(50);
    setIsReasonable(null);
    setCanControl(null);
    setAlignsWithValues(null);
    setDefinedThreat('');
    setCopingAction('');
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <h2 style={styles.title}>Trigger Triage Wizard</h2>
        <button onClick={resetWizard} style={styles.resetBtn} title="Reset">
          <RefreshCw size={16} />
        </button>
      </div>
      
      {/* Wizard Progress Line */}
      <div style={styles.progressRow}>
        <div style={{ ...styles.progressDot, backgroundColor: step >= 1 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
        <div style={{ ...styles.progressLine, backgroundColor: step >= 2 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
        <div style={{ ...styles.progressDot, backgroundColor: step >= 2 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
        <div style={{ ...styles.progressLine, backgroundColor: step >= 3 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
        <div style={{ ...styles.progressDot, backgroundColor: step >= 3 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
        <div style={{ ...styles.progressLine, backgroundColor: step >= 41 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
        <div style={{ ...styles.progressDot, backgroundColor: step >= 5 ? 'var(--color-sage)' : 'var(--color-neutral-border)' }} />
      </div>

      {/* Step 1: Trigger logs */}
      {step === 1 && (
        <div style={styles.stepContent}>
          <h3 style={styles.stepTitle}>1. What triggered you?</h3>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Trigger Source Type</label>
            <div style={styles.toggleRow}>
              <button 
                onClick={() => setTriggerType('external')}
                style={{ ...styles.toggleBtn, backgroundColor: triggerType === 'external' ? 'var(--color-sage-light)' : 'transparent', borderColor: triggerType === 'external' ? 'var(--color-sage)' : 'var(--color-neutral-border)' }}
              >
                External (Event/Person)
              </button>
              <button 
                onClick={() => setTriggerType('internal')}
                style={{ ...styles.toggleBtn, backgroundColor: triggerType === 'internal' ? 'var(--color-sage-light)' : 'transparent', borderColor: triggerType === 'internal' ? 'var(--color-sage)' : 'var(--color-neutral-border)' }}
              >
                Internal (Thought/Memory)
              </button>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Describe the trigger</label>
            <input 
              type="text" 
              placeholder="e.g. Boss sent an urgent email at 7pm" 
              value={triggerSource} 
              onChange={(e) => setTriggerSource(e.target.value)}
              style={styles.inputText}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Immediate thoughts running in your head</label>
            <textarea 
              placeholder="e.g. I am going to get fired, I am not good enough" 
              value={thought} 
              onChange={(e) => setThought(e.target.value)}
              style={styles.textarea}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Physiological body reactions (e.g. heart beating, chest tight)</label>
            <input 
              type="text" 
              placeholder="e.g. Heart rate spiked, shallow breathing" 
              value={physiology} 
              onChange={(e) => setPhysiology(e.target.value)}
              style={styles.inputText}
            />
          </div>

          <button onClick={handleNext} disabled={!triggerSource || !thought} style={styles.nextBtn}>
            Next Step <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Step 2: Emotions */}
      {step === 2 && (
        <div style={styles.stepContent}>
          <h3 style={styles.stepTitle}>2. Emotions & Intensity</h3>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Identify the primary emotion</label>
            <input 
              type="text" 
              placeholder="e.g. Anxiety, Guilt, Anger" 
              value={emotion} 
              onChange={(e) => setEmotion(e.target.value)}
              style={styles.inputText}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Emotion Intensity: <span style={styles.highlightText}>{emotionIntensity}%</span></label>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={emotionIntensity} 
              onChange={(e) => setEmotionIntensity(parseInt(e.target.value))}
              style={styles.slider}
            />
          </div>

          <button onClick={handleNext} disabled={!emotion} style={styles.nextBtn}>
            Next Step <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Step 3: Reasonable vs Unreasonable */}
      {step === 3 && (
        <div style={styles.stepContent}>
          <h3 style={styles.stepTitle}>3. Calibrate Your Reaction</h3>
          <p style={styles.stepDesc}>Is your emotional reaction and interpretation reasonable & helpful in this context?</p>
          
          <div style={styles.choiceGrid}>
            <button 
              onClick={() => { setIsReasonable(true); handleNext(); }}
              style={styles.choiceBtn}
            >
              <h4 style={{ color: 'var(--color-sage)' }}>Reasonable + Helpful (R+H)</h4>
              <p style={styles.choiceBtnDesc}>The threat is real, objective, and reacting helps resolve it.</p>
            </button>

            <button 
              onClick={() => { setIsReasonable(false); handleNext(); }}
              style={styles.choiceBtn}
            >
              <h4 style={{ color: 'var(--aba-state-red)' }}>Unreasonable / Unhelpful (UR/UH)</h4>
              <p style={styles.choiceBtnDesc}>The thought is a cognitive loop, anxiety spiral, or not helpful to sit on.</p>
            </button>
          </div>
        </div>
      )}

      {/* Step 41: R+H sub-wizard (Control & Value) */}
      {step === 41 && (
        <div style={styles.stepContent}>
          <h3 style={styles.stepTitle}>4. Assess Control & Values</h3>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Can you control this threat/stressor?</label>
            <div style={styles.toggleRow}>
              <button 
                onClick={() => setCanControl(true)}
                style={{ ...styles.toggleBtn, backgroundColor: canControl === true ? 'var(--color-sage-light)' : 'transparent', borderColor: canControl === true ? 'var(--color-sage)' : 'var(--color-neutral-border)' }}
              >
                Yes, it is controllable
              </button>
              <button 
                onClick={() => setCanControl(false)}
                style={{ ...styles.toggleBtn, backgroundColor: canControl === false ? '#FEE2E2' : 'transparent', borderColor: canControl === false ? 'var(--aba-state-red)' : 'var(--color-neutral-border)' }}
              >
                No, I cannot control it
              </button>
            </div>
          </div>

          {canControl && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Does responding align with your core Values?</label>
              <div style={styles.toggleRow}>
                <button 
                  onClick={() => setAlignsWithValues(true)}
                  style={{ ...styles.toggleBtn, backgroundColor: alignsWithValues === true ? 'var(--color-sage-light)' : 'transparent', borderColor: alignsWithValues === true ? 'var(--color-sage)' : 'var(--color-neutral-border)' }}
                >
                  Yes, it fits my values
                </button>
                <button 
                  onClick={() => setAlignsWithValues(false)}
                  style={{ ...styles.toggleBtn, backgroundColor: alignsWithValues === false ? '#FEE2E2' : 'transparent', borderColor: alignsWithValues === false ? 'var(--aba-state-red)' : 'var(--color-neutral-border)' }}
                >
                  No, it is irrelevant
                </button>
              </div>
            </div>
          )}

          <button 
            onClick={handleNext} 
            disabled={canControl === null || (canControl === true && alignsWithValues === null)} 
            style={styles.nextBtn}
          >
            Review Outcome <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Step 42: UR/UH sub-wizard (Hold protocol) */}
      {step === 42 && (
        <div style={styles.stepContent}>
          <div style={styles.alertBox}>
            <ShieldAlert size={24} color="var(--aba-state-orange)" />
            <div>
              <h4 style={{ color: 'var(--color-charcoal)' }}>HOLD PROTOCOL TRIGGERED</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-charcoal-light)' }}>
                "Act as if you had the correct, calm interpretation." Take a slow breath.
              </p>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Define: What is the ACTUAL threat here?</label>
            <input 
              type="text" 
              placeholder="e.g. I am anxious because I value my job security" 
              value={definedThreat} 
              onChange={(e) => setDefinedThreat(e.target.value)}
              style={styles.inputText}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Define: What can I actually DO about it productively?</label>
            <input 
              type="text" 
              placeholder="e.g. Set a boundaries email reply draft, sleep on it" 
              value={copingAction} 
              onChange={(e) => setCopingAction(e.target.value)}
              style={styles.inputText}
            />
          </div>

          <button onClick={handleNext} disabled={!definedThreat || !copingAction} style={styles.nextBtn}>
            Review Outcome <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Step 5: Final Outcome */}
      {step === 5 && (
        <div style={styles.stepContent}>
          <div style={{ ...styles.outcomeBox, borderLeftColor: getOutcome().color }}>
            <h3 style={{ ...styles.outcomeTitle, color: getOutcome().color }}>
              {getOutcome().type}
            </h3>
            <p style={styles.outcomeText}>{getOutcome().text}</p>
          </div>

          {!isReasonable && (
            <div style={styles.strategyDetails}>
              <p style={styles.strategyLabel}>Your defined coping action:</p>
              <p style={styles.strategyValue}>"{copingAction}"</p>
            </div>
          )}

          <button onClick={handleSave} style={styles.saveBtn}>
            <CheckCircle size={18} />
            Log Trigger to Diary
          </button>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '1.5rem',
    color: 'var(--color-charcoal)',
  },
  resetBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-charcoal-light)',
    cursor: 'pointer',
    padding: '0.25rem',
  },
  progressRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.5rem 2rem',
  },
  progressDot: {
    width: '12px',
    height: '12px',
    borderRadius: '6px',
    transition: 'background-color 0.3s ease',
  },
  progressLine: {
    height: '2px',
    flex: 1,
    transition: 'background-color 0.3s ease',
  },
  stepContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  stepTitle: {
    fontSize: '1.25rem',
    color: 'var(--color-charcoal)',
  },
  stepDesc: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '-0.75rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--color-charcoal)',
  },
  inputText: {
    width: '100%',
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    fontSize: '0.875rem',
    outline: 'none',
  },
  textarea: {
    width: '100%',
    minHeight: '70px',
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    fontFamily: 'inherit',
    fontSize: '0.875rem',
    outline: 'none',
    resize: 'none',
  },
  toggleRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  toggleBtn: {
    flex: 1,
    border: '1px solid',
    borderRadius: '10px',
    padding: '0.625rem',
    fontSize: '0.8125rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  highlightText: {
    color: 'var(--color-sage)',
    fontWeight: 700,
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-sage)',
    cursor: 'pointer',
  },
  choiceGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  choiceBtn: {
    textAlign: 'left',
    padding: '1.25rem',
    borderRadius: '16px',
    border: '1px solid var(--color-neutral-border)',
    backgroundColor: 'var(--color-bg-sand)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
  },
  choiceBtnDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
  },
  alertBox: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
    backgroundColor: 'var(--color-chamomile)',
    borderRadius: '12px',
    padding: '1rem',
  },
  outcomeBox: {
    borderLeft: '4px solid',
    padding: '1.25rem',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  outcomeTitle: {
    fontSize: '1.125rem',
    fontWeight: 700,
  },
  outcomeText: {
    fontSize: '0.875rem',
    lineHeight: '1.45',
    color: 'var(--color-charcoal)',
  },
  strategyDetails: {
    backgroundColor: 'var(--color-sage-light)',
    borderRadius: '12px',
    padding: '1rem',
  },
  strategyLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-sage)',
    textTransform: 'uppercase',
  },
  strategyValue: {
    fontSize: '0.875rem',
    fontStyle: 'italic',
    color: 'var(--color-charcoal)',
    marginTop: '0.25rem',
  },
  nextBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.375rem',
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '0.875rem',
    fontSize: '0.9375rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.5rem',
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
  },
};
