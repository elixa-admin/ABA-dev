'use client';

import React, { useState } from 'react';
import { BookOpen, Compass, Award, CheckCircle2, ChevronRight, Play, Info, Sparkles, HelpCircle, X } from 'lucide-react';

interface PatientJourneyTourProps {
  currentSession: number;
  onNavigateTab: (tabId: 'wheel' | 'blueprint' | 'wizard' | 'worksheets' | 'settings' | 'admin') => void;
}

interface TourStep {
  title: string;
  description: string;
  targetTab: 'wheel' | 'blueprint' | 'wizard' | 'worksheets' | 'settings' | 'admin';
  elementHighlight?: string;
}

export default function PatientJourneyTour({ currentSession, onNavigateTab }: PatientJourneyTourProps) {
  const [showTourOverlay, setShowTourOverlay] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  // Session content configuration mapping Dr. Hanan Bushkin's curriculum
  const sessionConfig: Record<number, {
    focus: string;
    description: string;
    expectation: string;
    homework: string;
    checkpoints: string[];
    tutorial: TourStep[];
  }> = {
    1: {
      focus: 'The 5 Emotional States',
      description: 'Learn to categorize distress into distinct physiological and behavioral zones: White (Calm), Yellow (Mindful), Orange (Stressed), Red (Reactive), and Black (Shutdown).',
      expectation: 'Become aware of physiological escalation signs before reacting impulsively.',
      homework: 'Log your current emotional state daily on the Anchor Wheel and triage high-intensity triggers.',
      checkpoints: [
        'Open the Daily Diary Log',
        'Identify physical signs of Orange/Red zones',
        'Record at least one trigger when feeling stressed'
      ],
      tutorial: [
        { title: 'The Anchor Wheel', description: 'This is your calibration dashboard. Tap any segment to see details.', targetTab: 'wheel' },
        { title: 'Daily Diary Log', description: 'Open this button daily to score your 9 life anchors and select your active Emotional State.', targetTab: 'wheel' },
        { title: 'The Triage Wizard', description: 'When triggers occur, use the Triage tab to walk through the cognitive correction tree.', targetTab: 'wizard' }
      ]
    },
    2: {
      focus: 'Core Beliefs & Unhealthy Assumptions',
      description: 'Identify the underlying stories and safety rules you have built around Self, Others, World, and the Future.',
      expectation: 'Gain insight into the core rules that guide your avoidances and over-controls.',
      homework: 'Complete the Unhealthy Core Beliefs Identifier inside the Worksheets tab.',
      checkpoints: [
        'Specify your core view of Self',
        'Write down your view of Others',
        'Draft your personal Safety Rules (Do / Avoid)'
      ],
      tutorial: [
        { title: 'Session Worksheets', description: 'Move to the Worksheets tab to log your core beliefs, rules, and schemas.', targetTab: 'worksheets' }
      ]
    },
    3: {
      focus: 'Rules for Acceptance & Safety',
      description: 'Drill down further into your relational coping strategies—safety rules vs. genuine connections.',
      expectation: 'Differentiate between defensive rules (e.g. "always please others") and authentic strategies.',
      homework: 'Refine your safety and acceptance rules list on the Worksheets tab.',
      checkpoints: [
        'Identify one rule that prevents genuine relationships',
        'Discuss alternatives with your practitioner'
      ],
      tutorial: [
        { title: 'Relational Safety Rules', description: 'Refine the "Rules for Acceptance" within the Worksheets panel.', targetTab: 'worksheets' }
      ]
    },
    4: {
      focus: 'Behaviour is King',
      description: 'Commit to action over motivation. True behavioral change begins with discipline, preceding emotional relief.',
      expectation: 'Create corrective experiences by consciously executing actions despite anxiety or discomfort.',
      homework: 'Add a new active commitment/strategy directly to your Blueprint.',
      checkpoints: [
        'Navigate to the Blueprint tab',
        'Add a clear, action-oriented strategy',
        'Set target frequency (e.g., 3x a week)'
      ],
      tutorial: [
        { title: 'The Blueprint Tab', description: 'Here is where you commit to specific, measurable behavioral tasks.', targetTab: 'blueprint' },
        { title: 'Add a Strategy', description: 'Type your goal, choose the target life anchor, and select weekly frequency.', targetTab: 'blueprint' }
      ]
    },
    5: {
      focus: 'Coin Theory & Energy Boundaries',
      description: 'You have a fixed budget of 40 energy coins daily across Practical, Intellectual, Emotional, and Physical spheres.',
      expectation: 'Prevent overinvestment triggers that lead to resentment, exhaustion, and relational burnout.',
      homework: 'Use the Session 5 Coin energy worksheet to calibrate your energy boundaries.',
      checkpoints: [
        'Rate your coin allocation in the worksheets',
        'Keep overall spent coins below warning levels',
        'Create a boundary strategy if overinvested'
      ],
      tutorial: [
        { title: 'Coin Worksheet', description: 'Go to Worksheets and select Session 5 to adjust the 4 energy sliders.', targetTab: 'worksheets' }
      ]
    },
    6: {
      focus: 'Escher & The Fence',
      description: 'Address choice paralysis and insoluble emotional loops (Escher situations) by making definitive decisions.',
      expectation: 'Acknowledge that sitting on the fence consumes more cognitive energy than picking a side.',
      homework: 'Identify paralyzing loops and use the Triage Wizard to process decision paths.',
      checkpoints: [
        'List active decision conflicts',
        'Commit to taking a stand on one active loop'
      ],
      tutorial: [
        { title: 'Triage Wizard', description: 'Process triggers and choice paths with the interactive triage flow.', targetTab: 'wizard' }
      ]
    },
    7: {
      focus: 'Emotions & Changing Physiology',
      description: 'Understand how physiological reset exercises (like box breathing) can immediately de-escalate high-intensity states.',
      expectation: 'Recognize the connection between body tension and emotional escalation.',
      homework: 'Experiment with the Sensory Physiology Calm Reset breathing tool in the Worksheets tab.',
      checkpoints: [
        'Open Session 7 Worksheet',
        'Perform 1 minute of box breathing',
        'Notice reduction in physiological arousal'
      ],
      tutorial: [
        { title: 'Calm Reset', description: 'Navigate to Worksheets to access the physiological breathing reset tool.', targetTab: 'worksheets' }
      ]
    },
    8: {
      focus: 'Unconditional Attitude of Strength',
      description: 'Build structural resilience. Choose a proactive attitude of determination regardless of external obstacles.',
      expectation: 'Consciously transition from helplessness to proactive coping strategies.',
      homework: 'Focus on consistent daily loggings on the Anchor Wheel and review active goals.',
      checkpoints: [
        'Reflect on attitude challenges',
        'Log ratings daily',
        'Review active commitments'
      ],
      tutorial: [
        { title: 'State Maintenance', description: 'Consistency is key. Access the main Calibration Wheel.', targetTab: 'wheel' }
      ]
    },
    9: {
      focus: 'Reasonable vs. Unreasonable Triage (Part 1)',
      description: 'Calibrate your emotional reactions. Evaluate whether your thoughts and responses are reasonable within your context using the 6 Questions.',
      expectation: 'Learn to use the 6 Calibration Questions and consult the White State Mentor.',
      homework: 'Log high-intensity triggers in the Triage Wizard and consult the White State Mentor.',
      checkpoints: [
        'Perform trigger triage logs',
        'Differentiate reasonable outcomes'
      ],
      tutorial: [
        { title: 'Trigger Wizard', description: 'Log a trigger and complete the triage tree.', targetTab: 'wizard' }
      ]
    },
    10: {
      focus: 'Reasonable vs. Unreasonable Triage (Part 2)',
      description: 'Calibrate emotional reactions. Consolidate your core beliefs and challenge unreasonable coping mechanisms.',
      expectation: 'Expose defensive rules that lead to emotional over-reactivity.',
      homework: 'Log triggers and identify which avoidance rules were active.',
      checkpoints: [
        'Complete trigger triages',
        'Check rules for safety activation'
      ],
      tutorial: [
        { title: 'Trigger Wizard', description: 'Map active triggers to unhealthy safety rules.', targetTab: 'wizard' }
      ]
    },
    11: {
      focus: 'Reasonable vs. Unreasonable Triage (Part 3)',
      description: 'Consolidate emotional regulation. Use the Perfect Character framework to simulate balanced actions.',
      expectation: 'Formulate constructive behavioral responses in Red and Black states.',
      homework: 'Interact with the White State Mentor to formulate calm, calibrated responses.',
      checkpoints: [
        'Review logged triggers',
        'Formulate mentor-guided actions'
      ],
      tutorial: [
        { title: 'White State Mentor', description: 'Review mentor advice below the wheel on the Calibration tab.', targetTab: 'wheel' }
      ]
    },
    12: {
      focus: 'The Anchor System & Blueprints',
      description: 'Co-construct your intellectual and practical blueprints to balance the 9 core life facets.',
      expectation: 'Translate long-term visions into daily/weekly discipline checklists.',
      homework: 'Develop structured blueprint strategies and map them to weekly commitments.',
      checkpoints: [
        'Review Anchor Wheel ratings',
        'Create at least two active strategies in the Blueprint tab',
        'Sync goals with your practitioner'
      ],
      tutorial: [
        { title: 'The Anchor Wheel', description: 'Identify your lowest-rated anchors to target first.', targetTab: 'wheel' },
        { title: 'My Blueprint Goals', description: 'Add actionable weekly disciplines for your selected anchors.', targetTab: 'blueprint' }
      ]
    }
  };

  // Fallback for remaining session numbers
  const currentConfig = sessionConfig[currentSession] || {
    focus: `Session ${currentSession} Advanced Calibration`,
    description: 'Deepen consistency with the Anchored PWA. Focus on building habits, checking off active blueprints, and collaborating with your practitioner.',
    expectation: 'Reinforce the connection between daily calibrations and real-world wellness outcomes.',
    homework: 'Log your Anchor Wheel ratings daily and verify active strategies.',
    checkpoints: ['Keep up your streak!', 'Sync data with your practitioner'],
    tutorial: [
      { title: 'Daily Calibration', description: 'Log your stats and check off completed strategies.', targetTab: 'wheel' }
    ]
  };

  const handleStartTour = () => {
    setCurrentStepIdx(0);
    setShowTourOverlay(true);
    onNavigateTab(currentConfig.tutorial[0].targetTab);
  };

  const handleNextStep = () => {
    if (currentStepIdx < currentConfig.tutorial.length - 1) {
      const nextIdx = currentStepIdx + 1;
      setCurrentStepIdx(nextIdx);
      onNavigateTab(currentConfig.tutorial[nextIdx].targetTab);
    } else {
      setShowTourOverlay(false);
    }
  };

  return (
    <div id="journey-tour-card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.badge}>
          <Sparkles size={14} color="var(--color-sunrise-orange)" />
          <span style={styles.badgeText}>Active Guided Journey</span>
        </div>
        <button onClick={handleStartTour} style={styles.tourBtn}>
          <Play size={14} /> Start Tour
        </button>
      </div>

      <h2 style={styles.sessionTitle}>
        Session {currentSession}: {currentConfig.focus}
      </h2>
      
      <p style={styles.description}>{currentConfig.description}</p>

      <div style={styles.divider} />

      <div style={styles.flexGrid}>
        <div style={styles.infoCol}>
          <div style={styles.infoBox}>
            <Info size={16} color="var(--color-ocean-blue)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={styles.infoHeading}>Expectation from Psychologist</h4>
              <p style={styles.infoText}>{currentConfig.expectation}</p>
            </div>
          </div>

          <div style={styles.infoBox}>
            <Award size={16} color="var(--color-sunrise-orange)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={styles.infoHeading}>Active Homework Goal</h4>
              <p style={styles.infoText}>{currentConfig.homework}</p>
            </div>
          </div>
        </div>

        <div style={styles.checklistCol}>
          <h4 style={styles.checklistHeading}>Weekly Actions to Complete</h4>
          <div style={styles.checklist}>
            {currentConfig.checkpoints.map((pt, idx) => (
              <div key={idx} style={styles.checkItem}>
                <CheckCircle2 size={16} color="var(--color-soft-sage)" />
                <span style={styles.checkText}>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tour Step Overlay */}
      {showTourOverlay && (
        <div style={styles.overlay}>
          <div style={styles.overlayCard}>
            <div style={styles.overlayHeader}>
              <span style={styles.stepCounter}>
                Step {currentStepIdx + 1} of {currentConfig.tutorial.length}
              </span>
              <button onClick={() => setShowTourOverlay(false)} style={styles.closeBtn}>
                <X size={16} />
              </button>
            </div>

            <h3 style={styles.overlayTitle}>
              {currentConfig.tutorial[currentStepIdx].title}
            </h3>
            <p style={styles.overlayDesc}>
              {currentConfig.tutorial[currentStepIdx].description}
            </p>

            <div style={styles.overlayFooter}>
              <span style={styles.tabIndicator}>
                Tab: {currentConfig.tutorial[currentStepIdx].targetTab.toUpperCase()}
              </span>
              <button onClick={handleNextStep} style={styles.nextBtn}>
                {currentStepIdx === currentConfig.tutorial.length - 1 ? 'Finish Tour' : 'Next Step'} 
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '24px',
    padding: '1.5rem',
    boxShadow: '0 4px 20px -2px rgba(11, 34, 72, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    position: 'relative',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    backgroundColor: '#FFF2E6', // Light Sunrise Orange tint
    border: '1px solid var(--color-golden-sunrise)',
    borderRadius: '20px',
    padding: '0.25rem 0.75rem',
  },
  badgeText: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-sunrise-orange)',
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
  },
  tourBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    backgroundColor: 'var(--color-sunrise-orange)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '0.375rem 0.75rem',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  sessionTitle: {
    fontSize: '1.5rem',
    fontFamily: 'var(--font-heading)',
    color: 'var(--color-anchor-navy)',
    fontWeight: 600,
  },
  description: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.5',
    fontFamily: 'var(--font-sans)',
  },
  divider: {
    height: '1px',
    backgroundColor: 'var(--color-neutral-border)',
  },
  flexGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  infoBox: {
    display: 'flex',
    gap: '0.5rem',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '12px',
    padding: '0.75rem 1rem',
  },
  infoHeading: {
    fontSize: '0.8rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-anchor-navy)',
    fontFamily: 'var(--font-sans)',
    marginBottom: '0.125rem',
  },
  infoText: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.4',
    fontFamily: 'var(--font-sans)',
  },
  checklistCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  checklistHeading: {
    fontSize: '0.8rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-anchor-navy)',
    fontFamily: 'var(--font-sans)',
  },
  checklist: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  checkItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
  },
  checkText: {
    fontFamily: 'var(--font-sans)',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 34, 72, 0.4)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
    zIndex: 2000,
  },
  overlayCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '24px',
    padding: '1.5rem',
    maxWidth: '400px',
    width: '100%',
    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  overlayHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepCounter: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-sunrise-orange)',
    fontFamily: 'var(--font-sans)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--color-charcoal-light)',
  },
  overlayTitle: {
    fontSize: '1.25rem',
    fontFamily: 'var(--font-heading)',
    color: 'var(--color-anchor-navy)',
    fontWeight: 600,
  },
  overlayDesc: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.5',
    fontFamily: 'var(--font-sans)',
  },
  overlayFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '0.5rem',
  },
  tabIndicator: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-ocean-blue)',
    fontFamily: 'var(--font-sans)',
  },
  nextBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: 'var(--color-anchor-navy)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
  }
};
