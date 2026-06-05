'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Settings,
  Activity,
  Database,
  Shield,
  FileText,
  ToggleLeft,
  ToggleRight,
  ArrowLeft,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';

type AdminTab = 'overview' | 'config' | 'activity';

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

interface ActivityLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  detail: string;
  severity: 'info' | 'warning' | 'success';
}

const mockFlags: FeatureFlag[] = [
  { id: 'f1', name: 'Daily Diary Logging', description: 'Allow patients to submit daily diary entries via the Barbara system.', enabled: true },
  { id: 'f2', name: 'Trigger Triage Wizard', description: 'Enable the guided cognitive decision wizard for trigger analysis.', enabled: true },
  { id: 'f3', name: 'Coin Allocation Worksheets', description: 'Session 5 energy coin slider matrix and overinvestment warnings.', enabled: true },
  { id: 'f4', name: 'Practitioner Pairing', description: 'Allow patients to generate and share pairing codes with psychologists.', enabled: true },
  { id: 'f5', name: 'Weekly Sub-Anchor Logs', description: 'Enable Sunday-only sub-anchor (6 items) logging prompts.', enabled: false },
  { id: 'f6', name: 'PDF Export (Premium)', description: 'Allow premium patients to export session summaries as PDF.', enabled: false },
];

const mockActivity: ActivityLog[] = [
  { id: 'a1', timestamp: '2026-06-04 17:42:12', action: 'User Registration', actor: 'system', detail: 'New patient account created (sarah.j@mail.com)', severity: 'success' },
  { id: 'a2', timestamp: '2026-06-04 17:38:05', action: 'Pairing Linked', actor: 'Dr. Townsend', detail: 'Practitioner linked to patient ABA-829-XQ8', severity: 'info' },
  { id: 'a3', timestamp: '2026-06-04 17:15:33', action: 'Build Deployment', actor: 'vercel', detail: 'Production deployment anchored-three.vercel.app completed', severity: 'success' },
  { id: 'a4', timestamp: '2026-06-04 16:55:01', action: 'Failed Login Attempt', actor: 'unknown', detail: 'Invalid credentials attempt from 196.21.xx.xx', severity: 'warning' },
  { id: 'a5', timestamp: '2026-06-04 16:30:22', action: 'Config Update', actor: 'admin', detail: 'Feature flag "Weekly Sub-Anchor Logs" disabled', severity: 'info' },
  { id: 'a6', timestamp: '2026-06-04 15:58:44', action: 'Database Sync', actor: 'firestore', detail: 'Batch sync completed: 47 diary records, 12 trigger logs', severity: 'success' },
];

const mockTips = [
  { id: 't1', session: 1, text: 'Remember: White means calm. When you feel triggered, note the color shift.' },
  { id: 't2', session: 4, text: 'Behaviour is King. Focus on what you CAN do, not on how you feel.' },
  { id: 't3', session: 5, text: 'Your coins are limited. Invest wisely — if you feel resentful, you may be overinvesting.' },
  { id: 't4', session: 6, text: 'If it makes no sense, has no answer, you can\'t control it, and it has no value — it\'s Escher. Let it go.' },
];

