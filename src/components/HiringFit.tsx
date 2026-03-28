import React, { useState, useEffect, useMemo } from 'react';
import { Briefcase, CheckCircle, AlertTriangle, ShieldAlert, Award } from 'lucide-react';
import { calculateRoleSuitability } from '../utils/githubService';
import type { ProfileAnalysis } from '../utils/githubService';

interface HiringFitProps {
  analysis: ProfileAnalysis;
}

export const HiringFit: React.FC<HiringFitProps> = ({ analysis }) => {
  const roles = useMemo(() => [
    { id: 'frontend', name: 'Frontend Engineer' },
    { id: 'backend', name: 'Backend Engineer' },
    { id: 'fullstack', name: 'Fullstack Engineer' },
    { id: 'mobile', name: 'Mobile Developer' },
    { id: 'data', name: 'Data Scientist / AI' },
    { id: 'devops', name: 'DevOps / SRE' }
  ], []);

  const getVerdict = (score: number, integrity: number) => {
    if (integrity < 55) {
      return { 
        text: 'HIGH RISK FLAG', 
        color: 'var(--system-red-text)', 
        bg: 'var(--system-red-bg)', 
        border: 'var(--system-red-border)', 
        desc: 'Candidate profile shows extensive contribution inflating (green-washing). Development activity is artificially generated.' 
      };
    }
    if (score >= 80) {
      return { 
        text: 'STRONG FIT', 
        color: 'var(--system-green-text)', 
        bg: 'var(--system-green-bg)', 
        border: 'var(--system-green-border)', 
        desc: 'Excellent language mastery, repository depth, and contribution authenticity.' 
      };
    }
    if (score >= 60) {
      return { 
        text: 'POTENTIAL MATCH', 
        color: 'var(--system-blue)', 
        bg: 'var(--system-blue-glow)', 
        border: 'rgba(0, 122, 255, 0.3)', 
        desc: 'Good matching tech stack and solid codebase iteration logs.' 
      };
    }
    if (score >= 40) {
      return { 
        text: 'MARGINAL MATCH', 
        color: 'var(--system-orange-text)', 
        bg: 'var(--system-orange-bg)', 
        border: 'var(--system-orange-border)', 
        desc: 'Some technical alignment, but lacks active original project depth.' 
      };
    }
    return { 
      text: 'LOW ALIGNMENT', 
      color: 'var(--text-secondary)', 
      bg: 'var(--system-gray-bg)', 
      border: 'var(--system-gray-border)', 
      desc: 'No significant repository history matching this specialization.' 
    };
  };

  const rolesWithScores = useMemo(() => {
    return roles.map(r => {
      const suitability = calculateRoleSuitability(analysis.repos, r.id);
      return {
        ...r,
        suitability,
        verdict: getVerdict(suitability.score, analysis.integrityScore)
      };
    });
  }, [roles, analysis.repos, analysis.integrityScore]);

  const highestScoringRoleId = useMemo(() => {
    let maxScore = -1;
    let maxId = 'frontend';
    rolesWithScores.forEach(r => {
      if (r.suitability.score > maxScore) {
        maxScore = r.suitability.score;
        maxId = r.id;
      }
    });
    return maxId;
  }, [rolesWithScores]);

  const [selectedRole, setSelectedRole] = useState<string>(highestScoringRoleId);

  useEffect(() => {
    setSelectedRole(highestScoringRoleId);
  }, [highestScoringRoleId]);

  const currentRoleData = useMemo(() => {
    return rolesWithScores.find(r => r.id === selectedRole) || rolesWithScores[0];
  }, [selectedRole, rolesWithScores]);

  const fit = currentRoleData.suitability;
  const verdict = currentRoleData.verdict;

  return (
    <div className="mac-card animate-fade-in text-left">
      <div style={{ borderBottom: '1px solid var(--border-system)', paddingBottom: '12px', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
          <Briefcase size={15} className="text-system-blue" />
          <span>Role Suitability Grid</span>
        </h3>
        <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
          Click a specialization below to inspect technical details and warning indicators
        </p>
      </div>

      {/* Grid of All Role Suitability Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
        {rolesWithScores.map(role => {
          const isSelected = selectedRole === role.id;
          return (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: isSelected ? '1px solid var(--system-blue)' : '1px solid var(--border-system)',
                backgroundColor: isSelected ? '#FFFFFF' : 'var(--bg-main)',
                boxShadow: isSelected ? '0 2px 8px rgba(0, 122, 255, 0.06)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '8px'
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.02em', display: 'block' }}>
                {role.name}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  {role.suitability.score}%
                </span>
                <span
                  style={{
                    fontSize: '8px',
                    fontWeight: 600,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    border: `1px solid ${role.verdict.border}`,
                    backgroundColor: role.verdict.bg,
                    color: role.verdict.color,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em'
                  }}
                >
                  {role.verdict.text.replace(' FIT', '').replace(' MATCH', '')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Details Section for the Selected Role */}
      <div style={{ display: 'flex', flexDirection: 'row', gap: '16px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'stretch' }}>
        {/* Score circular gauge */}
        <div style={{ 
          backgroundColor: '#FFFFFF', 
          border: '1px solid var(--border-system)', 
          borderRadius: '8px', 
          padding: '12px', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          width: '120px', 
          flexShrink: 0 
        }}>
          <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '6px' }}>
            Alignment
          </span>
          <div style={{ position: 'relative', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
              <circle
                cx="28"
                cy="28"
                r="23"
                stroke="#E5E5EA"
                fill="none"
                strokeWidth="4"
              />
              <circle
                cx="28"
                cy="28"
                r="23"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 23}`}
                strokeDashoffset={`${2 * Math.PI * 23 * (1 - fit.score / 100)}`}
                strokeLinecap="round"
                strokeWidth="4"
                style={{ stroke: verdict.color }}
              />
            </svg>
            <span style={{ 
              position: 'absolute', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)', 
              fontSize: '11px', 
              fontWeight: '700', 
              color: 'var(--text-primary)',
              margin: 0,
              padding: 0
            }}>
              {fit.score}%
            </span>
          </div>
        </div>

        {/* Description box */}
        <div
          style={{ 
            backgroundColor: verdict.bg, 
            borderColor: verdict.border, 
            borderRadius: '8px', 
            border: '1px solid',
            padding: '14px',
            flex: 1,
            minWidth: '240px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: verdict.color, letterSpacing: '0.03em' }}>
            Summary ({currentRoleData.name})
          </span>
          <span style={{ fontSize: '16px', fontWeight: '800', color: verdict.color, marginTop: '2px', display: 'block' }}>
            {verdict.text}
          </span>
          <p style={{ fontSize: '11px', color: 'var(--text-primary)', marginTop: '6px', lineHeight: '1.4' }}>
            {verdict.desc}
          </p>
          {analysis.integrityScore < 55 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '9px', color: 'var(--system-red-text)', fontWeight: '600', marginTop: '8px' }}>
              <ShieldAlert size={12} />
              <span>Grid inflation flagged. Suitability indicators may be inflated.</span>
            </div>
          )}
        </div>
      </div>

      {/* Strengths and Warnings lists */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {/* Strengths */}
        <div style={{ backgroundColor: 'var(--system-green-bg)', borderColor: 'var(--system-green-border)', border: '1px solid', borderRadius: '8px', padding: '14px' }}>
          <h4 style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--system-green-text)', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <CheckCircle size={13} />
            <span>Suitability Strengths</span>
          </h4>
          {fit.strengths.length > 0 ? (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {fit.strengths.map((str, idx) => (
                <li key={idx} style={{ fontSize: '11px', color: 'var(--text-primary)', display: 'flex', alignItems: 'start', gap: '6px', lineHeight: '1.4' }}>
                  <span style={{ color: 'var(--system-green-text)', fontWeight: 'bold' }}>•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No matching strengths cataloged.</p>
          )}
        </div>

        {/* Warnings */}
        <div style={{ backgroundColor: 'var(--system-red-bg)', borderColor: 'var(--system-red-border)', border: '1px solid', borderRadius: '8px', padding: '14px' }}>
          <h4 style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--system-red-text)', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <AlertTriangle size={13} />
            <span>Warning Flags & Risks</span>
          </h4>
          {fit.warnings.length > 0 ? (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {fit.warnings.map((warn, idx) => (
                <li key={idx} style={{ fontSize: '11px', color: 'var(--text-primary)', display: 'flex', alignItems: 'start', gap: '6px', lineHeight: '1.4' }}>
                  <span style={{ color: 'var(--system-red-text)', fontWeight: 'bold' }}>•</span>
                  <span>{warn}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ fontSize: '11px', color: 'var(--system-green-text)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Award size={13} />
              <span>Profile iteration matches normal coding patterns. No flags.</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
