'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Menu, 
  ChevronLeft, 
  ChevronRight, 
  Activity, 
  TrendingUp, 
  UserCheck, 
  Unlink, 
  UserPlus, 
  Compass, 
  Calendar,
  Layers,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

interface Client {
  id: string;
  name: string;
  age: number;
  pairingCode: string;
  sessionCount: number;
  currentState: 'white' | 'yellow' | 'orange' | 'red' | 'black';
  scores: Record<string, number>;
  history: { date: string; score: number; state: string }[];
}

const mockClients: Client[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    age: 28,
    pairingCode: 'ABA-829-XQ8',
    sessionCount: 8,
    currentState: 'yellow',
    scores: {
      workCareer: 7,
      financialSecurity: 6,
      family: 8,
      friends: 5,
      romanticCompanionship: 4,
      diet: 6,
      exercise: 5,
      sleep: 4,
      medicalHealth: 7,
    },
    history: [
      { date: 'Mon', score: 5.2, state: 'yellow' },
      { date: 'Tue', score: 5.8, state: 'white' },
      { date: 'Wed', score: 4.9, state: 'orange' },
      { date: 'Thu', score: 5.5, state: 'yellow' },
      { date: 'Fri', score: 6.1, state: 'yellow' },
      { date: 'Sat', score: 6.4, state: 'white' },
      { date: 'Sun', score: 5.8, state: 'yellow' },
    ]
  },
  {
    id: '2',
    name: 'Michael Chang',
    age: 34,
    pairingCode: 'ABA-142-FT9',
    sessionCount: 12,
    currentState: 'white',
    scores: {
      workCareer: 8,
      financialSecurity: 8,
      family: 7,
      friends: 8,
      romanticCompanionship: 7,
      diet: 7,
      exercise: 8,
      sleep: 7,
      medicalHealth: 8,
    },
    history: [
      { date: 'Mon', score: 7.2, state: 'white' },
      { date: 'Tue', score: 7.5, state: 'white' },
      { date: 'Wed', score: 7.8, state: 'white' },
      { date: 'Thu', score: 7.0, state: 'yellow' },
      { date: 'Fri', score: 7.6, state: 'white' },
      { date: 'Sat', score: 8.0, state: 'white' },
      { date: 'Sun', score: 7.8, state: 'white' },
    ]
  },
  {
    id: '3',
    name: 'Emma Rodriguez',
    age: 41,
    pairingCode: 'ABA-903-PL2',
    sessionCount: 4,
    currentState: 'red',
    scores: {
      workCareer: 4,
      financialSecurity: 3,
      family: 5,
      friends: 4,
      romanticCompanionship: 2,
      diet: 5,
      exercise: 3,
      sleep: 2,
      medicalHealth: 5,
    },
    history: [
      { date: 'Mon', score: 4.1, state: 'orange' },
      { date: 'Tue', score: 3.8, state: 'red' },
      { date: 'Wed', score: 3.2, state: 'red' },
      { date: 'Thu', score: 3.5, state: 'black' },
      { date: 'Fri', score: 4.0, state: 'orange' },
      { date: 'Sat', score: 4.2, state: 'orange' },
      { date: 'Sun', score: 3.7, state: 'red' },
    ]
  },
  {
    id: '4',
    name: 'David Vance',
    age: 45,
    pairingCode: 'ABA-112-DV4',
    sessionCount: 6,
    currentState: 'black',
    scores: {
      workCareer: 2,
      financialSecurity: 2,
      family: 4,
      friends: 3,
      romanticCompanionship: 1,
      diet: 4,
      exercise: 2,
      sleep: 2,
      medicalHealth: 4,
    },
    history: [
      { date: 'Mon', score: 3.0, state: 'orange' },
      { date: 'Tue', score: 2.8, state: 'red' },
      { date: 'Wed', score: 2.5, state: 'black' },
      { date: 'Thu', score: 2.1, state: 'black' },
      { date: 'Fri', score: 2.3, state: 'black' },
      { date: 'Sat', score: 2.4, state: 'black' },
      { date: 'Sun', score: 2.6, state: 'black' },
    ]
  },
  {
    id: '5',
    name: 'Clara Oswald',
    age: 29,
    pairingCode: 'ABA-556-CO9',
    sessionCount: 10,
    currentState: 'yellow',
    scores: {
      workCareer: 6,
      financialSecurity: 7,
      family: 5,
      friends: 7,
      romanticCompanionship: 8,
      diet: 7,
      exercise: 6,
      sleep: 6,
      medicalHealth: 7,
    },
    history: [
      { date: 'Mon', score: 6.0, state: 'yellow' },
      { date: 'Tue', score: 6.2, state: 'yellow' },
      { date: 'Wed', score: 6.5, state: 'white' },
      { date: 'Thu', score: 6.3, state: 'yellow' },
      { date: 'Fri', score: 6.6, state: 'white' },
      { date: 'Sat', score: 6.8, state: 'white' },
      { date: 'Sun', score: 6.5, state: 'yellow' },
    ]
  },
  {
    id: '6',
    name: 'Liam Neeson',
    age: 52,
    pairingCode: 'ABA-773-LN8',
    sessionCount: 5,
    currentState: 'orange',
    scores: {
      workCareer: 5,
      financialSecurity: 4,
      family: 3,
      friends: 5,
      romanticCompanionship: 4,
      diet: 4,
      exercise: 5,
      sleep: 3,
      medicalHealth: 5,
    },
    history: [
      { date: 'Mon', score: 4.8, state: 'yellow' },
      { date: 'Tue', score: 4.5, state: 'orange' },
      { date: 'Wed', score: 4.2, state: 'orange' },
      { date: 'Thu', score: 3.9, state: 'red' },
      { date: 'Fri', score: 4.1, state: 'orange' },
      { date: 'Sat', score: 4.4, state: 'orange' },
      { date: 'Sun', score: 4.3, state: 'orange' },
    ]
  },
  {
    id: '7',
    name: 'Sophia Loren',
    age: 31,
    pairingCode: 'ABA-334-SL1',
    sessionCount: 9,
    currentState: 'white',
    scores: {
      workCareer: 7,
      financialSecurity: 8,
      family: 7,
      friends: 8,
      romanticCompanionship: 9,
      diet: 8,
      exercise: 9,
      sleep: 8,
      medicalHealth: 9,
    },
    history: [
      { date: 'Mon', score: 8.0, state: 'white' },
      { date: 'Tue', score: 8.2, state: 'white' },
      { date: 'Wed', score: 8.1, state: 'white' },
      { date: 'Thu', score: 7.9, state: 'white' },
      { date: 'Fri', score: 8.3, state: 'white' },
      { date: 'Sat', score: 8.5, state: 'white' },
      { date: 'Sun', score: 8.4, state: 'white' },
    ]
  },
  {
    id: '8',
    name: 'James Bond',
    age: 38,
    pairingCode: 'ABA-007-JB9',
    sessionCount: 15,
    currentState: 'red',
    scores: {
      workCareer: 8,
      financialSecurity: 9,
      family: 2,
      friends: 4,
      romanticCompanionship: 3,
      diet: 5,
      exercise: 8,
      sleep: 4,
      medicalHealth: 7,
    },
    history: [
      { date: 'Mon', score: 6.0, state: 'yellow' },
      { date: 'Tue', score: 5.5, state: 'orange' },
      { date: 'Wed', score: 4.8, state: 'orange' },
      { date: 'Thu', score: 4.2, state: 'red' },
      { date: 'Fri', score: 4.5, state: 'orange' },
      { date: 'Sat', score: 4.9, state: 'orange' },
      { date: 'Sun', score: 4.1, state: 'red' },
    ]
  },
  {
    id: '9',
    name: 'Diana Prince',
    age: 33,
    pairingCode: 'ABA-911-DP3',
    sessionCount: 11,
    currentState: 'yellow',
    scores: {
      workCareer: 9,
      financialSecurity: 8,
      family: 7,
      friends: 8,
      romanticCompanionship: 6,
      diet: 8,
      exercise: 9,
      sleep: 7,
      medicalHealth: 9,
    },
    history: [
      { date: 'Mon', score: 7.5, state: 'white' },
      { date: 'Tue', score: 7.8, state: 'white' },
      { date: 'Wed', score: 7.4, state: 'yellow' },
      { date: 'Thu', score: 7.6, state: 'yellow' },
      { date: 'Fri', score: 8.0, state: 'white' },
      { date: 'Sat', score: 8.2, state: 'white' },
      { date: 'Sun', score: 7.9, state: 'yellow' },
    ]
  },
  {
    id: '10',
    name: 'Bruce Wayne',
    age: 39,
    pairingCode: 'ABA-441-BW2',
    sessionCount: 14,
    currentState: 'black',
    scores: {
      workCareer: 9,
      financialSecurity: 10,
      family: 1,
      friends: 3,
      romanticCompanionship: 2,
      diet: 6,
      exercise: 9,
      sleep: 2,
      medicalHealth: 6,
    },
    history: [
      { date: 'Mon', score: 5.5, state: 'orange' },
      { date: 'Tue', score: 4.9, state: 'orange' },
      { date: 'Wed', score: 4.1, state: 'red' },
      { date: 'Thu', score: 3.8, state: 'red' },
      { date: 'Fri', score: 3.0, state: 'black' },
      { date: 'Sat', score: 2.8, state: 'black' },
      { date: 'Sun', score: 3.2, state: 'black' },
    ]
  }
];

