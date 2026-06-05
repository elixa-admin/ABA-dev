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
    setSession,
    scores, 
    updateScore,
    emotionalState, 
    strategies, 
    addStrategy, 
    archiveStrategy,
    triggerLogs,
    dailyEntries
  } = useStore();

  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);

  // Weekly Checklist states
  const [completions, setCompletions] = useState<Record<string, number>>({});
  const [showCelebration, setShowCelebration] = useState(false);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('aba-weekly-completions');
      if (saved) {
        setCompletions(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Failed to load completions:", e);
    }
  }, []);

  const handleIncrementCompletion = (stratId: string, maxFreq: number) => {
    const currentCount = completions[stratId] || 0;
    if (currentCount >= maxFreq) return;

    const updated = {
      ...completions,
      [stratId]: currentCount + 1
    };
    setCompletions(updated);
    localStorage.setItem('aba-weekly-completions', JSON.stringify(updated));

    // Check if ALL active strategies have met their target frequency
    const activeStrats = strategies.filter(s => s.status === 'active');
    const allMet = activeStrats.length > 0 && activeStrats.every(s => {
      const target = s.targetFrequency;
      const count = updated[s.id] || 0;
      return count >= target;
    });

    if (allMet) {
      setShowCelebration(true);
    }
  };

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

  const calculateStreak = () => {
    if (!dailyEntries || dailyEntries.length === 0) return 0;
    
    // Sort unique dates descending
    const sortedDates = dailyEntries
      .map(e => e.date)
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      
    if (sortedDates.length === 0) return 0;

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const latestDate = sortedDates[0];
    if (latestDate !== todayStr && latestDate !== yesterdayStr) {
      return 0;
    }

    let streak = 0;
    let expectedDate = new Date(latestDate);

    for (const dateStr of sortedDates) {
      const entryDate = new Date(dateStr);
      const diffTime = Math.abs(expectedDate.getTime() - entryDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 1) {
        streak++;
        expectedDate = entryDate;
      } else {
        break;
      }
    }
    return streak;
  };

  const getAnchorDescription = (id: string) => {
    const descs: Record<string, string> = {
      workCareer: 'Fulfillment, role boundaries, and separating professional achievements from self-worth.',
      financialSecurity: 'Freedom from acute budget anxiety and practicing reasonable, objective planning.',
      family: 'Boundary health, support indicators, and emotional safety within familial circles.',
      friends: 'Social safety networks, peer connections, and consistent shared relational experiences.',
      romanticCompanionship: 'Intimacy, healthy boundary splits (51/49), and mutual emotional reciprocity.',
      diet: 'Physiological baseline tracking clean fuel, consistent hydration, and stress-eating triggers.',
      exercise: 'Movement hygiene, biological stress-hormone mitigation, and physical energy levels.',
      sleep: 'Cellular sleep hygiene, circadian patterns, and emotional resilience reserves.',
      medicalHealth: 'Preventive symptom checkups, physical body regulation, and chronic symptom care.',
    };
    return descs[id] || '';
  };

  const renderBlindSpotInsights = () => {
    if (!dailyEntries || dailyEntries.length < 3) {
      return (
        <div style={{ ...styles.guidanceBox, borderLeft: '4px solid var(--color-charcoal-light)', backgroundColor: 'var(--color-bg-sand)', margin: '1rem 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-charcoal)' }}>
              🔍 Automatic Correlation Engine
            </span>
          </div>
          <p style={{ ...styles.guidanceText, fontSize: '0.78rem', margin: 0 }}>
            Analyzing trends... Please log at least 3 daily entries to compute blind spot alerts and behavior-emotional correlation insights.
          </p>
        </div>
      );
    }

    // Correlation calculations
    // Filter orange, red, black entries
    const distressEntries = dailyEntries.filter(e => ['orange', 'red', 'black'].includes(e.emotionalState));
    
    // Average scores for each anchor during distress entries
    const sums: Record<string, number> = {};
    const counts: Record<string, number> = {};
    distressEntries.forEach(entry => {
      Object.entries(entry.anchorRatings).forEach(([anchor, val]) => {
        sums[anchor] = (sums[anchor] || 0) + val;
        counts[anchor] = (counts[anchor] || 0) + 1;
      });
    });

    const averageDistressScores: Record<string, number> = {};
    Object.keys(sums).forEach(anchor => {
      averageDistressScores[anchor] = sums[anchor] / counts[anchor];
    });

    const alerts: React.ReactNode[] = [];

    // Check 1: Work / Career overinvestment vs Sleep or Family
    const workAvg = averageDistressScores['workCareer'];
    const sleepAvg = averageDistressScores['sleep'];
    const familyAvg = averageDistressScores['family'];

    if (workAvg !== undefined && workAvg >= 6) {
      if ((sleepAvg !== undefined && sleepAvg <= 4.5) || (familyAvg !== undefined && familyAvg <= 4.5)) {
        alerts.push(
          <div key="work-recovery" style={styles.blindSpotAlertCard}>
            <div style={styles.blindSpotHeader}>
              <span style={styles.blindSpotWarningLabel}>⚠️ High Work vs. Low Recovery Link</span>
            </div>
            <p style={styles.blindSpotText}>
              <strong>Clinical Correlation:</strong> Your logs show that high-intensity emotional states (Orange/Red) are strongly correlated with periods of high Career ratings (avg {workAvg.toFixed(1)}) alongside low Sleep (avg {sleepAvg?.toFixed(1) || 'N/A'}) or Family ratings (avg {familyAvg?.toFixed(1) || 'N/A'}).
            </p>
            <p style={styles.blindSpotRecommendation}>
              <strong>Recommendation:</strong> Consider shifting 1 "energy coin" from Career to Sleep hygiene or Interpersonal relationships today to reset physiological buffer.
            </p>
          </div>
        );
      }
    }

    // Check 2: Interpersonal Anchor Dip
    const friendsAvg = averageDistressScores['friends'];
    if ((friendsAvg !== undefined && friendsAvg <= 4.5) || (familyAvg !== undefined && familyAvg <= 4.5)) {
      alerts.push(
        <div key="interpersonal-dip" style={styles.blindSpotAlertCard}>
          <div style={styles.blindSpotHeader}>
            <span style={styles.blindSpotWarningLabel}>⚠️ Social Safety Anchor Dip</span>
          </div>
          <p style={styles.blindSpotText}>
            <strong>Clinical Correlation:</strong> A drop in your Interpersonal safety nets (Friends avg {friendsAvg?.toFixed(1) || 'N/A'}, Family avg {familyAvg?.toFixed(1) || 'N/A'}) is highly correlated with shifts into yellow or orange emotional states.
          </p>
          <p style={styles.blindSpotRecommendation}>
            <strong>Recommendation:</strong> Schedule a brief, non-demanding 15-minute sync with a mentor or peer to reactivate social safety boundaries.
          </p>
        </div>
      );
    }

    // Check 3: Physiological Vulnerability
    const dietAvg = averageDistressScores['diet'];
    const exerciseAvg = averageDistressScores['exercise'];
    if ((dietAvg !== undefined && dietAvg <= 4.5) || (exerciseAvg !== undefined && exerciseAvg <= 4.5)) {
      alerts.push(
        <div key="physiology-vulnerability" style={styles.blindSpotAlertCard}>
          <div style={styles.blindSpotHeader}>
            <span style={styles.blindSpotWarningLabel}>⚠️ Physiological Vulnerability Alert</span>
          </div>
          <p style={styles.blindSpotText}>
            <strong>Clinical Correlation:</strong> Diet (avg {dietAvg?.toFixed(1) || 'N/A'}) or Exercise (avg {exerciseAvg?.toFixed(1) || 'N/A'}) baselines fell below 4.5 when your emotional state deteriorated.
          </p>
          <p style={styles.blindSpotRecommendation}>
            <strong>Recommendation:</strong> Do not make complex decisions in this state. Prioritize physiological fuel (hydration, light walking) immediately.
          </p>
        </div>
      );
    }

    if (alerts.length === 0) {
      return (
        <div style={{ ...styles.guidanceBox, borderLeft: '4px solid var(--color-sage)', backgroundColor: '#F4F8F4', margin: '1rem 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-sage)' }}>
              🟢 Calibration Engine: Stable
            </span>
          </div>
          <p style={{ ...styles.guidanceText, fontSize: '0.78rem', margin: 0 }}>
            Your emotional states and anchor metrics are in equilibrium. Keep logging to track long-term blind spots.
          </p>
        </div>
      );
    }

    return (
      <div style={styles.blindSpotContainer}>
        <h3 style={styles.blindSpotContainerTitle}>🔍 Automatic Blind Spot & Correlation Alerts</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {alerts}
        </div>
      </div>
    );
  };

  const isNewUser = strategies.length === 0 && triggerLogs.length === 0;

  const renderStateAwareGuidance = () => {
    switch (emotionalState) {
      case 'white':
        return (
          <div style={{ ...styles.guidanceBox, borderLeft: '4px solid var(--color-soft-sage)', backgroundColor: '#F4F8F4', margin: '0 0 1.5rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ ...styles.guidanceBadge, backgroundColor: 'var(--color-soft-sage)' }}>White State: Calm & Grounded</span>
            </div>
            <p style={styles.guidanceText}>
              Your life anchors are balanced. This is the perfect window to stretch yourself, challenge core beliefs, and complete your session worksheets.
            </p>
            <div style={styles.guidanceCtaRow}>
              <button onClick={() => setActiveTab('worksheets')} style={styles.guidanceCtaBtn}>Review Worksheets</button>
            </div>
          </div>
        );
      case 'yellow':
        return (
          <div style={{ ...styles.guidanceBox, borderLeft: '4px solid var(--color-golden-sunrise)', backgroundColor: '#FFF9E6', margin: '0 0 1.5rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ ...styles.guidanceBadge, backgroundColor: 'var(--color-golden-sunrise)', color: 'var(--color-charcoal)' }}>Yellow State: Mindful Tracking</span>
            </div>
            <p style={styles.guidanceText}>
              Your mind is alert and reflective. Keep logging daily anchor scores. Use this balanced context to draft new strategies on your Blueprint.
            </p>
            <div style={styles.guidanceCtaRow}>
              <button onClick={() => setActiveTab('blueprint')} style={styles.guidanceCtaBtn}>Open Blueprint Editor</button>
            </div>
          </div>
        );
      case 'orange':
        return (
          <div style={{ ...styles.guidanceBox, borderLeft: '4px solid var(--color-sunrise-orange)', backgroundColor: '#FFF2E6', margin: '0 0 1.5rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ ...styles.guidanceBadge, backgroundColor: 'var(--color-sunrise-orange)' }}>Orange State: High Investment Alert</span>
            </div>
            <p style={styles.guidanceText}>
              You are expending energy rapidly, leading to frustration. Limit your active decisions. Are you caught on the fence or in an Escher loop?
            </p>
            <div style={styles.guidanceCtaRow}>
              <button onClick={() => { setSession(6); setActiveTab('worksheets'); }} style={styles.guidanceCtaBtn}>Solve Choice Loops</button>
              <button onClick={() => { setSession(5); setActiveTab('worksheets'); }} style={{ ...styles.guidanceCtaBtn, backgroundColor: 'transparent', border: '1px solid var(--color-sunrise-orange)', color: 'var(--color-sunrise-orange)' }}>Check Energy Coin Budget</button>
            </div>
          </div>
        );
      case 'red':
        return (
          <div style={{ ...styles.guidanceBox, borderLeft: '4px solid #EF4444', backgroundColor: '#FDF1F1', margin: '0 0 1.5rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ ...styles.guidanceBadge, backgroundColor: '#EF4444' }}>Red State: Reactive Zone</span>
            </div>
            <p style={styles.guidanceText}>
              Your body is in a high physiological fight-or-flight response. Do NOT make relational or life decisions. Pause all active inputs and use the physiological reset breather.
            </p>
            <div style={styles.guidanceCtaRow}>
              <button onClick={() => { setSession(7); setActiveTab('worksheets'); }} style={{ ...styles.guidanceCtaBtn, backgroundColor: '#EF4444' }}>Start Calm Breathing Reset</button>
            </div>
          </div>
        );
      case 'black':
        return (
          <div style={{ ...styles.guidanceBox, borderLeft: '4px solid var(--color-anchor-navy)', backgroundColor: 'var(--color-anchor-navy)', color: '#ffffff', margin: '0 0 1.5rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ ...styles.guidanceBadge, backgroundColor: '#ffffff', color: 'var(--color-anchor-navy)' }}>Black State: Crisis Shutdown</span>
            </div>
            <p style={{ ...styles.guidanceText, color: '#ffffff', opacity: 0.9 }}>
              Severe distress. Halt all active outputs immediately. Place your feet flat on the floor, focus on physical objects around you, and call your practitioner support contact.
            </p>
            <div style={styles.guidanceCtaRow}>
              <button onClick={() => setActiveTab('settings')} style={{ ...styles.guidanceCtaBtn, backgroundColor: '#ffffff', color: 'var(--color-anchor-navy)' }}>Connect Practitioner</button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main style={styles.main}>
      {/* Platform Header */}
      <header style={styles.header}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
          <h1 style={styles.title}>Anchored</h1>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-sunrise-orange)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '-0.25rem' }}>
            Stay Grounded. Keep Growing.
          </span>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.625rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8125rem', color: 'var(--color-charcoal-light)', fontWeight: 600 }}>ABA Companion • </span>
          <select 
            value={currentSession} 
            onChange={(e) => setSession(parseInt(e.target.value))}
            style={{
              borderRadius: '8px',
              border: '1px solid var(--color-neutral-border)',
              padding: '0.25rem 0.5rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              backgroundColor: 'var(--color-surface-white)',
              color: 'var(--color-charcoal)',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num => (
              <option key={num} value={num}>Session {num} Curriculum</option>
            ))}
          </select>
          {calculateStreak() > 0 && (
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: 'var(--color-sage-light)',
              color: 'var(--color-soft-sage)',
              padding: '0.25rem 0.5rem',
              borderRadius: '12px',
              border: '1px solid var(--color-soft-sage)'
            }}>
              🔥 {calculateStreak()} Day Calibration Streak
            </span>
          )}
        </div>
      </header>

      {/* Session Guided Journey Tour */}
      <PatientJourneyTour 
        currentSession={currentSession} 
        onNavigateTab={(tabId) => setActiveTab(tabId)} 
      />

      {/* New User Onboarding Banner */}
      {isNewUser && (
        <div style={{
          background: 'linear-gradient(135deg, var(--color-anchor-navy) 0%, var(--color-deep-teal) 100%)',
          color: '#ffffff',
          borderRadius: '24px',
          padding: '1.75rem',
          margin: '0 0 1.5rem 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          boxShadow: '0 10px 25px -5px rgba(11, 34, 72, 0.15)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-golden-sunrise)' }}>New Patient Onboarding</span>
            <h2 style={{ fontSize: '1.5rem', marginTop: '0.25rem', color: '#ffffff', fontFamily: 'var(--font-heading)' }}>Begin Your 4-Week Journey</h2>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.5', opacity: 0.9, marginTop: '0.5rem' }}>
              Welcome to Anchored. Your life calibration starts with scoring the 9 facets of the Anchor Wheel and committing to simple daily/weekly habits. Click below to take a quick visual tour of the companion.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button 
              onClick={() => {
                const tourEl = document.getElementById('journey-tour-card');
                if (tourEl) tourEl.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                backgroundColor: 'var(--color-sunrise-orange)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '0.5rem 1rem',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Start Guided Tour
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Contextual User Journey Hints */}
      {renderStateAwareGuidance()}

      {/* Mobile-first bottom navigation bar */}
      <nav style={styles.tabsNav}>
        <button 
          onClick={() => setActiveTab('wheel')}
          className={activeTab === 'wheel' ? 'uix-pulse' : ''}
          style={{ 
            ...styles.tabBtn, 
            color: activeTab === 'wheel' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)',
            borderTop: activeTab === 'wheel' ? '3px solid var(--color-active-primary)' : '3px solid transparent',
            paddingTop: activeTab === 'wheel' ? '0.425rem' : '0.625rem',
            backgroundColor: activeTab === 'wheel' ? 'rgba(255, 138, 42, 0.04)' : 'transparent',
          }}
        >
          <Compass size={20} />
          <span style={styles.tabLabel}>Wheel</span>
        </button>
        <button 
          onClick={() => setActiveTab('blueprint')}
          className={activeTab === 'blueprint' ? 'uix-pulse' : ''}
          style={{ 
            ...styles.tabBtn, 
            color: activeTab === 'blueprint' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)',
            borderTop: activeTab === 'blueprint' ? '3px solid var(--color-active-primary)' : '3px solid transparent',
            paddingTop: activeTab === 'blueprint' ? '0.425rem' : '0.625rem',
            backgroundColor: activeTab === 'blueprint' ? 'rgba(255, 138, 42, 0.04)' : 'transparent',
          }}
        >
          <BookOpen size={20} />
          <span style={styles.tabLabel}>Blueprint</span>
        </button>
        <button 
          onClick={() => setActiveTab('wizard')}
          className={activeTab === 'wizard' ? 'uix-pulse' : ''}
          style={{ 
            ...styles.tabBtn, 
            color: activeTab === 'wizard' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)',
            borderTop: activeTab === 'wizard' ? '3px solid var(--color-active-primary)' : '3px solid transparent',
            paddingTop: activeTab === 'wizard' ? '0.425rem' : '0.625rem',
            backgroundColor: activeTab === 'wizard' ? 'rgba(255, 138, 42, 0.04)' : 'transparent',
          }}
        >
          <Zap size={20} />
          <span style={styles.tabLabel}>Triage</span>
        </button>
        <button 
          onClick={() => setActiveTab('worksheets')}
          className={activeTab === 'worksheets' ? 'uix-pulse' : ''}
          style={{ 
            ...styles.tabBtn, 
            color: activeTab === 'worksheets' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)',
            borderTop: activeTab === 'worksheets' ? '3px solid var(--color-active-primary)' : '3px solid transparent',
            paddingTop: activeTab === 'worksheets' ? '0.425rem' : '0.625rem',
            backgroundColor: activeTab === 'worksheets' ? 'rgba(255, 138, 42, 0.04)' : 'transparent',
          }}
        >
          <ClipboardList size={20} />
          <span style={styles.tabLabel}>Worksheets</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={activeTab === 'settings' ? 'uix-pulse' : ''}
          style={{ 
            ...styles.tabBtn, 
            color: activeTab === 'settings' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)',
            borderTop: activeTab === 'settings' ? '3px solid var(--color-active-primary)' : '3px solid transparent',
            paddingTop: activeTab === 'settings' ? '0.425rem' : '0.625rem',
            backgroundColor: activeTab === 'settings' ? 'rgba(255, 138, 42, 0.04)' : 'transparent',
          }}
        >
          <Settings size={20} />
          <span style={styles.tabLabel}>Pairing</span>
        </button>
        <button 
          onClick={() => setActiveTab('admin')}
          className={activeTab === 'admin' ? 'uix-pulse' : ''}
          style={{ 
            ...styles.tabBtn, 
            color: activeTab === 'admin' ? 'var(--color-active-primary)' : 'var(--color-charcoal-light)',
            borderTop: activeTab === 'admin' ? '3px solid var(--color-active-primary)' : '3px solid transparent',
            paddingTop: activeTab === 'admin' ? '0.425rem' : '0.625rem',
            backgroundColor: activeTab === 'admin' ? 'rgba(255, 138, 42, 0.04)' : 'transparent',
          }}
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
                  <p style={{ fontSize: '0.8125rem', color: 'var(--color-charcoal-light)', lineHeight: '1.4' }}>
                    {getAnchorDescription(selectedAnchor)}
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', borderBottom: '1px solid var(--color-neutral-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                    <span style={{ ...styles.sectionHeading, marginBottom: '0.25rem' }}>Calibrate Baseline</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={scores[selectedAnchor] || 0}
                        onChange={(e) => updateScore(selectedAnchor, parseInt(e.target.value))}
                        style={styles.slider}
                      />
                      <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--color-sunrise-orange)', minWidth: '1.5rem', textAlign: 'center' }}>
                        {scores[selectedAnchor] || 0}
                      </span>
                    </div>
                  </div>

                  <div style={styles.focusSection}>
                    <h3 style={styles.sectionHeading}>Active Blueprint Strategies</h3>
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

              {/* Blind Spot Insights */}
              {renderBlindSpotInsights()}

              {/* White State Mentor & Chat */}
              <WhiteStateMentor />
            </section>
          </div>
        )}

        {/* Tab 2: Blueprint Goals Editor */}
        {activeTab === 'blueprint' && (
          <div style={styles.gridSingleColumn}>
            {/* Celebration Banner */}
            {showCelebration && (
              <div style={styles.celebrationBanner}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-sage)' }}>🎉 Weekly Goals Calibrated!</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--color-charcoal)', lineHeight: '1.4' }}>
                    Congratulations! You have completed all target frequencies for your active life anchor strategies this week. Keep up the calibration!
                  </p>
                </div>
                <button onClick={() => setShowCelebration(false)} style={styles.celebrationCloseBtn}>Dismiss</button>
              </div>
            )}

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

            {/* Weekly Strategy Checklist Review */}
            <section style={styles.card}>
              <h2 style={styles.cardTitle}>Weekly Strategy Checkout</h2>
              <p style={styles.cardSubtitle}>Mark off completions as you practice your commitments daily</p>
              
              <div style={styles.checklistGrid}>
                {activeStrategies.length > 0 ? (
                  activeStrategies.map((strat) => {
                    const count = completions[strat.id] || 0;
                    const target = strat.targetFrequency;
                    const isCompleted = count >= target;
                    return (
                      <div key={strat.id} style={{ ...styles.checklistItem, borderColor: isCompleted ? 'var(--color-sage)' : 'var(--color-neutral-border)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <span style={styles.blueprintAnchor}>[{getAnchorFriendlyName(strat.anchorId)}]</span>
                          <span style={styles.blueprintDesc}>{strat.description}</span>
                          <span style={styles.checklistProgress}>Progress: {count} of {target} this week</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            {Array.from({ length: target }).map((_, idx) => (
                              <div 
                                key={idx} 
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  borderRadius: '50%',
                                  border: '1.5px solid',
                                  borderColor: idx < count ? 'var(--color-sage)' : 'var(--color-neutral-border)',
                                  backgroundColor: idx < count ? 'var(--color-sage-light)' : 'transparent',
                                  transition: 'all 0.2s ease'
                                }}
                              />
                            ))}
                          </div>
                          
                          <button
                            onClick={() => handleIncrementCompletion(strat.id, target)}
                            disabled={isCompleted}
                            style={{
                              ...styles.incrementBtn,
                              backgroundColor: isCompleted ? 'var(--color-sage-light)' : 'var(--color-charcoal)',
                              color: isCompleted ? 'var(--color-sage)' : '#ffffff',
                            }}
                          >
                            {isCompleted ? 'Completed' : '+1 Practice'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p style={styles.emptyText}>Add active commitment strategies above to populate your weekly checklist.</p>
                )}
              </div>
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
  guidanceBox: {
    borderRadius: '16px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    boxShadow: '0 4px 15px -3px rgba(11, 34, 72, 0.04)',
  },
  guidanceBadge: {
    color: '#ffffff',
    padding: '0.25rem 0.625rem',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    borderRadius: '20px',
    letterSpacing: '0.025em',
  },
  guidanceText: {
    fontSize: '0.875rem',
    lineHeight: '1.5',
    color: 'var(--color-charcoal)',
  },
  guidanceCtaRow: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  guidanceCtaBtn: {
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.425rem 0.875rem',
    fontSize: '0.8125rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  blindSpotContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginTop: '1rem',
    marginBottom: '1rem',
  },
  blindSpotContainerTitle: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
    textTransform: 'uppercase',
  },
  blindSpotAlertCard: {
    backgroundColor: '#FFF2E6',
    border: '1px solid var(--color-sunrise-orange)',
    borderRadius: '16px',
    padding: '1rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    boxShadow: '0 2px 8px rgba(255, 138, 42, 0.05)',
  },
  blindSpotHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  blindSpotWarningLabel: {
    fontSize: '0.8125rem',
    fontWeight: 700,
    color: 'var(--color-sunrise-orange)',
    textTransform: 'uppercase',
  },
  blindSpotText: {
    fontSize: '0.8125rem',
    lineHeight: '1.45',
    color: 'var(--color-charcoal)',
  },
  blindSpotRecommendation: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
    fontStyle: 'italic',
    borderTop: '1px dashed rgba(255, 138, 42, 0.25)',
    paddingTop: '0.5rem',
    marginTop: '0.25rem',
  },
  celebrationBanner: {
    background: 'linear-gradient(135deg, var(--color-sage-light) 0%, #E0F2FE 100%)',
    border: '1.5px solid var(--color-sage)',
    color: 'var(--color-charcoal)',
    borderRadius: '20px',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
  },
  celebrationCloseBtn: {
    backgroundColor: 'var(--color-sage)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.4rem 0.8rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  checklistGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  checklistItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'var(--color-bg-sand)',
    border: '1px solid',
    borderRadius: '16px',
    padding: '1rem',
    gap: '1rem',
    transition: 'border-color 0.3s ease',
  },
  checklistProgress: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--color-charcoal-light)',
    marginTop: '0.25rem',
  },
  incrementBtn: {
    border: 'none',
    borderRadius: '8px',
    padding: '0.375rem 0.75rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
};
