'use client';

import React, { useState } from 'react';
import { 
  Briefcase, 
  DollarSign, 
  Users, 
  UserPlus, 
  Heart, 
  Apple, 
  Dumbbell, 
  Moon, 
  Activity 
} from 'lucide-react';

// Define the 9 Core Anchors details
interface AnchorConfig {
  id: string;
  name: string;
  colorVar: string;
  icon: React.ComponentType<any>;
}

const ANCHORS: AnchorConfig[] = [
  { id: 'workCareer', name: 'Work / Career', colorVar: 'var(--color-sage)', icon: Briefcase },
  { id: 'financialSecurity', name: 'Financial Security', colorVar: 'var(--color-sage)', icon: DollarSign },
  { id: 'family', name: 'Family', colorVar: 'var(--color-sage)', icon: Users },
  { id: 'friends', name: 'Friends', colorVar: 'var(--color-sage)', icon: UserPlus },
  { id: 'romanticCompanionship', name: 'Romantic', colorVar: 'var(--color-sage)', icon: Heart },
  { id: 'diet', name: 'Diet', colorVar: 'var(--color-sage)', icon: Apple },
  { id: 'exercise', name: 'Exercise', colorVar: 'var(--color-sage)', icon: Dumbbell },
  { id: 'sleep', name: 'Sleep', colorVar: 'var(--color-sage)', icon: Moon },
  { id: 'medicalHealth', name: 'Medical Health', colorVar: 'var(--color-sage)', icon: Activity },
];

interface AnchorWheelProps {
  scores?: Record<string, number>; // Scores 1-10 for each anchor
  onSelectAnchor?: (anchorId: string) => void;
}

export default function AnchorWheel({ 
  scores = {}, 
  onSelectAnchor 
}: AnchorWheelProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // SVG Geometry Constants
  const size = 300;
  const center = size / 2;
  const outerRadius = 120;
  const innerRadius = 45;
  const anglePerSegment = 360 / 9;

  // Helper to calculate polar to cartesian coordinates
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  // Helper to generate path for annular segment
  const getSegmentPath = (
    centerX: number,
    centerY: number,
    innerRad: number,
    outerRad: number,
    startAngle: number,
    endAngle: number
  ) => {
    const startOuter = polarToCartesian(centerX, centerY, outerRad, startAngle);
    const endOuter = polarToCartesian(centerX, centerY, outerRad, endAngle);
    const startInner = polarToCartesian(centerX, centerY, innerRad, startAngle);
    const endInner = polarToCartesian(centerX, centerY, innerRad, endAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      `M ${startOuter.x} ${startOuter.y}`,
      `A ${outerRad} ${outerRad} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y}`,
      `L ${endInner.x} ${endInner.y}`,
      `A ${innerRad} ${innerRad} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y}`,
      'Z'
    ].join(' ');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ overflow: 'visible', cursor: 'pointer' }}
        >
          {/* Inner Central Anchor Indicator */}
          <circle
            cx={center}
            cy={center}
            r={innerRadius - 5}
            fill="var(--color-surface-white)"
            stroke="var(--color-neutral-border)"
            strokeWidth="2"
            style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.05))' }}
          />
          <text
            x={center}
            y={center + 5}
            textAnchor="middle"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '12px',
              fontWeight: 700,
              fill: 'var(--color-charcoal-light)',
            }}
          >
            {hoveredIndex !== null ? ANCHORS[hoveredIndex].name : 'ANCHORED'}
          </text>

          {/* 9 Core Segments */}
          {ANCHORS.map((anchor, index) => {
            const startAngle = index * anglePerSegment;
            const endAngle = (index + 1) * anglePerSegment;
            const score = scores[anchor.id] || 0;

            const isHovered = hoveredIndex === index;
            const currentOuterRad = isHovered ? outerRadius + 8 : outerRadius;
            
            // Generate Path representing segment
            const pathData = getSegmentPath(
              center,
              center,
              innerRadius,
              currentOuterRad,
              startAngle,
              endAngle
            );

            // Compute icon position (mid-angle of segment)
            const midAngle = startAngle + anglePerSegment / 2;
            const iconPos = polarToCartesian(center, center, (innerRadius + outerRadius) / 2, midAngle);
            const Icon = anchor.icon;

            // Compute color opacity based on score
            // If score is 0, desaturated slate grey background
            const fillOpacity = score > 0 ? 0.1 + (score / 10) * 0.9 : 0.05;
            const fillColor = score > 0 ? anchor.colorVar : 'var(--color-charcoal-light)';

            return (
              <g
                key={anchor.id}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => onSelectAnchor?.(anchor.id)}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Segment Sector */}
                <path
                  d={pathData}
                  fill={fillColor}
                  fillOpacity={fillOpacity}
                  stroke="var(--color-surface-white)"
                  strokeWidth="2"
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />

                {/* Score Indicator Dot (Optional: Show if score exists) */}
                {score > 0 && (
                  <circle
                    cx={polarToCartesian(center, center, currentOuterRad - 12, midAngle).x}
                    cy={polarToCartesian(center, center, currentOuterRad - 12, midAngle).y}
                    r="4"
                    fill="var(--color-charcoal)"
                  />
                )}

                {/* Anchor Icon */}
                <g transform={`translate(${iconPos.x - 10}, ${iconPos.y - 10})`}>
                  <Icon
                    size={20}
                    color="var(--color-charcoal)"
                    style={{
                      opacity: isHovered || score > 0 ? 0.9 : 0.4,
                      transition: 'opacity 0.2s ease',
                    }}
                  />
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
