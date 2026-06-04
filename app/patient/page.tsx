'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import AnchorWheel from '@/components/AnchorWheel';
import DailyDiaryLog from '@/components/DailyDiaryLog';
import TriggerWizard from '@/components/TriggerWizard';
import SessionWorksheets from '@/components/SessionWorksheets';
import AdminConsole from '@/components/AdminConsole';
import PatientJourneyTour from '@/components/PatientJourneyTour';
import WhiteStateMentor from '@/components/WhiteStateMentor';
import { ShieldCheck, Plus, Check, Compass, BookOpen, Zap, ClipboardList, Settings, Lock } from 'lucide-react';

type TabId = 'wheel' | 'blueprint' | 'wizard' | 'worksheets' | 'settings' | 'admin';

export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('wheel');
  
  // Zustand Store Hooks
  const { 
    currentSession,
    scores, 
    emotionalState, 
    strategies, 
    addStrategy, 
    archiveStrategy,
    triggerLogs
  } = useStore();

  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);

  // New Strategy Form States
  const [stratDesc, setStratDesc] = useState('');
  const [stratFreq, setStratFreq] = useState(3);
  const [stratAnchor, setStratAnchor] = useState('workCareer');

  const activeStrategies = strategies.filter(s => s.status === 'active');
  const archivedStrategies = strategies.filter(s => s.status === 'archived');

  const handleAddStrategy = (e: React.FormEvent) => {
    e.preventDefault();
    if (stratDesc.trim()) {
      addStrategy(stratAnchor, stratDesc, stratFreq);
      setStratDesc('');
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
      {/* Platform Header */}
      <header style={styles.header}>
        <h1 style={styles.title}>Anchored</h1>
        <p style={styles.subtitle}>ABA Tracking Companion • Session {currentSession} Progress</p>
      </header>

      {/* Session Guided Journey Tour */}
      <PatientJourneyTour 
        currentSession={currentSession} 
        onNavigateTab={(tabId) => setActiveTab(tabId)} 
      />

      {/* Mobile-first bottom navigation bar */}
      <nav style={styles.tabsNav}>
        <button 
          onClick={() => setActiveTab('wheel')}
          style={{ ...styles.tabBtn, color: activeTab === 'wheel' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)' }}
        >
          <Compass size={20} />
          <span style={styles.tabLabel}>Wheel</span>
        </button>
        <button 
          onClick={() => setActiveTab('blueprint')}
          style={{ ...styles.tabBtn, color: activeTab === 'blueprint' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)' }}
        >
          <BookOpen size={20} />
          <span style={styles.tabLabel}>Blueprint</span>
        </button>
        <button 
          onClick={() => setActiveTab('wizard')}
          style={{ ...styles.tabBtn, color: activeTab === 'wizard' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)' }}
        >
          <Zap size={20} />
          <span style={styles.tabLabel}>Triage</span>
        </button>
        <button 
          onClick={() => setActiveTab('worksheets')}
          style={{ ...styles.tabBtn, color: activeTab === 'worksheets' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)' }}
        >
          <ClipboardList size={20} />
          <span style={styles.tabLabel}>Worksheets</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          style={{ ...styles.tabBtn, color: activeTab === 'settings' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)' }}
        >
          <Settings size={20} />
          <span style={styles.tabLabel}>Pairing</span>
        </button>
        <button 
          onClick={() => setActiveTab('admin')}
          style={{ ...styles.tabBtn, color: activeTab === 'admin' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)' }}
        >
          <Lock size={20} />
          <span style={styles.tabLabel}>Admin</span>
        </button>
      </nav>

      {/* Views Container */}
      <div style={styles.viewsWrapper}>
        
        {/* Tab 1: Wheel & Logging */}
        {activeTab === 'wheel' && (
          <div style={styles.gridTwoColumns}>
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>My Life Calibration</h2>
              <p style={styles.cardSubtitle}>Tap segments to review or change score focus</p>
              
              <div style={styles.wheelWrapper}>
                <AnchorWheel 
                  scores={scores} 
                  onSelectAnchor={(id) => setSelectedAnchor(id)} 
                />
              </div>

              {/* Logging CTA */}
              <button onClick={() => setShowLogModal(true)} style={styles.logCtaBtn}>
                Open Daily Diary Log
              </button>
            </section>

            {/* Selected segment focus & history */}
            <section style={styles.card}>
              {selectedAnchor ? (
                <div style={styles.focusContainer}>
                  <span style={styles.focusTag}>Selected Anchor Focus</span>
                  <h2 style={styles.cardTitle}>{getAnchorFriendlyName(selectedAnchor)}</h2>
                  
                  <div style={styles.scoreRow}>
                    <span style={styles.scoreLabel}>Calibration Level:</span>
                    <span style={styles.scoreVal}>{scores[selectedAnchor] || 0}/10</span>
                  </div>

                  <div style={styles.focusSection}>
                    <h3 style={styles.sectionHeading}>Active Strategies</h3>
                    {strategies.filter(s => s.anchorId === selectedAnchor && s.status === 'active').length > 0 ? (
                      <div style={styles.stratTinyList}>
                        {strategies.filter(s => s.anchorId === selectedAnchor && s.status === 'active').map(s => (
                          <div key={s.id} style={styles.stratTinyItem}>
                            <p style={styles.stratTinyDesc}>{s.description}</p>
                            <span style={styles.stratTinyFreq}>{s.targetFrequency}x/week</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={styles.emptyText}>No active strategies for this anchor yet. Add one in the "My Blueprint" tab.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div style={styles.emptySelection}>
                  <h3 style={styles.emptyTitle}>Select a segment</h3>
                  <p style={styles.emptyText}>Click on the wheel segments to review target strategies, priorities, and score details.</p>
                </div>
              )}

              {/* State Status card */}
              <div style={{ ...styles.stateBox, backgroundColor: `var(--aba-state-${emotionalState})` }}>
                <ShieldCheck size={20} color={emotionalState === 'black' ? '#ffffff' : 'var(--color-charcoal)'} />
                <span style={{ color: emotionalState === 'black' ? '#ffffff' : 'var(--color-charcoal)', fontWeight: 600 }}>
                  Current State: {emotionalState.toUpperCase()}
                </span>
              </div>

              {/* White State Mentor & Chat */}
              <WhiteStateMentor />
            </section>
          </div>
        )}

        {/* Tab 2: Blueprint Goals Editor */}
        {activeTab === 'blueprint' && (
          <div style={styles.gridTwoColumns}>
            {/* Create Goal */}
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>Add Strategy</h2>
              <p style={styles.cardSubtitle}>Define a clear, free-text behavioral goal</p>
              
              <form onSubmit={handleAddStrategy} style={styles.form}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Target Anchor</label>
                  <select 
                    value={stratAnchor} 
                    onChange={(e) => setStratAnchor(e.target.value)} 
                    style={styles.select}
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
                  <label style={styles.label}>Describe Strategy</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Read 15 mins before sleeping" 
                    value={stratDesc}
                    onChange={(e) => setStratDesc(e.target.value)}
                    style={styles.inputText}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Weekly Frequency: {stratFreq}x</label>
                  <input 
                    type="range" 
                    min="1" 
                    max="7" 
                    value={stratFreq} 
                    onChange={(e) => setStratFreq(parseInt(e.target.value))}
                    style={styles.slider}
                  />
                </div>

                <button type="submit" disabled={!stratDesc.trim()} style={styles.addBtn}>
                  <Plus size={18} /> Add to Blueprint
                </button>
              </form>
            </section>

            {/* List Active Blueprints */}
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>My Blueprint Goals</h2>
              <p style={styles.cardSubtitle}>Active commitments & archived milestones</p>
              
              <div style={styles.blueprintsList}>
                {activeStrategies.length > 0 ? (
                  activeStrategies.map((strat) => (
                    <div key={strat.id} style={styles.blueprintRow}>
                      <div>
                        <span style={styles.blueprintAnchor}>[{getAnchorFriendlyName(strat.anchorId)}]</span>
                        <p style={styles.blueprintDesc}>{strat.description}</p>
                      </div>
                      <button 
                        onClick={() => archiveStrategy(strat.id)} 
                        style={styles.archiveBtn}
                        title="Archive goal"
                      >
                        <Check size={14} /> Complete
                      </button>
                    </div>
                  ))
                ) : (
                  <p style={styles.emptyText}>No active strategies currently. Create one to begin.</p>
                )}
              </div>

              {archivedStrategies.length > 0 && (
                <div style={styles.archiveSection}>
                  <h3 style={styles.archiveHeader}>Archived / Completed Milestones</h3>
                  <div style={styles.archivedList}>
                    {archivedStrategies.map((strat) => (
                      <div key={strat.id} style={styles.archiveRow}>
                        <span style={styles.archiveAnchor}>[{getAnchorFriendlyName(strat.anchorId)}]</span>
                        <span style={styles.archiveText}>{strat.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 3: Triage Wizard */}
        {activeTab === 'wizard' && (
          <div style={styles.gridSingleColumn}>
            <section style={styles.card}>
              <TriggerWizard onComplete={() => setActiveTab('wheel')} />
            </section>
            
            {/* Historical Trigger Log list */}
            {triggerLogs.length > 0 && (
              <section style={styles.card}>
                <h2 style={styles.cardTitle}>Trigger History</h2>
                <div style={styles.triggerLogsList}>
                  {triggerLogs.map((log) => (
                    <div key={log.id} style={styles.triggerLogItem}>
                      <div style={styles.triggerLogHeader}>
                        <span style={styles.triggerLogDate}>{log.dateLogged}</span>
                        <span style={{ 
                          ...styles.triggerReasonBadge, 
                          backgroundColor: log.isReasonable ? 'var(--color-sage-light)' : 'var(--color-neutral-border)',
                          color: log.isReasonable ? 'var(--color-sage)' : 'var(--color-charcoal-light)',
                        }}>
                          {log.isReasonable ? 'Reasonable' : 'Unreasonable'}
                        </span>
                      </div>
                      <p style={styles.triggerLogBody}><strong>Trigger:</strong> {log.triggerSource}</p>
                      <p style={styles.triggerLogBody}><strong>Emotion:</strong> {log.emotion} ({log.emotionIntensity}%)</p>
                      <p style={styles.triggerLogBody}><strong>Outcome:</strong> {log.reaction}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
        {activeTab === 'worksheets' && <SessionWorksheets />}
        
        {/* Tab 5: Settings / Pairing Code */}
        {activeTab === 'settings' && (
          <div style={styles.gridSingleColumn}>
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>Settings & Practitioner Pairing</h2>
              <p style={styles.cardSubtitle}>Link your Anchored Companion with your psychologist's practitioner dashboard</p>
              
              <div style={styles.pairingContainer}>
                <div style={styles.pairingCodeBox}>
                  <span style={styles.pairingCodeLabel}>Your Unique Pairing Code</span>
                  <div style={styles.pairingCodeVal}>ABA-829-XQ8</div>
                  <p style={styles.pairingCodeDesc}>Share this code with your psychologist to sync your Anchor Wheel, triggers, and daily entries in real-time.</p>
                </div>

                <div style={styles.syncStatusCard}>
                  <div style={styles.syncStatusHeader}>
                    <div style={styles.syncStatusIndicator} />
                    <span style={styles.syncStatusText}>Connected to Practitioner</span>
                  </div>
                  <p style={styles.syncStatusDetail}>Last synchronized: Just now</p>
                  <p style={styles.practitionerInfo}>Psychologist: <strong>Dr. Anthony Townsend</strong></p>
                  <button style={styles.revokeBtn}>Revoke Connection</button>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'admin' && <AdminConsole />}

      </div>

      {/* Daily Diary Slider Log Modal */}
      {showLogModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <DailyDiaryLog onSaveComplete={() => setShowLogModal(false)} />
            <button onClick={() => setShowLogModal(false)} style={styles.modalCloseBtn}>
              Close Log Panel
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '2rem 1.5rem 6.5rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  header: {
    textAlign: 'center',
  },
  title: {
    fontSize: '2.25rem',
    color: 'var(--color-charcoal)',
    letterSpacing: '-0.025em',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '0.25rem',
  },
  tabsNav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'var(--color-surface-white)',
    borderTop: '1px solid var(--color-neutral-border)',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: '0.625rem 0.25rem',
    zIndex: 1000,
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
  },
  tabBtn: {
    background: 'none',
    border: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.25rem',
    cursor: 'pointer',
    transition: 'var(--color-active-transition)',
    flex: 1,
  },
  tabLabel: {
    fontSize: '0.7rem',
    fontWeight: 600,
  },
  pairingContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginTop: '0.5rem',
  },
  pairingCodeBox: {
    backgroundColor: 'var(--color-bg-sand)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '16px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    alignItems: 'center',
    textAlign: 'center',
  },
  pairingCodeLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-charcoal-light)',
    letterSpacing: '0.05em',
  },
  pairingCodeVal: {
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--color-active-primary)',
    letterSpacing: '0.05em',
    fontFamily: 'monospace',
    padding: '0.5rem 1rem',
    backgroundColor: 'var(--color-surface-white)',
    border: '1px dashed var(--color-neutral-border)',
    borderRadius: '8px',
  },
  pairingCodeDesc: {
    fontSize: '0.8rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.4',
  },
  syncStatusCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '16px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  syncStatusHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  syncStatusIndicator: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: 'hsl(142, 60%, 45%)',
    boxShadow: '0 0 8px hsl(142, 60%, 45%)',
  },
  syncStatusText: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  syncStatusDetail: {
    fontSize: '0.8rem',
    color: 'var(--color-charcoal-light)',
  },
  practitionerInfo: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal)',
  },
  revokeBtn: {
    marginTop: 'auto',
    backgroundColor: 'transparent',
    border: '1px solid var(--aba-state-red)',
    color: 'var(--color-charcoal)',
    borderRadius: '8px',
    padding: '0.5rem',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--color-active-transition)',
  },
  viewsWrapper: {
    minHeight: '400px',
  },
  gridTwoColumns: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '2rem',
    alignItems: 'start',
  },
  gridSingleColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  card: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '24px',
    padding: '2rem',
    boxShadow: '0 4px 20px -2px rgba(39, 39, 42, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  cardTitle: {
    fontSize: '1.375rem',
    color: 'var(--color-charcoal)',
  },
  cardSubtitle: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '-0.5rem',
  },
  wheelWrapper: {
    display: 'flex',
    justifyContent: 'center',
    margin: '1rem 0',
  },
  logCtaBtn: {
    backgroundColor: 'var(--color-sage)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '0.875rem',
    fontSize: '0.9375rem',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center',
  },
  focusContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  focusTag: {
    fontSize: '0.6875rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-sage)',
    letterSpacing: '0.05em',
  },
  scoreRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9375rem',
  },
  scoreLabel: {
    color: 'var(--color-charcoal-light)',
  },
  scoreVal: {
    fontWeight: 700,
    color: 'var(--color-sage)',
  },
  focusSection: {
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  sectionHeading: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
  },
  stratTinyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  stratTinyItem: {
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '10px',
    padding: '0.625rem 0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8125rem',
  },
  stratTinyDesc: {
    color: 'var(--color-charcoal)',
  },
  stratTinyFreq: {
    color: 'var(--color-charcoal-light)',
    fontWeight: 600,
  },
  emptySelection: {
    textAlign: 'center',
    padding: '4rem 1.5rem',
  },
  emptyTitle: {
    fontSize: '1.125rem',
    color: 'var(--color-charcoal-light)',
    marginBottom: '0.5rem',
  },
  emptyText: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.4',
  },
  stateBox: {
    borderRadius: '16px',
    padding: '0.875rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
    border: '1px solid var(--color-neutral-border)',
    marginTop: '0.5rem',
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
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
  },
  select: {
    width: '100%',
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    fontSize: '0.875rem',
    outline: 'none',
    backgroundColor: 'var(--color-surface-white)',
  },
  inputText: {
    width: '100%',
    borderRadius: '12px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.75rem',
    fontSize: '0.875rem',
    outline: 'none',
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-sage)',
    cursor: 'pointer',
  },
  addBtn: {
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
  },
  blueprintsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  blueprintRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '16px',
    padding: '1rem',
    gap: '1rem',
  },
  blueprintAnchor: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
  },
  blueprintDesc: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal)',
    marginTop: '0.125rem',
  },
  archiveBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: 'transparent',
    border: '1px solid var(--color-sage)',
    color: 'var(--color-sage)',
    borderRadius: '8px',
    padding: '0.375rem 0.625rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  archiveSection: {
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1.25rem',
    marginTop: '0.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  archiveHeader: {
    fontSize: '0.8125rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
  },
  archivedList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  archiveRow: {
    fontSize: '0.8125rem',
    display: 'flex',
    gap: '0.5rem',
  },
  archiveAnchor: {
    color: 'var(--color-charcoal-light)',
  },
  archiveText: {
    color: 'var(--color-charcoal-light)',
    textDecoration: 'line-through',
  },
  triggerLogsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  triggerLogItem: {
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '16px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
  },
  triggerLogHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    fontWeight: 700,
  },
  triggerLogDate: {
    color: 'var(--color-charcoal-light)',
  },
  triggerReasonBadge: {
    borderRadius: '6px',
    padding: '0.125rem 0.375rem',
  },
  triggerLogBody: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal)',
    lineHeight: '1.4',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(39, 39, 42, 0.4)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'var(--color-surface-white)',
    borderRadius: '24px',
    padding: '2rem',
    width: '100%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  modalCloseBtn: {
    backgroundColor: 'var(--color-neutral-border)',
    color: 'var(--color-charcoal)',
    border: 'none',
    borderRadius: '12px',
    padding: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center',
  },
};
