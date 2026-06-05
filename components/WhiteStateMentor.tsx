'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, MessageSquare, User, Bot, RefreshCw } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, where, limit } from 'firebase/firestore';

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isAi?: boolean;
}

export default function WhiteStateMentor() {
  const { emotionalState, setEmotionalState } = useStore();
  const [activeTab, setActiveTab] = useState<'practitioner' | 'ai'>('ai');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Default AI introduction based on the current emotional state
  useEffect(() => {
    if (activeTab === 'ai') {
      const getGreeting = () => {
        switch (emotionalState) {
          case 'black':
            return "I notice you are in a Crisis (Black) state. Please pause. Take a deep, slow breath. Focus on your physical sensory environment right now: what are 3 things you can feel?";
          case 'red':
            return "It seems you are in a Reactive (Red) state. Let's redirect this energy. What is the immediate thought causing this escalation?";
          case 'orange':
            return "You are in a Stressed (Orange) state. Let's map your triggers. What practical task can we break down into micro-steps right now?";
          case 'yellow':
            return "Welcome. You are Mindful (Yellow). Let's check in on your 9 life anchors. Which anchor needs calibration today?";
          case 'white':
          default:
            return "You are in a Calm (White) state. Excellent alignment. Continue observing your thoughts and reinforcing your active strategies.";
        }
      };

      setMessages([
        {
          id: 'initial',
          senderId: 'ai',
          text: getGreeting(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isAi: true
        }
      ]);
    } else {
      // Practitioner chat messages (Sync from Firestore or mock fallback)
      setMessages([
        {
          id: 'pract-1',
          senderId: 'practitioner',
          text: "Hi there! I reviewed your Anchor Wheel calibration for today. Great progress on your exercise strategy. How are you feeling about your family anchor this week?",
          timestamp: "10:30 AM"
        }
      ]);
    }
  }, [activeTab, emotionalState]);

  // Scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      senderId: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = inputText;
    setInputText('');

    if (activeTab === 'ai') {
      setIsTyping(true);
      setTimeout(() => {
        // AI responses simulating cognitive recalibration connected to the knowledgebase files
        let reply = "Continue tracking this thought. Under Dr. Hanan Bushkin's ABA framework, is this emotion reasonable relative to the trigger?";
        
        if (currentInput.toLowerCase().includes('stress') || currentInput.toLowerCase().includes('work') || currentInput.toLowerCase().includes('job')) {
          reply = "Remember Coin Theory (Session 5): we only have 40 energy coins daily. Are you overinvesting emotional/intellectual coins here? How can we set a clear, physical boundary to protect your Work/Career anchor? (See: /vault/Frameworks_and_Blueprints.md)";
        } else if (currentInput.toLowerCase().includes('angry') || currentInput.toLowerCase().includes('hate') || currentInput.toLowerCase().includes('rage')) {
          reply = "Anger is often a reactive (Red) boundary check. Let's take a step back. What core assumption or rule for safety is currently being threatened? (Refer to: /vault/How_to_Control_your_Rage.md)";
        } else if (currentInput.toLowerCase().includes('stuck') || currentInput.toLowerCase().includes('decision') || currentInput.toLowerCase().includes('choice')) {
          reply = "Choice paralysis creates insoluble loops (Escher situations). The ABA recommendation: take a stand. Make a firm choice instead of sitting on the fence. Try opening the Triage Wizard and executing the 51/49 Split exercise. (Refer to: /vault/Sunken_Cost_Syndrome.md)";
        } else if (currentInput.toLowerCase().includes('grief') || currentInput.toLowerCase().includes('sad') || currentInput.toLowerCase().includes('loss')) {
          reply = "Grief is a heavy emotional load. Give yourself space. ABA recommendation: structure small daily steps without forcing emotional output immediately. (Refer to: /vault/How_to_Deal_with_Grief.md)";
        } else if (currentInput.toLowerCase().includes('done') || currentInput.toLowerCase().includes('calm') || currentInput.toLowerCase().includes('better')) {
          reply = "Wonderful. Let's calibrate your state indicator back to White (Calm). Keep observing and stay grounded.";
          setEmotionalState('white');
        }

        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          senderId: 'ai',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isAi: true
        }]);
        setIsTyping(false);
      }, 1000);
    } else {
      // Practitioner chat sync pipeline (Firestore integration check)
      const user = auth.currentUser;
      if (user && navigator.onLine) {
        addDoc(collection(db, 'chats'), {
          senderUid: user.uid,
          recipientUid: 'practitioner-id',
          messageText: currentInput,
          timestamp: new Date().toISOString(),
          read: false
        }).catch(err => console.warn("Failed to upload chat message:", err));
      }
    }
  };

  return (
    <div style={styles.chatCard}>
      {/* Tab Switcher */}
      <div style={styles.tabHeader}>
        <button 
          onClick={() => setActiveTab('ai')}
          style={{ ...styles.tabBtn, ...(activeTab === 'ai' ? styles.tabBtnActive : {}) }}
        >
          <Sparkles size={16} /> White State AI Mentor
        </button>
        <button 
          onClick={() => setActiveTab('practitioner')}
          style={{ ...styles.tabBtn, ...(activeTab === 'practitioner' ? styles.tabBtnActive : {}) }}
        >
          <MessageSquare size={16} /> My Psychologist
        </button>
      </div>

      {/* Messages Pane */}
      <div style={styles.chatArea}>
        <div style={styles.messagesList}>
          {messages.map((msg) => {
            const isSelf = msg.senderId === 'user';
            return (
              <div 
                key={msg.id} 
                style={{ 
                  ...styles.messageRow, 
                  justifyContent: isSelf ? 'flex-end' : 'flex-start' 
                }}
              >
                {!isSelf && (
                  <div style={styles.avatar}>
                    {msg.isAi ? <Bot size={14} color="var(--color-sunrise-orange)" /> : <User size={14} color="var(--color-ocean-blue)" />}
                  </div>
                )}
                <div style={{
                  ...styles.bubble,
                  backgroundColor: isSelf ? 'var(--color-active-primary)' : 'var(--color-bg-sand)',
                  color: isSelf ? '#ffffff' : 'var(--color-charcoal)',
                  borderRadius: isSelf ? '18px 18px 2px 18px' : '18px 18px 18px 2px'
                }}>
                  <p style={styles.bubbleText}>{msg.text}</p>
                  <span style={{ 
                    ...styles.timestamp, 
                    color: isSelf ? 'rgba(255,255,255,0.7)' : 'var(--color-charcoal-light)' 
                  }}>{msg.timestamp}</span>
                </div>
              </div>
            );
          })}
          {isTyping && (
            <div style={styles.typingIndicator}>
              <span style={styles.dot}>•</span>
              <span style={styles.dot}>•</span>
              <span style={styles.dot}>•</span>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </div>

      {/* Input Row */}
      <form onSubmit={handleSendMessage} style={styles.inputForm}>
        <input 
          type="text" 
          placeholder={activeTab === 'ai' ? "Talk to the mentor..." : "Message your practitioner..."}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          style={styles.textInput}
        />
        <button type="submit" style={styles.sendBtn}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  chatCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '24px',
    height: '420px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 20px -2px rgba(11, 34, 72, 0.04)',
    overflow: 'hidden',
  },
  tabHeader: {
    display: 'flex',
    backgroundColor: 'var(--color-bg-sand)',
    borderBottom: '1px solid var(--color-neutral-border)',
  },
  tabBtn: {
    flex: 1,
    padding: '0.875rem 1rem',
    border: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.8125rem',
    fontWeight: 600,
    cursor: 'pointer',
    color: 'var(--color-charcoal-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.375rem',
    transition: 'all 0.2s ease',
  },
  tabBtnActive: {
    backgroundColor: 'var(--color-surface-white)',
    color: 'var(--color-anchor-navy)',
    boxShadow: '0 -2px 0 0 var(--color-sunrise-orange) inset',
  },
  chatArea: {
    flex: 1,
    padding: '1.25rem',
    overflowY: 'auto',
  },
  messagesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  messageRow: {
    display: 'flex',
    gap: '0.625rem',
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-bg-sand)',
    border: '1px solid var(--color-neutral-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bubble: {
    padding: '0.75rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
  },
  bubbleText: {
    fontSize: '0.875rem',
    lineHeight: '1.4',
    margin: 0,
  },
  timestamp: {
    fontSize: '0.6875rem',
    alignSelf: 'flex-end',
  },
  typingIndicator: {
    alignSelf: 'flex-start',
    backgroundColor: 'var(--color-bg-sand)',
    padding: '0.5rem 1rem',
    borderRadius: '18px',
    display: 'flex',
    gap: '2px',
    color: 'var(--color-charcoal-light)',
  },
  dot: {
    fontSize: '1.125rem',
    lineHeight: '1',
  },
  inputForm: {
    borderTop: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    display: 'flex',
    gap: '0.5rem',
    backgroundColor: 'var(--color-surface-white)',
  },
  textInput: {
    flex: 1,
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.625rem 1rem',
    fontSize: '0.875rem',
    outline: 'none',
  },
  sendBtn: {
    backgroundColor: 'var(--color-anchor-navy)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    width: '38px',
    height: '38px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  }
};