export default function AdminControlTower() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [flags, setFlags] = useState(mockFlags);
  const [tips, setTips] = useState(mockTips);
  const [editingTipId, setEditingTipId] = useState<string | null>(null);
  const [editingTipText, setEditingTipText] = useState('');
  
  // HPCSA pending validation queue
  const [pendingPsychs, setPendingPsychs] = useState([
    { id: 'p1', name: 'Dr. Jane Mthembu', license: 'PS 0148821', email: 'jane.m@clinic.co.za', status: 'pending' },
    { id: 'p2', name: 'Dr. Alan Bernstein', license: 'PS 0092147', email: 'bernstein@counsel.org', status: 'pending' }
  ]);

  const handleApprovePsych = (id: string) => {
    setPendingPsychs(prev => prev.map(p => p.id === id ? { ...p, status: 'approved' } : p));
  };

  const toggleFlag = (id: string) => {
    setFlags(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  };

  const startEditTip = (tip: typeof mockTips[0]) => {
    setEditingTipId(tip.id);
    setEditingTipText(tip.text);
  };

  const saveTip = (id: string) => {
    setTips(prev => prev.map(t => t.id === id ? { ...t, text: editingTipText } : t));
    setEditingTipId(null);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'warning': return <AlertTriangle size={14} style={{ color: 'hsl(38, 80%, 50%)' }} />;
      case 'success': return <CheckCircle size={14} style={{ color: 'var(--color-active-primary)' }} />;
      default: return <Activity size={14} style={{ color: 'var(--color-charcoal-light)' }} />;
    }
  };

  return (
    <div style={styles.container}>
      {/* Sidebar Nav */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarBrand}>
          <LayoutDashboard size={20} />
          <h2 style={styles.sidebarTitle}>Control Tower</h2>
        </div>

        <nav style={styles.sidebarNav}>
          <button onClick={() => setActiveTab('overview')} style={{ ...styles.navBtn, ...(activeTab === 'overview' ? styles.navBtnActive : {}) }}>
            <Database size={18} /> Overview
          </button>
          <button onClick={() => setActiveTab('config')} style={{ ...styles.navBtn, ...(activeTab === 'config' ? styles.navBtnActive : {}) }}>
            <Settings size={18} /> Configuration
          </button>
          <button onClick={() => setActiveTab('activity')} style={{ ...styles.navBtn, ...(activeTab === 'activity' ? styles.navBtnActive : {}) }}>
            <Activity size={18} /> Activity Log
          </button>
        </nav>

        <div style={styles.sidebarFooter}>
          <Link href="/" style={styles.backLink}>
            <ArrowLeft size={14} /> Back to Landing
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>
              {activeTab === 'overview' && 'Platform Overview'}
              {activeTab === 'config' && 'Configuration Engine'}
              {activeTab === 'activity' && 'Activity & Audit Log'}
            </h1>
            <p style={styles.pageSubtitle}>Administrative Control Panel — Anchored Platform</p>
          </div>
          <span style={styles.adminBadge}><Shield size={14} /> Administrator</span>
        </header>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div style={styles.overviewGrid}>
            {/* Stat Cards */}
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Total Patients</span>
              <span style={styles.statValue}>24</span>
              <span style={styles.statDelta}>+3 this week</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Active Practitioners</span>
              <span style={styles.statValue}>6</span>
              <span style={styles.statDelta}>+1 this month</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Diary Entries (30d)</span>
              <span style={styles.statValue}>312</span>
              <span style={styles.statDelta}>↑ 18% vs last month</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statLabel}>Active Pairings</span>
              <span style={styles.statValue}>19</span>
              <span style={styles.statDelta}>2 pending approval</span>
            </div>

            {/* HPCSA Practitioner Verification Queue */}
            <div style={{ ...styles.card, gridColumn: 'span 4' }}>
              <h3 style={styles.cardTitle}>Practitioner Verification Queue (HPCSA Gates)</h3>
              <p style={styles.cardSubtitle}>Approve registered license numbers to activate practitioner pairing capability.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                {pendingPsychs.filter(p => p.status === 'pending').length > 0 ? (
                  pendingPsychs.filter(p => p.status === 'pending').map(psych => (
                    <div key={psych.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-bg-sand)', padding: '0.875rem 1.25rem', borderRadius: '14px', border: '1px solid var(--color-neutral-border)' }}>
                      <div>
                        <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-charcoal)' }}>{psych.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-charcoal-light)', display: 'block', marginTop: '0.125rem' }}>License: <code>{psych.license}</code> • Email: {psych.email}</span>
                      </div>
                      <button 
                        onClick={() => handleApprovePsych(psych.id)}
                        style={{ backgroundColor: 'var(--color-active-primary)', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Approve License
                      </button>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-charcoal-light)', fontStyle: 'italic' }}>No pending practitioner licenses in queue.</p>
                )}
              </div>
            </div>

            {/* DB Sync Activity */}
            <div style={{ ...styles.card, gridColumn: 'span 2' }}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>Database Synchronization</h3>
                <RefreshCw size={16} style={{ color: 'var(--color-charcoal-light)' }} />
              </div>
              <div style={styles.syncTimeline}>
                {mockActivity.filter(a => a.action === 'Database Sync' || a.action === 'Build Deployment').map(log => (
                  <div key={log.id} style={styles.syncItem}>
                    {getSeverityIcon(log.severity)}
                    <div>
                      <span style={styles.syncAction}>{log.action}</span>
                      <span style={styles.syncDetail}>{log.detail}</span>
                    </div>
                    <span style={styles.syncTime}>{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Session Distribution */}
            <div style={{ ...styles.card, gridColumn: 'span 2' }}>
              <h3 style={styles.cardTitle}>Patient Session Distribution</h3>
              <div style={styles.sessionDistribution}>
                {[
                  { session: 'Session 1-3', count: 8, pct: 33 },
                  { session: 'Session 4-6', count: 7, pct: 29 },
                  { session: 'Session 7-9', count: 5, pct: 21 },
                  { session: 'Session 10-12', count: 4, pct: 17 },
                ].map(item => (
                  <div key={item.session} style={styles.distRow}>
                    <span style={styles.distLabel}>{item.session}</span>
                    <div style={styles.distBarContainer}>
                      <div style={{ ...styles.distBarFill, width: `${item.pct}%` }} />
                    </div>
                    <span style={styles.distCount}>{item.count} patients</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Configuration Tab */}
        {activeTab === 'config' && (
          <div style={styles.configGrid}>
            {/* Feature Flags */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Feature Flags</h3>
              <p style={styles.cardSubtitle}>Toggle platform features on/off globally</p>
              <div style={styles.flagsList}>
                {flags.map(flag => (
                  <div key={flag.id} style={styles.flagItem}>
                    <div style={styles.flagMeta}>
                      <span style={styles.flagName}>{flag.name}</span>
                      <span style={styles.flagDesc}>{flag.description}</span>
                    </div>
                    <button onClick={() => toggleFlag(flag.id)} style={styles.flagToggle} title={flag.enabled ? 'Disable' : 'Enable'}>
                      {flag.enabled ? <ToggleRight size={28} style={{ color: 'var(--color-active-primary)' }} /> : <ToggleLeft size={28} style={{ color: 'var(--color-charcoal-light)' }} />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips & Copy Editor */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Hints & Tips Templates</h3>
              <p style={styles.cardSubtitle}>Edit the session-specific guidance copy displayed to patients</p>
              <div style={styles.tipsList}>
                {tips.map(tip => (
                  <div key={tip.id} style={styles.tipItem}>
                    <div style={styles.tipHeader}>
                      <span style={styles.tipSession}>Session {tip.session}</span>
                      {editingTipId !== tip.id && (
                        <button onClick={() => startEditTip(tip)} style={styles.tipEditBtn}>Edit</button>
                      )}
                    </div>
                    {editingTipId === tip.id ? (
                      <div style={styles.tipEditRow}>
                        <textarea
                          value={editingTipText}
                          onChange={e => setEditingTipText(e.target.value)}
                          style={styles.tipTextarea}
                          rows={3}
                        />
                        <button onClick={() => saveTip(tip.id)} style={styles.tipSaveBtn}>Save</button>
                      </div>
                    ) : (
                      <p style={styles.tipText}>{tip.text}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Activity Log Tab */}
        {activeTab === 'activity' && (
          <div style={styles.activityContainer}>
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Platform Activity Timeline</h3>
              <div style={styles.activityList}>
                {mockActivity.map(log => (
                  <div key={log.id} style={styles.activityItem}>
                    <div style={styles.activityIconCol}>
                      {getSeverityIcon(log.severity)}
                    </div>
                    <div style={styles.activityContent}>
                      <div style={styles.activityTop}>
                        <span style={styles.activityAction}>{log.action}</span>
                        <span style={styles.activityTimestamp}>{log.timestamp}</span>
                      </div>
                      <p style={styles.activityDetail}>{log.detail}</p>
                      <span style={styles.activityActor}>By: {log.actor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: 'var(--color-bg-sand)',
  },
  sidebar: {
    width: '240px',
    backgroundColor: 'var(--color-charcoal)',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.5rem',
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  sidebarBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#ffffff',
    marginBottom: '2rem',
  },
  sidebarTitle: {
    fontSize: '1.125rem',
    fontWeight: 700,
  },
  sidebarNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
    flex: 1,
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
    color: 'hsla(0, 0%, 100%, 0.6)',
    backgroundColor: 'transparent',
    textAlign: 'left',
    transition: 'all 0.15s ease',
  },
  navBtnActive: {
    backgroundColor: 'hsla(0, 0%, 100%, 0.1)',
    color: '#ffffff',
  },
  sidebarFooter: {
    borderTop: '1px solid hsla(0, 0%, 100%, 0.1)',
    paddingTop: '1rem',
  },
  backLink: {
    color: 'hsla(0, 0%, 100%, 0.5)',
    fontSize: '0.8125rem',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
  },
  main: {
    flex: 1,
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--color-neutral-border)',
    paddingBottom: '1rem',
  },
  pageTitle: {
    fontSize: '1.75rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  pageSubtitle: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '0.25rem',
  },
  adminBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    backgroundColor: 'var(--color-active-bg-hover)',
    color: 'var(--color-active-primary)',
    padding: '0.375rem 0.75rem',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  overviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1.5rem',
  },
  statCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '20px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
  },
  statLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-charcoal-light)',
    letterSpacing: '0.03em',
  },
  statValue: {
    fontSize: '2.5rem',
    fontWeight: 800,
    color: 'var(--color-charcoal)',
    lineHeight: '1',
  },
  statDelta: {
    fontSize: '0.75rem',
    color: 'var(--color-active-primary)',
    fontWeight: 600,
  },
  card: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '20px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: '1.125rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  cardSubtitle: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '-0.5rem',
  },
  syncTimeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  syncItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.625rem 0',
    borderBottom: '1px solid var(--color-neutral-border)',
  },
  syncAction: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--color-charcoal)',
    display: 'block',
  },
  syncDetail: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
    display: 'block',
  },
  syncTime: {
    marginLeft: 'auto',
    fontSize: '0.6875rem',
    color: 'var(--color-charcoal-light)',
    whiteSpace: 'nowrap',
  },
  sessionDistribution: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  distRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  distLabel: {
    width: '100px',
    fontSize: '0.8125rem',
    fontWeight: 600,
    color: 'var(--color-charcoal)',
  },
  distBarContainer: {
    flex: 1,
    height: '10px',
    backgroundColor: 'var(--color-neutral-border)',
    borderRadius: '5px',
    overflow: 'hidden',
  },
  distBarFill: {
    height: '100%',
    backgroundColor: 'var(--color-active-primary)',
    borderRadius: '5px',
    transition: 'width 0.5s ease',
  },
  distCount: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
    whiteSpace: 'nowrap',
  },
  configGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '1.5rem',
  },
  flagsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  flagItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '14px',
    gap: '1rem',
  },
  flagMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.125rem',
  },
  flagName: {
    fontSize: '0.9375rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  flagDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.4',
  },
  flagToggle: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    flexShrink: 0,
  },
  tipsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  tipItem: {
    padding: '1rem',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  tipHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tipSession: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-active-primary)',
  },
  tipEditBtn: {
    background: 'none',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '6px',
    padding: '0.25rem 0.5rem',
    fontSize: '0.6875rem',
    cursor: 'pointer',
    color: 'var(--color-charcoal-light)',
  },
  tipText: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal)',
    lineHeight: '1.5',
  },
  tipEditRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  tipTextarea: {
    padding: '0.625rem',
    borderRadius: '8px',
    border: '1px solid var(--color-neutral-border)',
    fontSize: '0.875rem',
    resize: 'vertical',
    outline: 'none',
    fontFamily: 'inherit',
  },
  tipSaveBtn: {
    alignSelf: 'flex-end',
    backgroundColor: 'var(--color-active-primary)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.375rem 0.875rem',
    fontSize: '0.8125rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  activityContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
  },
  activityItem: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem 0',
    borderBottom: '1px solid var(--color-neutral-border)',
  },
  activityIconCol: {
    paddingTop: '0.125rem',
  },
  activityContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  activityTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityAction: {
    fontSize: '0.9375rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  activityTimestamp: {
    fontSize: '0.6875rem',
    color: 'var(--color-charcoal-light)',
  },
  activityDetail: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal)',
    lineHeight: '1.4',
  },
  activityActor: {
    fontSize: '0.6875rem',
    color: 'var(--color-charcoal-light)',
    fontStyle: 'italic',
  },
};
