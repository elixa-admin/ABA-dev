'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { ShieldAlert, RefreshCw, Send, CheckCircle, Bot, User, Sparkles } from 'lucide-react';

interface TriggerWizardProps {
  onComplete?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  tip?: string;
  type?: 'outcome' | 'info';
}

export default function TriggerWizard({ onComplete }: TriggerWizardProps) {
  const { addTriggerLog } = useStore();
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Flow steps:
  // 0: Init / source type choice
  // 1: Source description
  // 2: Thoughts text
  // 3: Physiology text
  // 4: Emotion text
  // 5: Emotion intensity slider
  // 6: Reasonability choice (R+H vs UR/UH)
  // 7a (R+H): Control choice
  // 7b (R+H & Control): Values choice
  // 8a (UR/UH): Actual threat
  // 8b (UR/UH): Coping action
  // 9: Final Outcome
  const [currentStep, setCurrentStep] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Raw states
  const [triggerType, setTriggerType] = useState<'external' | 'internal'>('external');
  const [triggerSource, setTriggerSource] = useState('');
  const [thought, setThought] = useState('');
  const [physiology, setPhysiology] = useState('');
  const [emotion, setEmotion] = useState('');
  const [emotionIntensity, setEmotionIntensity] = useState(50);
  const [isReasonable, setIsReasonable] = useState<boolean | null>(null);
  const [canControl, setCanControl] = useState<boolean | null>(null);
  const [alignsWithValues, setAlignsWithValues] = useState<boolean | null>(null);
  const [definedThreat, setDefinedThreat] = useState('');
  const [copingAction, setCopingAction] = useState('');

  // Input states for current step
  const [textInput, setTextInput] = useState('');

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentStep]);

  // Initialize first message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        sender: 'assistant',
        text: "Hi! Let's triage this emotional trigger together. First, is this reaction driven by an external event or an internal thought/memory?",
        tip: "Clinical Tip: External triggers are objective occurrences (e.g. someone's comment), whereas internal triggers are thoughts, body feelings, or memories that bubble up."
      }
    ]);
  }, []);

  const addMessage = (sender: 'assistant' | 'user', text: string, tip?: string, type?: 'outcome' | 'info') => {
    setMessages(prev => [...prev, { id: Math.random().toString(), sender, text, tip, type }]);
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

  const handleSourceType = (type: 'external' | 'internal') => {
    setTriggerType(type);
    addMessage('user', type === 'external' ? 'External Event / Person' : 'Internal Thought / Memory');
    
    // Move to step 1
    setCurrentStep(1);
    setTimeout(() => {
      addMessage(
        'assistant',
        "Describe the trigger. What exactly happened?",
        "Clinical Tip: Keep this description factual and objective. Write 'Urgent email from boss' rather than 'My boss is angry and I am going to fail.'"
      );
    }, 300);
  };

  const handleTextInputSubmit = () => {
    if (!textInput.trim()) return;

    const val = textInput;
    setTextInput('');

    addMessage('user', val);

    if (currentStep === 1) {
      setTriggerSource(val);
      setCurrentStep(2);
      setTimeout(() => {
        addMessage(
          'assistant',
          "What immediate thoughts ran through your mind when this happened?",
          "Clinical Tip: Capture the raw, unfiltered thoughts. We will analyze their helpfulness shortly."
        );
      }, 300);
    } else if (currentStep === 2) {
      setThought(val);
      setCurrentStep(3);
      setTimeout(() => {
        addMessage(
          'assistant',
          "What physiological body reactions did you notice? (e.g. shallow breathing, racing pulse, tightness in chest)",
          "Clinical Tip: Body reactions tell us about our nervous system's stress state before the mind fully processes it."
        );
      }, 300);
    } else if (currentStep === 3) {
      setPhysiology(val);
      setCurrentStep(4);
      setTimeout(() => {
        addMessage(
          'assistant',
          "Identify the primary emotion you are feeling (e.g. Anxiety, Anger, Guilt, Frustration).",
          "Clinical Tip: Anger usually protects a boundary rule; Anxiety signals safety or acceptance vulnerabilities."
        );
      }, 300);
    } else if (currentStep === 4) {
      setEmotion(val);
      setCurrentStep(5);
      // Intensity step uses a slider, handled below
    } else if (currentStep === 81) {
      setDefinedThreat(val);
      setCurrentStep(82);
      setTimeout(() => {
        addMessage(
          'assistant',
          "Define: What can you actually DO about it productively right now?"
        );
      }, 300);
    } else if (currentStep === 82) {
      setCopingAction(val);
      setCurrentStep(9);
      // Wait for outcome rendering
    }
  };

  // Step 5: Slider submit
  const handleIntensitySubmit = () => {
    addMessage('user', `Intensity level: ${emotionIntensity}%`);
    setCurrentStep(6);
    setTimeout(() => {
      addMessage(
        'assistant',
        "Let's calibrate. Is this emotional reaction and interpretation reasonable & helpful in this context?",
        "Calibration Tip: Ask yourself if a neutral third party would agree the threat is objective and that reacting with this intensity resolves the problem."
      );
    }, 300);
  };

  // Step 6: Reasonability
  const handleReasonability = (reasonable: boolean) => {
    setIsReasonable(reasonable);
    addMessage('user', reasonable ? 'Reasonable + Helpful (R+H)' : 'Unreasonable / Unhelpful (UR/UH)');

    if (reasonable) {
      setCurrentStep(71);
      setTimeout(() => {
        addMessage(
          'assistant',
          "Can you control this threat/stressor?",
          "Clinical Tip: Focus only on what lies inside your sphere of direct control (your actions, your boundaries)."
        );
      }, 300);
    } else {
      setCurrentStep(81);
      setTimeout(() => {
        addMessage(
          'assistant',
          "HOLD PROTOCOL ACTIVATED. Since this interpretation is unreasonable or unhelpful, let's calm down. Formulate the ACTUAL core threat in one objective sentence."
        );
      }, 300);
    }
  };

  // Step 71: Control
  const handleControl = (control: boolean) => {
    setCanControl(control);
    addMessage('user', control ? 'Yes, I can control it' : 'No, I cannot control it');

    if (control) {
      setCurrentStep(72);
      setTimeout(() => {
        addMessage(
          'assistant',
          "Does taking action align with your core values?",
          "Clinical Tip: Spending emotional coins is only worth it if the action moves you closer to the kind of person you want to be."
        );
      }, 300);
    } else {
      // Not controllable -> Flight / Escher
      setCurrentStep(9);
    }
  };

  // Step 72: Values
  const handleValues = (values: boolean) => {
    setAlignsWithValues(values);
    addMessage('user', values ? 'Yes, it aligns with my values' : 'No, it does not align with my values');
    setCurrentStep(9);
  };

  // Trigger outcome message when step 9 is reached
  useEffect(() => {
    if (currentStep === 9) {
      const outcome = getOutcome();
      setTimeout(() => {
        addMessage(
          'assistant',
          `Based on your calibration, the recommended strategy is: ${outcome.type}`,
          outcome.text,
          'outcome'
        );
      }, 300);
    }
  }, [currentStep, isReasonable, canControl, alignsWithValues]);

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
    setCurrentStep(0);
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
    setTextInput('');
    setMessages([
      {
        id: 'welcome',
        sender: 'assistant',
        text: "Hi! Let's triage this emotional trigger together. First, is this reaction driven by an external event or an internal thought/memory?",
        tip: "Clinical Tip: External triggers are objective occurrences (e.g. someone's comment), whereas internal triggers are thoughts, body feelings, or memories that bubble up."
      }
    ]);
  };

  return (
    <div style={styles.wizardContainer}>
      <div style={styles.headerRow}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={20} color="var(--color-sunrise-orange)" />
          <h2 style={styles.title}>Conversational Trigger Triage</h2>
        </div>
        <button onClick={resetWizard} style={styles.resetBtn} title="Reset Triage">
          <RefreshCw size={16} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Restart</span>
        </button>
      </div>

      {/* Chat History Viewport */}
      <div style={styles.chatViewport}>
        {messages.map((msg) => {
          const isAssistant = msg.sender === 'assistant';
          
          if (msg.type === 'outcome') {
            const outcome = getOutcome();
            return (
              <div key={msg.id} style={styles.outcomeMessage}>
                <div style={{ ...styles.outcomeBox, borderLeftColor: outcome.color }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <Bot size={18} color={outcome.color} />
                    <span style={{ ...styles.outcomeTitle, color: outcome.color }}>{msg.text}</span>
                  </div>
                  <p style={styles.outcomeText}>{msg.tip}</p>
                  
                  {!isReasonable && (
                    <div style={styles.copingBox}>
                      <span style={styles.copingLabel}>Your Coping Action Commitment:</span>
                      <p style={styles.copingText}>"{copingAction}"</p>
                    </div>
                  )}

                  <button onClick={handleSave} style={styles.saveBtn}>
                    <CheckCircle size={18} />
                    Log to Triage Diary
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              style={{
                ...styles.chatRow,
                justifyContent: isAssistant ? 'flex-start' : 'flex-end',
              }}
            >
              {isAssistant && (
                <div style={styles.avatarAssistant}>
                  <Bot size={16} color="var(--color-charcoal)" />
                </div>
              )}

              <div style={styles.messageBubbleWrapper}>
                <div
                  style={{
                    ...styles.messageBubble,
                    backgroundColor: isAssistant ? 'var(--color-bg-sand)' : 'var(--color-sage)',
                    color: isAssistant ? 'var(--color-charcoal)' : '#ffffff',
                    borderRadius: isAssistant ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                  }}
                >
                  {msg.text}
                </div>
                
                {isAssistant && msg.tip && (
                  <div style={styles.tipText}>
                    {msg.tip}
                  </div>
                )}
              </div>

              {!isAssistant && (
                <div style={styles.avatarUser}>
                  <User size={16} color="#ffffff" />
                </div>
              )}
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Chat Input / Action Bar */}
      <div style={styles.actionBar}>
        {currentStep === 0 && (
          <div style={styles.btnRow}>
            <button onClick={() => handleSourceType('external')} style={styles.actionBtn}>
              External (Event/Person)
            </button>
            <button onClick={() => handleSourceType('internal')} style={styles.actionBtn}>
              Internal (Thought/Memory)
            </button>
          </div>
        )}

        {(currentStep === 1 || currentStep === 2 || currentStep === 3 || currentStep === 4 || currentStep === 81 || currentStep === 82) && (
          <div style={styles.inputContainer}>
            <input
              type="text"
              placeholder={
                currentStep === 1 ? "Describe the factual trigger..." :
                currentStep === 2 ? "What thoughts did you have?..." :
                currentStep === 3 ? "How does your body feel?..." :
                currentStep === 4 ? "What is the primary emotion?..." :
                currentStep === 81 ? "What is the actual core threat?..." :
                "What can you productively do?..."
              }
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTextInputSubmit();
              }}
              style={styles.chatInput}
            />
            <button onClick={handleTextInputSubmit} disabled={!textInput.trim()} style={styles.sendBtn}>
              <Send size={16} />
            </button>
          </div>
        )}

        {currentStep === 5 && (
          <div style={styles.sliderContainer}>
            <div style={styles.sliderLabelRow}>
              <span style={styles.label}>Emotion Intensity:</span>
              <span style={styles.intensityBadge}>{emotionIntensity}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={emotionIntensity}
              onChange={(e) => setEmotionIntensity(parseInt(e.target.value))}
              style={styles.slider}
            />
            <button onClick={handleIntensitySubmit} style={styles.submitBtn}>
              Confirm Intensity
            </button>
          </div>
        )}

        {currentStep === 6 && (
          <div style={styles.btnRow}>
            <button 
              onClick={() => handleReasonability(true)} 
              style={{ ...styles.actionBtn, backgroundColor: 'var(--color-sage-light)', color: 'var(--color-sage)', borderColor: 'var(--color-sage)' }}
            >
              Reasonable + Helpful (R+H)
            </button>
            <button 
              onClick={() => handleReasonability(false)} 
              style={{ ...styles.actionBtn, backgroundColor: '#FEE2E2', color: 'var(--aba-state-red)', borderColor: 'var(--aba-state-red)' }}
            >
              Unreasonable / Unhelpful (UR/UH)
            </button>
          </div>
        )}

        {currentStep === 71 && (
          <div style={styles.btnRow}>
            <button onClick={() => handleControl(true)} style={styles.actionBtn}>
              Yes, I can control it
            </button>
            <button onClick={() => handleControl(false)} style={{ ...styles.actionBtn, borderColor: 'var(--aba-state-red)', color: 'var(--aba-state-red)' }}>
              No, I cannot control it
            </button>
          </div>
        )}

        {currentStep === 72 && (
          <div style={styles.btnRow}>
            <button onClick={() => handleValues(true)} style={styles.actionBtn}>
              Yes, it fits my values
            </button>
            <button onClick={() => handleValues(false)} style={{ ...styles.actionBtn, borderColor: 'var(--aba-state-red)', color: 'var(--aba-state-red)' }}>
              No, it does not
            </button>
          </div>
        )}

        {currentStep === 9 && (
          <div style={styles.completedBanner}>
            Calibration complete. Click "Log to Triage Diary" in the diagnostic summary above.
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wizardContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '520px',
    backgroundColor: 'var(--color-surface-white)',
    borderRadius: '24px',
    overflow: 'hidden',
    border: '1px solid var(--color-neutral-border)',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.25rem',
    borderBottom: '1px solid var(--color-neutral-border)',
    backgroundColor: 'var(--color-bg-sand)',
  },
  title: {
    fontSize: '1.125rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  resetBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    background: 'none',
    border: 'none',
    color: 'var(--color-charcoal-light)',
    cursor: 'pointer',
    padding: '0.25rem 0.5rem',
    borderRadius: '8px',
    transition: 'background-color 0.2s',
  },
  chatViewport: {
    flex: 1,
    overflowY: 'auto',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    backgroundColor: 'var(--color-surface-white)',
  },
  chatRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    maxWidth: '85%',
  },
  avatarAssistant: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-bg-sand)',
    border: '1px solid var(--color-neutral-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '2px',
  },
  avatarUser: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-sage)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '2px',
    alignSelf: 'flex-end',
  },
  messageBubbleWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  messageBubble: {
    padding: '0.75rem 1rem',
    fontSize: '0.875rem',
    lineHeight: '1.45',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  },
  tipText: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
    fontStyle: 'italic',
    paddingLeft: '0.25rem',
    opacity: 0.85,
    lineHeight: '1.3',
  },
  outcomeMessage: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
  },
  outcomeBox: {
    width: '100%',
    borderLeft: '4px solid',
    borderRadius: '16px',
    padding: '1.25rem',
    backgroundColor: 'var(--color-bg-sand)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  outcomeTitle: {
    fontSize: '1rem',
    fontWeight: 700,
  },
  outcomeText: {
    fontSize: '0.875rem',
    lineHeight: '1.45',
    color: 'var(--color-charcoal)',
  },
  copingBox: {
    backgroundColor: 'var(--color-sage-light)',
    borderRadius: '12px',
    padding: '0.75rem 1rem',
  },
  copingLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-sage)',
    textTransform: 'uppercase',
  },
  copingText: {
    fontSize: '0.875rem',
    fontStyle: 'italic',
    color: 'var(--color-charcoal)',
    marginTop: '0.125rem',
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
    padding: '0.75rem 1.25rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
    alignSelf: 'flex-start',
    marginTop: '0.25rem',
    transition: 'opacity 0.2s',
  },
  actionBar: {
    padding: '0.875rem 1.25rem',
    borderTop: '1px solid var(--color-neutral-border)',
    backgroundColor: 'var(--color-bg-sand)',
  },
  btnRow: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  actionBtn: {
    flex: 1,
    minWidth: '130px',
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '12px',
    padding: '0.75rem',
    fontSize: '0.8125rem',
    fontWeight: 600,
    color: 'var(--color-charcoal)',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
  },
  inputContainer: {
    display: 'flex',
    gap: '0.5rem',
    width: '100%',
  },
  chatInput: {
    flex: 1,
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    fontSize: '0.875rem',
    outline: 'none',
    backgroundColor: 'var(--color-surface-white)',
  },
  sendBtn: {
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    width: '42px',
    height: '42px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  sliderContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  sliderLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8125rem',
  },
  label: {
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
  },
  intensityBadge: {
    color: 'var(--color-sage)',
    fontWeight: 700,
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-sage)',
    cursor: 'pointer',
  },
  submitBtn: {
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '0.625rem',
    fontSize: '0.8125rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.25rem',
  },
  completedBanner: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
};