export default function PractitionerDashboard() {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [selectedClientId, setSelectedClientId] = useState<string>('1');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [pairingInput, setPairingInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const selectedClient = clients.find(c => c.id === selectedClientId) || clients[0];

  const handlePairClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pairingInput.trim()) return;

    const newClient: Client = {
      id: Math.random().toString(),
      name: `Patient (${pairingInput.toUpperCase()})`,
      age: 29,
      pairingCode: pairingInput.toUpperCase(),
      sessionCount: 1,
      currentState: 'yellow',
      scores: {
        workCareer: 5,
        financialSecurity: 5,
        family: 5,
        friends: 5,
        romanticCompanionship: 5,
        diet: 5,
        exercise: 5,
        sleep: 5,
        medicalHealth: 5,
      },
      history: [
        { date: 'Mon', score: 5.0, state: 'yellow' },
        { date: 'Tue', score: 5.2, state: 'yellow' },
      ]
    };

    setClients(prev => [...prev, newClient]);
    setSelectedClientId(newClient.id);
    setPairingInput('');
  };

  const getAnchorFriendlyName = (id: string) => {
    const names: Record<string, string> = {
      workCareer: 'Work',
      financialSecurity: 'Finance',
      family: 'Family',
      friends: 'Friends',
      romanticCompanionship: 'Romance',
      diet: 'Diet',
      exercise: 'Exercise',
      sleep: 'Sleep',
      medicalHealth: 'Health',
    };
    return names[id] || id;
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const radarPoints = React.useMemo(() => {
    if (!selectedClient) return '';
    const keys = Object.keys(selectedClient.scores);
    const center = 100;
    const maxRadius = 70;
    
    return keys.map((key, i) => {
      const angle = (i * 2 * Math.PI) / keys.length - Math.PI / 2;
      const val = selectedClient.scores[key] || 0;
      const radius = (val / 10) * maxRadius;
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  }, [selectedClient]);

  const baselineRadarPoints = React.useMemo(() => {
    if (!selectedClient) return '';
    const keys = Object.keys(selectedClient.scores);
    const center = 100;
    const maxRadius = 70;
    
    return keys.map((key, i) => {
      const angle = (i * 2 * Math.PI) / keys.length - Math.PI / 2;
      // Fixed intake baseline score of 4.5 across anchors to highlight progress
      const val = 4.5;
      const radius = (val / 10) * maxRadius;
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  }, [selectedClient]);

  const linePoints = React.useMemo(() => {
    if (!selectedClient) return '';
    const width = 400;
    const height = 150;
    const padding = 25;
    
    const count = selectedClient.history.length;
    return selectedClient.history.map((h, i) => {
      const x = padding + (i * (width - 2 * padding)) / (count - 1);
      const y = height - padding - ((h.score / 10) * (height - 2 * padding));
      return `${x},${y}`;
    }).join(' ');
  }, [selectedClient]);

  return (
    <div style={styles.container}>
      {/* Sidebar - Collapsible */}
      <aside style={{ 
        ...styles.sidebar, 
        width: isSidebarOpen ? '300px' : '0px', 
        padding: isSidebarOpen ? '1.5rem' : '0px', 
        borderRight: isSidebarOpen ? '1px solid var(--color-neutral-border)' : 'none' 
      }}>
        {isSidebarOpen && (
          <div style={styles.sidebarContent}>
            <div style={styles.sidebarHeader}>
              <Users size={20} />
              <h2 style={styles.sidebarTitle}>ABA Clients</h2>
            </div>
            
            {/* Search Client */}
            <div style={styles.searchBox}>
              <Search size={16} style={{ color: 'var(--color-charcoal-light)' }} />
              <input 
                type="text" 
                placeholder="Search patients..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.searchInput}
              />
            </div>

            {/* Clients List */}
            <div style={styles.clientList}>
              {filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClientId(client.id)}
                  style={{
                    ...styles.clientItem,
                    backgroundColor: selectedClientId === client.id ? 'var(--color-active-bg-hover)' : 'transparent',
                    borderColor: selectedClientId === client.id ? 'var(--color-active-primary)' : 'transparent',
                  }}
                >
                  <div style={styles.clientItemMeta}>
                    <span style={styles.clientItemName}>{client.name}</span>
                    <span style={styles.clientItemSub}>Session {client.sessionCount}</span>
                  </div>
                  <span style={{
                    ...styles.stateDot,
                    backgroundColor: `var(--aba-state-${client.currentState})`
                  }} />
                </button>
              ))}
            </div>

            {/* Link New Client Form */}
            <form onSubmit={handlePairClient} style={styles.linkForm}>
              <h3 style={styles.linkFormTitle}>Link New Patient</h3>
              <div style={styles.linkFormRow}>
                <input 
                  type="text" 
                  placeholder="ABA-XXX-XXX"
                  value={pairingInput}
                  onChange={(e) => setPairingInput(e.target.value)}
                  style={styles.linkInput}
                />
                <button type="submit" style={styles.linkSubmitBtn} title="Link patient">
                  <UserPlus size={16} />
                </button>
              </div>
            </form>
          </div>
        )}
      </aside>

      {/* Main Dashboard Area */}
      <main style={styles.mainContent}>
        {/* Top Navbar */}
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              style={styles.toggleSidebarBtn}
              title={isSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
            >
              <Menu size={20} />
            </button>
            <Link href="/" style={styles.backHomeLink}>
              <ArrowLeft size={16} /> Back to Landing
            </Link>
          </div>

          <div style={styles.headerTitleArea}>
            <h1 style={styles.title}>Practitioner Dashboard</h1>
            <span style={styles.roleBadge}>Clinical Portal</span>
          </div>
        </header>

        {selectedClient ? (
          <div style={styles.dashboardGrid}>
            
            {/* Client Profile Header */}
            <section style={{ ...styles.card, gridColumn: 'span 2' }}>
              <div style={styles.profileHeader}>
                <div>
                  <h2 style={styles.profileName}>{selectedClient.name}</h2>
                  <p style={styles.profileMeta}>Age: {selectedClient.age} • Pairing Code: <code>{selectedClient.pairingCode}</code></p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <button onClick={() => window.print()} style={{
                    backgroundColor: 'transparent',
                    border: '1.5px solid var(--color-active-primary)',
                    color: 'var(--color-active-primary)',
                    borderRadius: '8px',
                    padding: '0.5rem 1rem',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}>
                    Print Clinical Report
                  </button>
                  <div style={{ ...styles.stateBadge, backgroundColor: `var(--aba-state-${selectedClient.currentState})` }}>
                    <span style={{ color: selectedClient.currentState === 'black' ? '#ffffff' : 'var(--color-charcoal)', fontWeight: 700 }}>
                      State: {selectedClient.currentState.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* SVG Radar Chart Card */}
            <section style={styles.card}>
              <h3 style={styles.cardTitle}>Anchor Calibration Matrix</h3>
              <p style={styles.cardSubtitle}>Visualizing the 9 life stabilization anchors</p>
              
              <div style={styles.chartWrapper}>
                <svg width="200" height="200" viewBox="0 0 200 200" style={styles.radarSvg}>
                  {/* Grid circles */}
                  {[20, 40, 60, 70].map((r, idx) => (
                    <circle 
                      key={idx} 
                      cx="100" 
                      cy="100" 
                      r={r} 
                      fill="none" 
                      stroke="var(--color-neutral-border)" 
                      strokeDasharray="2,2"
                    />
                  ))}
                  
                  {/* Intake Baseline Polygon (Orange, dashed) */}
                  <polygon 
                    points={baselineRadarPoints} 
                    fill="none" 
                    stroke="var(--color-sunrise-orange)" 
                    strokeWidth="1.5"
                    strokeDasharray="3,3"
                  />
                  
                  {/* Radar Polygon */}
                  <polygon 
                    points={radarPoints} 
                    fill="hsla(142, 35%, 45%, 0.2)" 
                    stroke="var(--color-active-primary)" 
                    strokeWidth="2"
                  />

                  {/* Draw labels & anchor guidelines */}
                  {Object.keys(selectedClient.scores).map((key, i) => {
                    const angle = (i * 2 * Math.PI) / 9 - Math.PI / 2;
                    const x = 100 + 70 * Math.cos(angle);
                    const y = 100 + 70 * Math.sin(angle);
                    const textX = 100 + 82 * Math.cos(angle);
                    const textY = 100 + 82 * Math.sin(angle);
                    return (
                      <g key={key}>
                        <line x1="100" y1="100" x2={x} y2={y} stroke="var(--color-neutral-border)" strokeWidth="0.5" />
                        <text 
                          x={textX} 
                          y={textY} 
                          fontSize="8" 
                          textAnchor="middle" 
                          dominantBaseline="middle" 
                          fill="var(--color-charcoal-light)"
                          fontWeight="600"
                        >
                          {getAnchorFriendlyName(key)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.75rem', marginTop: '-0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ display: 'inline-block', width: '12px', height: '12px', backgroundColor: 'hsla(142, 35%, 45%, 0.2)', border: '1.5px solid var(--color-active-primary)', borderRadius: '3px' }} />
                  <span>Current Calibration</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ display: 'inline-block', width: '12px', height: '12px', border: '1.5px dashed var(--color-sunrise-orange)', borderRadius: '3px' }} />
                  <span>Intake Baseline</span>
                </div>
              </div>
            </section>

            {/* SVG Line Chart Card */}
            <section style={styles.card}>
              <h3 style={styles.cardTitle}>7-Day Stability Trend</h3>
              <p style={styles.cardSubtitle}>Historical average score trajectory</p>
              
              <div style={styles.chartWrapper}>
                <svg width="100%" height="150" viewBox="0 0 400 150" style={styles.lineSvg} preserveAspectRatio="none">
                  {/* Grid Lines */}
                  {[30, 60, 90, 120].map((y, idx) => (
                    <line key={idx} x1="0" y1={y} x2="400" y2={y} stroke="var(--color-neutral-border)" strokeWidth="0.5" strokeDasharray="4,4" />
                  ))}

                  {/* Polyline */}
                  <polyline 
                    fill="none" 
                    stroke="var(--color-active-primary)" 
                    strokeWidth="3" 
                    points={linePoints}
                  />

                  {/* Interactive points & value text */}
                  {selectedClient.history.map((h, i) => {
                    const count = selectedClient.history.length;
                    const x = 25 + (i * (400 - 50)) / (count - 1);
                    const y = 150 - 25 - ((h.score / 10) * (150 - 50));
                    return (
                      <g key={i}>
                        <circle 
                          cx={x} 
                          cy={y} 
                          r="4" 
                          fill={`var(--aba-state-${h.state})`} 
                          stroke="var(--color-charcoal)" 
                          strokeWidth="1.5" 
                        />
                        <text 
                          x={x} 
                          y={y - 8} 
                          fontSize="9" 
                          textAnchor="middle" 
                          fill="var(--color-charcoal)"
                          fontWeight="700"
                        >
                          {h.score}
                        </text>
                        <text 
                          x={x} 
                          y="142" 
                          fontSize="8" 
                          textAnchor="middle" 
                          fill="var(--color-charcoal-light)"
                        >
                          {h.date}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* Live Client Chat Logging Section */}
            <section style={{ ...styles.card, gridColumn: 'span 2' }}>
              <h3 style={styles.cardTitle}>Direct Secure Consultation: {selectedClient.name}</h3>
              <p style={styles.cardSubtitle}>POPIA-compliant encrypted counseling log</p>
              <div style={{
                height: '180px',
                overflowY: 'auto',
                border: '1px solid var(--color-neutral-border)',
                borderRadius: '12px',
                padding: '1rem',
                backgroundColor: 'var(--color-bg-sand)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                <div style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff', padding: '0.5rem 0.875rem', borderRadius: '12px', maxWidth: '80%', fontSize: '0.8125rem' }}>
                  <strong>{selectedClient.name}:</strong> Hi Doctor. I completed my daily Anchor scores and logged a trigger under the Yellow state.
                </div>
                <div style={{ alignSelf: 'flex-end', backgroundColor: 'var(--color-active-primary)', color: '#ffffff', padding: '0.5rem 0.875rem', borderRadius: '12px', maxWidth: '80%', fontSize: '0.8125rem' }}>
                  <strong>Me (Psychologist):</strong> Excellent progress, Sarah. I see your sleep calibration has recovered back to a 7/10. Let's continue calibrating this.
                </div>
              </div>
              <form onSubmit={(e) => e.preventDefault()} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  placeholder={`Consult with ${selectedClient.name}...`} 
                  style={{ flex: 1, borderRadius: '8px', border: '1px solid var(--color-neutral-border)', padding: '0.5rem 1rem', fontSize: '0.875rem', outline: 'none' }}
                />
                <button type="submit" style={{ backgroundColor: 'var(--color-anchor-navy)', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '0.5rem 1rem', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                  Send
                </button>
              </form>
            </section>

            {/* Score Calibration values */}
            <section style={{ ...styles.card, gridColumn: 'span 2' }}>
              <h3 style={styles.cardTitle}>Anchor Calibration Levels</h3>
              <div style={styles.calibrationGrid}>
                {Object.entries(selectedClient.scores).map(([key, val]) => (
                  <div key={key} style={styles.calibrationItem}>
                    <span style={styles.calibrationName}>{getAnchorFriendlyName(key)}</span>
                    <div style={styles.calibrationBarContainer}>
                      <div 
                        style={{ 
                          ...styles.calibrationBarFill, 
                          width: `${val * 10}%`,
                          backgroundColor: val > 6 ? 'var(--color-active-primary)' : val > 4 ? 'var(--color-chamomile-dark)' : 'var(--aba-state-red)'
                        }} 
                      />
                    </div>
                    <span style={styles.calibrationValue}>{val}/10</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div style={styles.emptyContainer}>
            <p>Please pair or select a patient on the left sidebar list.</p>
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
    backgroundColor: 'var(--color-surface-white)',
    overflow: 'hidden',
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'sticky',
    top: 0,
  },
  sidebarContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    height: '100%',
    minWidth: '260px',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'var(--color-charcoal)',
  },
  sidebarTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '12px',
    padding: '0.625rem 0.75rem',
    backgroundColor: 'var(--color-bg-sand)',
  },
  searchInput: {
    border: 'none',
    background: 'none',
    outline: 'none',
    fontSize: '0.875rem',
    width: '100%',
  },
  clientList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
    overflowY: 'auto',
  },
  clientItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: '1px solid transparent',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'var(--color-active-transition)',
  },
  clientItemMeta: {
    display: 'flex',
    flexDirection: 'column',
  },
  clientItemName: {
    fontSize: '0.9375rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  clientItemSub: {
    fontSize: '0.75rem',
    color: 'var(--color-charcoal-light)',
  },
  stateDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '1px solid rgba(0,0,0,0.1)',
  },
  linkForm: {
    borderTop: '1px solid var(--color-neutral-border)',
    paddingTop: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  linkFormTitle: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
    textTransform: 'uppercase',
  },
  linkFormRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  linkInput: {
    flex: 1,
    borderRadius: '8px',
    border: '1px solid var(--color-neutral-border)',
    padding: '0.5rem',
    fontSize: '0.875rem',
    outline: 'none',
  },
  linkSubmitBtn: {
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
  },
  mainContent: {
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
    flexWrap: 'wrap',
    gap: '1rem',
    borderBottom: '1px solid var(--color-neutral-border)',
    paddingBottom: '1rem',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  toggleSidebarBtn: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '8px',
    padding: '0.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  backHomeLink: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  headerTitleArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  title: {
    fontSize: '1.75rem',
    color: 'var(--color-charcoal)',
    letterSpacing: '-0.02em',
  },
  roleBadge: {
    fontSize: '0.75rem',
    fontWeight: 700,
    backgroundColor: 'var(--color-active-bg-hover)',
    color: 'var(--color-active-primary)',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
    textTransform: 'uppercase',
  },
  dashboardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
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
    fontSize: '1.25rem',
    color: 'var(--color-charcoal)',
  },
  cardSubtitle: {
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '-0.75rem',
  },
  profileHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileName: {
    fontSize: '1.5rem',
    color: 'var(--color-charcoal)',
  },
  profileMeta: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    marginTop: '0.25rem',
  },
  stateBadge: {
    borderRadius: '12px',
    padding: '0.5rem 1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  chartWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '16px',
    border: '1px solid var(--color-neutral-border)',
    minHeight: '180px',
  },
  radarSvg: {
    maxWidth: '100%',
  },
  lineSvg: {
    width: '100%',
  },
  calibrationGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  calibrationItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '12px',
    padding: '0.75rem',
  },
  calibrationName: {
    fontSize: '0.8125rem',
    fontWeight: 600,
    width: '70px',
    color: 'var(--color-charcoal)',
  },
  calibrationBarContainer: {
    flex: 1,
    height: '8px',
    backgroundColor: 'var(--color-neutral-border)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  calibrationBarFill: {
    height: '100%',
    borderRadius: '4px',
  },
  calibrationValue: {
    fontSize: '0.8125rem',
    fontWeight: 700,
    color: 'var(--color-charcoal-light)',
  },
  emptyContainer: {
    padding: '4rem',
    textAlign: 'center',
    color: 'var(--color-charcoal-light)',
  },
};
