import React, { useState } from 'react';
import { User, Clock, Sparkles, Key, AlertCircle } from 'lucide-react';
import { generateDeveloperStory } from '../utils/geminiService';
import type { DevStoryJSON } from '../utils/geminiService';
import type { ProfileAnalysis } from '../utils/githubService';

interface DevStoryProps {
  analysis: ProfileAnalysis;
  geminiKey: string;
  onSaveKey: (key: string) => void;
  onSaveStory: (story: DevStoryJSON) => void;
}

export const DevStory: React.FC<DevStoryProps> = ({ analysis, geminiKey, onSaveKey, onSaveStory }) => {
  const [loading, setLoading] = useState(false);
  const [story, setStory] = useState<DevStoryJSON | null>(analysis.devStoryJson || null);
  const [error, setError] = useState<string>('');
  const [localKey, setLocalKey] = useState('');

  React.useEffect(() => {
    setStory(analysis.devStoryJson || null);
    setError('');
  }, [analysis.devStoryJson, analysis.profile.login]);

  const triggerStoryGen = async () => {
    if (!geminiKey) return;
    setLoading(true);
    setError('');
    try {
      const generated = await generateDeveloperStory(analysis, geminiKey);
      setStory(generated);
      onSaveStory(generated);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate Developer Story.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (localKey.trim()) {
      onSaveKey(localKey.trim());
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 1. Header Card */}
      <div className="mac-card text-left" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', borderBottom: '1px solid var(--border-system)', paddingBottom: '12px', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <User size={15} className="text-system-blue" />
            <span>Developer Journey & Persona Profile</span>
          </h3>
          {geminiKey && story && !loading && (
            <button
              onClick={triggerStoryGen}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px', height: '28px' }}
            >
              Regenerate Story
            </button>
          )}
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          Translates commit history, project creation rates, and coding volume into a structured timeline and developer archetype profile.
        </p>
      </div>

      {/* 2. States */}
      
      {/* Case A: Key not configured */}
      {!geminiKey && (
        <div className="mac-card text-center" style={{ padding: '32px', maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--system-blue)' }}>
            <Sparkles size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Unlock Developer Story Timeline</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Compile chronological development milestones, average iteration speeds, and coding behaviors into a visual timeline.
            </p>
          </div>

          <form onSubmit={handleSaveKey} style={{ display: 'flex', gap: '10px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Key size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                placeholder="Paste Gemini API Key..."
                value={localKey}
                onChange={(e) => setLocalKey(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '30px', height: '32px', fontSize: '12px' }}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: '32px', fontSize: '11px', padding: '0 12px' }}>
              Activate
            </button>
          </form>
        </div>
      )}

      {/* Case B: Configured but not run */}
      {geminiKey && !story && !loading && (
        <div className="mac-card text-center" style={{ padding: '32px', maxWidth: '440px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--system-blue)' }}>
            <User size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Timeline Ready to Compile</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Click below to parse the profile codebase metadata and generate a structured developer story.
            </p>
          </div>
          <button onClick={triggerStoryGen} className="btn btn-primary" style={{ margin: '0 auto', fontSize: '12px', padding: '6px 14px' }}>
            Generate Developer Story
          </button>
        </div>
      )}

      {/* Case C: Loading */}
      {loading && (
        <div className="mac-card text-center" style={{ padding: '48px', maxWidth: '320px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div className="relative w-8 h-8 mx-auto" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, border: '2px solid var(--border-system)', borderRadius: '50%' }}></div>
            <div className="animate-spin" style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: 'var(--system-blue)', borderRadius: '50%' }}></div>
          </div>
          <div>
            <h4 className="animate-pulse" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Assembling Developer Story...</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Parsing commit logs, frequency spacing, and narrative timeline milestones...
            </p>
          </div>
        </div>
      )}

      {/* Case D: Error */}
      {error && !loading && (
        <div className="mac-card" style={{ padding: '16px', border: '1px solid var(--system-red-border)', backgroundColor: 'var(--system-red-bg)', maxWidth: '480px', margin: '0 auto', display: 'flex', gap: '12px' }}>
          <AlertCircle size={16} className="text-system-red-text" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--system-red-text)', margin: '0 0 4px 0' }}>Generation Failed</p>
            <p style={{ fontSize: '11px', color: 'var(--text-primary)', lineHeight: '1.4', margin: '0 0 10px 0' }}>{error}</p>
            <button onClick={triggerStoryGen} className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Case E: Story Render */}
      {story && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Timeline & Personality layout split */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'stretch' }}>
            
            {/* Personality archetype card */}
            <div className="mac-card text-left" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FFFFFF' }}>
              <div>
                <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>
                  Developer Archetype
                </span>
                <h4 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--system-blue)', display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 8px 0' }}>
                  <Sparkles size={16} />
                  <span>{story.personalityType}</span>
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.45', margin: 0 }}>
                  {story.personalityDescription}
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border-system)', paddingTop: '12px', marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Maturity profile</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{story.projectMaturity}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Commit habit</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{story.commitMessageStyle}</span>
                </div>
              </div>
            </div>

            {/* Development statistics */}
            <div className="mac-card text-left" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#FFFFFF' }}>
              <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block' }}>
                Development Habits & Spacings
              </span>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '10px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-system)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Account Age Start</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{story.developmentStart}</span>
                </div>
                <div style={{ padding: '10px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-system)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Projects Velocity</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{story.averageProjectsPerMonth} / month</span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-system)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)' }}>Commit frequency details</span>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4', margin: 0 }}>
                  {story.commitFrequencyDetails}
                </p>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                  <Clock size={11} /> {story.commitFrequency}
                </span>
              </div>
            </div>

          </div>

          {/* 3. Narrative Timeline visual panel */}
          <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF' }}>
            <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '16px' }}>
              Chronological Journey Timeline
            </span>

            <div style={{ position: 'relative', paddingLeft: '24px', marginLeft: '12px', borderLeft: '2px solid var(--border-system)' }}>
              {story.narrativeTimeline.map((item, idx) => (
                <div key={idx} style={{ position: 'relative', marginBottom: idx === story.narrativeTimeline.length - 1 ? '0' : '24px' }}>
                  {/* Timeline dot */}
                  <div style={{ 
                    position: 'absolute', 
                    left: '-31px', 
                    top: '2px', 
                    width: '12px', 
                    height: '12px', 
                    borderRadius: '50%', 
                    backgroundColor: '#FFFFFF', 
                    border: '3px solid var(--system-blue)', 
                    boxShadow: '0 0 0 4px #FFFFFF' 
                  }}></div>

                  <div>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--system-blue)', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                      {item.period}
                    </span>
                    <h5 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
                      {item.title}
                    </h5>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.45', margin: 0 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
