import React from 'react';
import type { ProfileAnalysis } from '../utils/githubService';

interface ProfileHeaderProps {
  analysis: ProfileAnalysis;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ analysis }) => {
  const { profile, repoStats, totalCommitsAudited, totalCheatCommits, integrityScore } = analysis;

  const createdDate = new Date(profile.created_at).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

  const getGradeInfo = (score: number) => {
    if (score >= 90) return { grade: 'A+', text: 'Exceptional Integrity', color: 'var(--system-green-text)', desc: 'Consistent code contributions' };
    if (score >= 80) return { grade: 'B', text: 'Good Integrity', color: 'var(--system-green-text)', desc: 'Minor documentation tweaks' };
    if (score >= 70) return { grade: 'C', text: 'Moderate Integrity', color: 'var(--system-orange-text)', desc: 'Frequent documentation commits' };
    if (score >= 55) return { grade: 'D', text: 'Low Integrity', color: 'var(--system-orange-text)', desc: 'High ratio of metadata changes' };
    return { grade: 'F', text: 'Suspicious Activity', color: 'var(--system-red-text)', desc: 'Automated commits detected' };
  };

  const gradeInfo = getGradeInfo(integrityScore);

  return (
    <div className="mac-card animate-fade-in" style={{ padding: '20px', textAlign: 'left' }}>
      
      {/* Top Section: Profile info & circular gauge aligned on one row */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        gap: '24px', 
        paddingBottom: '20px', 
        borderBottom: '1px solid var(--border-system)',
        flexWrap: 'wrap'
      }}>
        
        {/* Profile details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '280px' }}>
          <img
            src={profile.avatar_url}
            alt={profile.name || profile.login}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '12px',
              border: '1px solid var(--border-system)',
              objectFit: 'cover',
              flexShrink: 0
            }}
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {profile.name || profile.login}
              </span>
              <a
                href={profile.html_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '12px', color: 'var(--system-blue)', textDecoration: 'none', fontWeight: 500 }}
              >
                @{profile.login}
              </a>
            </div>
            
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4', marginBottom: '8px' }}>
              {profile.bio || "No biography provided."}
            </p>

            {/* Metadata links */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
              {profile.company && (
                <>
                  <span>{profile.company}</span>
                  <span>•</span>
                </>
              )}
              {profile.location && (
                <>
                  <span>{profile.location}</span>
                  <span>•</span>
                </>
              )}
              <span>{profile.followers} followers</span>
              <span>•</span>
              <span>Joined {createdDate}</span>
              {profile.blog && (
                <>
                  <span>•</span>
                  <a
                    href={profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--system-blue)', textDecoration: 'none' }}
                  >
                    {profile.blog}
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Circular Gauge on the far right */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px', 
          padding: '12px 16px', 
          backgroundColor: 'var(--system-gray-bg)', 
          borderRadius: '10px', 
          border: '1px solid var(--border-system)' 
        }}>
          <div>
            <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>
              Integrity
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
                  strokeDashoffset={`${2 * Math.PI * 23 * (1 - integrityScore / 100)}`}
                  strokeLinecap="round"
                  strokeWidth="4"
                  style={{ stroke: gradeInfo.color }}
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
                {integrityScore}%
              </span>
            </div>
          </div>
          
          <div style={{ borderLeft: '1px solid var(--border-system)', paddingLeft: '12px' }}>
            <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block' }}>
              Rating
            </span>
            <span style={{ fontSize: '18px', fontWeight: '800', color: gradeInfo.color, display: 'block', marginTop: '2px', lineHeight: 1 }}>
              {gradeInfo.grade}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
              {gradeInfo.text}
            </span>
          </div>
        </div>

      </div>

      {/* Bottom Section: Clean grid of 4 metric boxes */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px', 
        marginTop: '16px' 
      }}>
        <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-main)', borderRadius: '10px', border: '1px solid var(--border-system)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 500, letterSpacing: '0.03em', display: 'block', marginBottom: '4px' }}>Total Repositories</span>
          <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>{analysis.repos.length}</span>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
            Original: {repoStats.originalCode} | Forks: {repoStats.forks}
          </span>
        </div>

        <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-main)', borderRadius: '10px', border: '1px solid var(--border-system)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 500, letterSpacing: '0.03em', display: 'block', marginBottom: '4px' }}>Commits Audited</span>
          <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>{totalCommitsAudited}</span>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
            Last 25 commits per repository
          </span>
        </div>

        <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-main)', borderRadius: '10px', border: '1px solid var(--border-system)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 500, letterSpacing: '0.03em', display: 'block', marginBottom: '4px' }}>Trivial Commits</span>
          <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--system-red-text)' }}>{totalCheatCommits}</span>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
            {totalCommitsAudited > 0 ? Math.round((totalCheatCommits / totalCommitsAudited) * 100) : 0}% of commit activity
          </span>
        </div>

        <div style={{ padding: '12px 14px', backgroundColor: 'var(--bg-main)', borderRadius: '10px', border: '1px solid var(--border-system)' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 500, letterSpacing: '0.03em', display: 'block', marginBottom: '4px' }}>Dummy Sandbox Repos</span>
          <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--system-orange-text)' }}>{repoStats.dummySuspicious}</span>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
            Created to fill contribution activity
          </span>
        </div>
      </div>

    </div>
  );
};
