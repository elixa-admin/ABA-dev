'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Settings, BarChart2, Shield, Info, Edit, Check } from 'lucide-react';

export default function AdminConsole() {
  const { strategies, dailyEntries } = useStore();

  // Admin Config States
  const [popiaConsent, setPopiaConsent] = useState(true);
  const [debugLogging, setDebugLogging] = useState(false);
  const [allowCustomMetrics, setAllowCustomMetrics] = useState(true);
  
  // Tips Editor States
  const [activeTipIndex, setActiveTipIndex] = useState(0);
  const [tips, setTips] = useState([
    "Remember: Behaviour is King. If you are stuck in an Orange or Red emotional loop, focus on completing just one active blueprint strategy.",
    "The Escher Principle reminds us not to invest emotional coins in problems we cannot control or that have no objective answers.",
    "Use the Hold Protocol during a Black state: act as if you had the correct, calm interpretation rather than reacting impulsively."
  ]);
  const [editingTip, setEditingTip] = useState(tips[0]);
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveTip = () => {
    const updatedTips = [...tips];
    updatedTips[activeTipIndex] = editingTip;
    setTips(updatedTips);
    setIsEditing(false);
    alert('Global tip template updated.');
  };

  // Mock Global Telemetry (Calculated dynamically where possible)
  const totalStrategiesLogged = strategies.length;
  const totalDiaryLogs = dailyEntries.length;
  
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Developer & Platform Admin Console</h2>
      <p style={styles.subtitle}>Configure system parameters, templates, and telemetry dashboards</p>

      <div style={styles.grid}>
        {/* Card 1: Platform Configurations */}
        <section style={styles.sheetCard}>
          <h3 style={styles.sectionTitle}><Settings size={18} /> Platform Configurations</h3>
          
          <div style={styles.configList}>
            {/* POPIA */}
            <div style={styles.configItem}>
              <div style={styles.configInfo}>
                <span style={styles.configName}>Anonymized POPIA Research Logs</span>
                <p style={styles.configDesc}>Export scrubbed behavioral telemetry for group research studies</p>
              </div>
              <input 
                type="checkbox" 
                checked={popiaConsent}
                onChange={() => setPopiaConsent(!popiaConsent)}
                style={styles.checkbox}
              />
            </div>

            {/* Custom Metrics */}
            <div style={styles.configItem}>
              <div style={styles.configInfo}>
                <span style={styles.configName}>Enable Custom Metrics Sheets</span>
                <p style={styles.configDesc}>Allow premium tier patients to log custom numeric tracking questions</p>
              </div>
              <input 
                type="checkbox" 
                checked={allowCustomMetrics}
                onChange={() => setAllowCustomMetrics(!allowCustomMetrics)}
                style={styles.checkbox}
              />
            </div>

            {/* Debug Mode */}
            <div style={styles.configItem}>
              <div style={styles.configInfo}>
                <span style={styles.configName}>Verbose System Telemetry Logging</span>
                <p style={styles.configDesc}>Log local state mutations to developer console for testing</p>
              </div>
              <input 
                type="checkbox" 
                checked={debugLogging}
                onChange={() => setDebugLogging(!debugLogging)}
                style={styles.checkbox}
              />
            </div>
          </div>
        </section>

        {/* Card 2: Global Telemetry */}
        <section style={styles.sheetCard}>
          <h3 style={styles.sectionTitle}><BarChart2 size={18} /> Telemetry & Analytics</h3>
          <p style={styles.sheetDesc}>Real-time system usage across active practitioners and client rosters</p>

          <div style={styles.telemetryGrid}>
            <div style={styles.metricBox}>
              <span style={styles.metricVal}>69</span>
              <span style={styles.metricLabel}>Registered Practitioners</span>
            </div>
            <div style={styles.metricBox}>
              <span style={styles.metricVal}>{totalStrategiesLogged + 242}</span>
              <span style={styles.metricLabel}>Blueprint Strategies Created</span>
            </div>
            <div style={styles.metricBox}>
              <span style={styles.metricVal}>{totalDiaryLogs + 1043}</span>
              <span style={styles.metricLabel}>Daily Diary Entries Logged</span>
            </div>
            <div style={styles.metricBox}>
              <span style={styles.metricVal}>92%</span>
              <span style={styles.metricLabel}>Avg Strategy Adherence Rate</span>
            </div>
          </div>
        </section>

        {/* Card 3: Content Template Manager */}
        <section style={{ ...styles.sheetCard, gridColumn: 'span 2' }}>
          <h3 style={styles.sectionTitle}><Edit size={18} /> In-App Hints & Tips Template Manager</h3>
          <p style={styles.sheetDesc}>Manage content templates displayed inside patient workspaces</p>

          <div style={styles.tipEditorWrapper}>
            <div style={styles.tipsList}>
              {tips.map((tip, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveTipIndex(idx);
                    setEditingTip(tip);
                    setIsEditing(false);
                  }}
                  style={{
                    ...styles.tipRowBtn,
                    backgroundColor: activeTipIndex === idx ? 'var(--color-sage-light)' : 'transparent',
                    borderColor: activeTipIndex === idx ? 'var(--color-sage)' : 'var(--color-neutral-border)',
                  }}
                >
                  Tip #{idx + 1} Template
                </button>
              ))}
            </div>

            <div style={styles.editorArea}>
              {isEditing ? (
                <div style={styles.editorForm}>
                  <textarea
                    value={editingTip}
                    onChange={(e) => setEditingTip(e.target.value)}
                    style={styles.textarea}
                  />
                  <button onClick={handleSaveTip} style={styles.saveBtn}>
                    <Check size={16} /> Save Changes
                  </button>
                </div>
              ) : (
                <div style={styles.viewArea}>
                  <p style={styles.tipPreviewText}>"{tips[activeTipIndex]}"</p>
                  <button onClick={() => setIsEditing(true)} style={styles.editBtn}>
                    Edit Content
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <div style={styles.infoRow}>
        <Shield size={16} />
        <span>Platform configured to operate in POPIA dev environment. All data transactions are encrypted locally.</span>
      </div>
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
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
  },
  sheetCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  sectionTitle: {
    fontSize: '1.125rem',
    color: 'var(--color-charcoal)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  sheetDesc: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.4',
    marginTop: '-0.5rem',
  },
  configList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  configItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
  },
  configInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.125rem',
    flex: 1,
  },
  configName: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--color-charcoal)',
  },
  configDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    accentColor: 'var(--color-sage)',
  },
  telemetryGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
    flex: 1,
  },
  metricBox: {
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '12px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    gap: '0.25rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.01)',
  },
  metricVal: {
    fontSize: '1.75rem',
    fontWeight: 700,
    color: 'var(--color-sage)',
  },
  metricLabel: {
    fontSize: '0.6875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tipEditorWrapper: {
    display: 'grid',
    gridTemplateColumns: '180px 1fr',
    gap: '1.25rem',
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1rem',
  },
  tipsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  tipRowBtn: {
    border: '1px solid',
    borderRadius: '10px',
    padding: '0.625rem 0.75rem',
    fontSize: '0.8125rem',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s ease',
  },
  editorArea: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '12px',
    padding: '1.25rem',
    minHeight: '120px',
  },
  viewArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  tipPreviewText: {
    fontSize: '0.875rem',
    lineHeight: '1.5',
    fontStyle: 'italic',
    color: 'var(--color-charcoal)',
  },
  editBtn: {
    alignSelf: 'flex-start',
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  editorForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  textarea: {
    width: '100%',
    minHeight: '60px',
    borderRadius: '8px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.5rem',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    outline: 'none',
    resize: 'none',
  },
  saveBtn: {
    alignSelf: 'flex-end',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: 'var(--color-sage)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1rem',
  },
};
