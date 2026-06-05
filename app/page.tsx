'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AnchorWheel from '@/components/AnchorWheel';
import { Sparkles, Shield, Users, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  // Local state for the non-persisted demo wheel
  const [demoScores, setDemoScores] = useState<Record<string, number>>({
    workCareer: 7,
    financialSecurity: 5,
    family: 8,
    friends: 6,
    romanticCompanionship: 4,
    diet: 6,
    exercise: 5,
    sleep: 4,
    medicalHealth: 8,
  });

  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);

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

  const handleScoreChange = (val: number) => {
    if (selectedAnchor) {
      setDemoScores(prev => ({
        ...prev,
        [selectedAnchor]: val,
      }));
    }
  };

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img src="/logo.png" alt="Anchored logo" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
          <span style={styles.logo}>Anchored</span>
        </div>
        <div style={styles.navLinks}>
          <Link href="/login" style={styles.secondaryBtn}>Sign In</Link>
          <Link href="/patient" style={styles.primaryBtn}>Launch App</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header style={styles.hero}>
        <span style={styles.badge}>
          <Sparkles size={14} style={{ color: 'var(--color-sage)' }} /> Introducing Anchored v0.2
        </span>
        <h1 style={styles.heroTitle}>Stay Grounded. Keep Growing.</h1>
        <p style={styles.heroSubtitle}>
          Calibrate your life anchors, regulate emotional states, and build structural cognitive resilience using the verified Anchor-Based Approach (ABA) framework.
        </p>

        {/* Action CTAs */}
        <div style={styles.ctaWrapper}>
          <Link href="/patient" style={styles.ctaPrimary}>
            Patient Companion <ArrowRight size={16} />
          </Link>
          <Link href="/practitioner" style={styles.ctaSecondary}>
            Practitioner Portal <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* ABA Framework Overview Section */}
      <section style={styles.explainSection}>
        <div style={styles.explainGrid}>
          <div style={styles.explainCard}>
            <h3 style={styles.explainTitle}>What is ABA?</h3>
            <p style={styles.explainText}>
              The Anchor-Based Approach (ABA) is a cognitive-behavioral framework designed to ground your mental health in physical action. It focuses on stabilizing 9 core lifelines (anchors) so that temporary feelings don't drive permanent decisions.
            </p>
          </div>
          <div style={styles.explainCard}>
            <h3 style={styles.explainTitle}>What it Helps With</h3>
            <p style={styles.explainText}>
              It systematically resolves choice paralysis (sitting on the fence), identifies self-limiting core beliefs, triages emotional triggers, and structures your day around high-value energy outputs.
            </p>
          </div>
          <div style={styles.explainCard}>
            <h3 style={styles.explainTitle}>The 4-Week Process</h3>
            <p style={styles.explainText}>
              A guided calibration timeline. You start by tracking emotional states and triggers, progress to mapping core safety rules and energy budgets, and finish by constructing a concrete Life Blueprint.
            </p>
          </div>
          <div style={styles.explainCard}>
            <h3 style={styles.explainTitle}>What to Expect</h3>
            <p style={styles.explainText}>
              Approaching life through an active Blueprint builds predictable emotional resilience, clearer interpersonal boundaries, and a discipline-driven sense of life purpose and results.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section style={styles.demoSection}>
        <div style={styles.demoGrid}>
          {/* Text details */}
          <div style={styles.demoDetails}>
            <span style={styles.sectionTag}>Interactive Showcase</span>
            <h2 style={styles.sectionTitle}>The Life Calibration Wheel</h2>
            <p style={styles.sectionText}>
              The Anchor Wheel maps the nine core facets of psychological stability. Tap any segment of the interactive demo on the right to focus and adjust its score. In the live app, this forms your daily cognitive baseline.
            </p>

            {selectedAnchor ? (
              <div style={styles.focusCard}>
                <span style={styles.focusTag}>Calibrating Segment</span>
                <h3 style={styles.focusName}>{getAnchorFriendlyName(selectedAnchor)}</h3>
                <div style={styles.sliderRow}>
                  <label style={styles.sliderLabel}>Score: {demoScores[selectedAnchor]}/10</label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={demoScores[selectedAnchor]}
                    onChange={(e) => handleScoreChange(parseInt(e.target.value))}
                    style={styles.slider}
                  />
                </div>
              </div>
            ) : (
              <div style={styles.focusCardEmpty}>
                <p>Tap a segment on the wheel to test the interactive score scaling.</p>
              </div>
            )}
          </div>

          {/* Svg Wheel container */}
          <div style={styles.wheelContainer}>
            <AnchorWheel
              scores={demoScores}
              onSelectAnchor={(id) => setSelectedAnchor(id)}
            />
          </div>
        </div>
      </section>

      {/* Core Philosophy Features */}
      <section style={styles.featuresSection}>
        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <Shield size={24} style={{ color: 'var(--color-sage)' }} />
            </div>
            <h3 style={styles.featureTitle}>The Barbara System</h3>
            <p style={styles.featureText}>
              Log daily behaviors, state colors, and blueprint execution checkmarks in under 60 seconds with zero friction.
            </p>
          </div>

          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <Users size={24} style={{ color: 'var(--color-sage)' }} />
            </div>
            <h3 style={styles.featureTitle}>Secure Sharing</h3>
            <p style={styles.featureText}>
              Connect with your psychologist using pairing codes. Grant read-only trend charts visibility, and revoke instantly at your sole discretion.
            </p>
          </div>

          <div style={styles.featureCard}>
            <div style={styles.featureIconWrapper}>
              <Sparkles size={24} style={{ color: 'var(--color-sage)' }} />
            </div>
            <h3 style={styles.featureTitle}>Trigger Triage</h3>
            <p style={styles.featureText}>
              Audit trigger loops (Escher, Reasonable vs Unreasonable) through guided triage decision trees.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>© 2026 Anchored. Based on Dr. Hanan Bushkin & Dr. Anthony Townsend's Anchor-Based Approach.</p>
      </footer>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--color-bg-sand)',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem 2rem',
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
  },
  logo: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: 'var(--color-charcoal)',
    letterSpacing: '-0.03em',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  primaryBtn: {
    backgroundColor: 'var(--color-sage)',
    color: '#ffffff',
    padding: '0.625rem 1.25rem',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.875rem',
    textDecoration: 'none',
    boxShadow: '0 4px 10px rgba(119, 137, 122, 0.1)',
  },
  secondaryBtn: {
    color: 'var(--color-charcoal)',
    fontWeight: 600,
    fontSize: '0.875rem',
    textDecoration: 'none',
  },
  hero: {
    textAlign: 'center',
    maxWidth: '800px',
    margin: '4rem auto 2rem auto',
    padding: '0 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.25rem',
  },
  badge: {
    backgroundColor: 'var(--color-sage-light)',
    color: 'var(--color-sage)',
    padding: '0.375rem 0.875rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontWeight: 800,
    color: 'var(--color-charcoal)',
    letterSpacing: '-0.04em',
    lineHeight: '1.1',
  },
  heroSubtitle: {
    fontSize: '1.125rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.6',
    maxWidth: '650px',
  },
  ctaWrapper: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  ctaPrimary: {
    backgroundColor: 'var(--color-charcoal)',
    color: '#ffffff',
    padding: '0.875rem 1.5rem',
    borderRadius: '14px',
    fontWeight: 600,
    fontSize: '0.9375rem',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 12px rgba(39, 39, 42, 0.15)',
  },
  ctaSecondary: {
    backgroundColor: 'var(--color-surface-white)',
    color: 'var(--color-charcoal)',
    padding: '0.875rem 1.5rem',
    borderRadius: '14px',
    fontWeight: 600,
    fontSize: '0.9375rem',
    textDecoration: 'none',
    border: '1px solid var(--color-neutral-border)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  demoSection: {
    backgroundColor: 'var(--color-surface-white)',
    borderTop: '1px solid var(--color-neutral-border)',
    borderBottom: '1px solid var(--color-neutral-border)',
    padding: '5rem 2rem',
  },
  demoGrid: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '4rem',
    alignItems: 'center',
  },
  demoDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  sectionTag: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-sage)',
    letterSpacing: '0.05em',
  },
  sectionTitle: {
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--color-charcoal)',
    letterSpacing: '-0.025em',
  },
  sectionText: {
    fontSize: '0.9375rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.6',
  },
  focusCard: {
    backgroundColor: 'var(--color-bg-sand)',
    borderRadius: '16px',
    padding: '1.25rem',
    border: '1px solid var(--color-neutral-border)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginTop: '1rem',
  },
  focusTag: {
    fontSize: '0.625rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--color-charcoal-light)',
  },
  focusName: {
    fontSize: '1.125rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  sliderRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
  },
  sliderLabel: {
    fontSize: '0.8125rem',
    fontWeight: 600,
    color: 'var(--color-charcoal-light)',
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-sage)',
    cursor: 'pointer',
  },
  focusCardEmpty: {
    border: '1px dashed var(--color-neutral-border)',
    borderRadius: '16px',
    padding: '1.5rem',
    textAlign: 'center',
    color: 'var(--color-charcoal-light)',
    fontSize: '0.875rem',
    marginTop: '1rem',
  },
  wheelContainer: {
    display: 'flex',
    justifyContent: 'center',
  },
  featuresSection: {
    padding: '5rem 2rem',
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2.5rem',
  },
  featureCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  featureIconWrapper: {
    backgroundColor: 'var(--color-sage-light)',
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--color-charcoal)',
  },
  featureText: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.5',
  },
  footer: {
    borderTop: '1px solid var(--color-neutral-border)',
    padding: '2rem',
    textAlign: 'center',
    fontSize: '0.8125rem',
    color: 'var(--color-charcoal-light)',
    marginTop: 'auto',
  },
  explainSection: {
    maxWidth: '1200px',
    width: '100%',
    margin: '2rem auto 4rem auto',
    padding: '0 1.5rem',
  },
  explainGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '1.5rem',
  },
  explainCard: {
    backgroundColor: 'var(--color-surface-white)',
    border: '1px solid var(--color-neutral-border)',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 4px 12px rgba(11, 34, 72, 0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  explainTitle: {
    fontSize: '1.125rem',
    fontWeight: 700,
    color: 'var(--color-anchor-navy)',
  },
  explainText: {
    fontSize: '0.875rem',
    color: 'var(--color-charcoal-light)',
    lineHeight: '1.5',
  },
};
