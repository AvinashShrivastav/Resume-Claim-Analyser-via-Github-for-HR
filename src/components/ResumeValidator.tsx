import React, { useState } from 'react';
import { ShieldCheck, Upload, Sparkles, Key, AlertCircle, CheckCircle, HelpCircle, FileWarning } from 'lucide-react';
import { validateResumeClaims } from '../utils/geminiService';
import type { ResumeValidationJSON, ResumeClaim } from '../utils/geminiService';
import type { ProfileAnalysis } from '../utils/githubService';

interface ResumeValidatorProps {
  analysis: ProfileAnalysis;
  geminiKey: string;
  onSaveKey: (key: string) => void;
  onSaveValidation: (validation: ResumeValidationJSON) => void;
}

export const ResumeValidator: React.FC<ResumeValidatorProps> = ({ analysis, geminiKey, onSaveKey, onSaveValidation }) => {
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [result, setResult] = useState<ResumeValidationJSON | null>(analysis.resumeValidationJson || null);
  const [error, setError] = useState<string>('');
  const [localKey, setLocalKey] = useState('');
  const [filterVerdict, setFilterVerdict] = useState<'all' | 'Verified' | 'Partially Verified' | 'Unverified - No Evidence' | 'Contradicted'>('all');

  React.useEffect(() => {
    setResult(analysis.resumeValidationJson || null);
    setError('');
  }, [analysis.resumeValidationJson, analysis.profile.login]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setResumeText(text);
      }
    };
    reader.onerror = () => {
      setError('Failed to read upload file.');
    };
    reader.readAsText(file);
  };

  const triggerValidation = async () => {
    if (!geminiKey) return;
    if (!resumeText.trim()) {
      setError('Please paste or upload resume text first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const validation = await validateResumeClaims(resumeText, analysis, geminiKey);
      setResult(validation);
      onSaveValidation(validation);
    } catch (err: any) {
      setError(err?.message || 'Failed to validate resume claims.');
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

  const getVerdictStyles = (verdict: ResumeClaim['verdict']) => {
    switch (verdict) {
      case 'Verified':
        return { text: 'var(--system-green-text)', bg: 'var(--system-green-bg)', border: 'var(--system-green-border)', icon: <CheckCircle size={12} /> };
      case 'Partially Verified':
        return { text: 'var(--system-blue)', bg: 'var(--system-blue-glow)', border: 'rgba(0, 122, 255, 0.25)', icon: <Sparkles size={12} /> };
      case 'Unverified - No Evidence':
        return { text: 'var(--text-secondary)', bg: 'var(--system-gray-bg)', border: 'var(--border-system)', icon: <HelpCircle size={12} /> };
      case 'Contradicted':
        return { text: 'var(--system-red-text)', bg: 'var(--system-red-bg)', border: 'var(--system-red-border)', icon: <FileWarning size={12} /> };
    }
  };

  const filteredClaims = result?.claims.filter(claim => {
    return filterVerdict === 'all' || claim.verdict === filterVerdict;
  }) || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title Header */}
      <div className="mac-card text-left" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-system)', paddingBottom: '12px', marginBottom: '16px', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <ShieldCheck size={15} className="text-system-blue" />
            <span>Resume Technical Claim Validator</span>
          </h3>
          {result && !loading && (
            <button
              onClick={() => {
                setResult(null);
                setResumeText('');
              }}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px', height: '28px' }}
            >
              Scan New Resume
            </button>
          )}
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          Extracts tech stack and optimization metrics claimed on the candidate's resume, cross-referencing them against actual codebase trees, file paths, and commit logs.
        </p>
      </div>

      {/* Case A: API Key required */}
      {!geminiKey && (
        <div className="mac-card text-center" style={{ padding: '32px', maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--system-blue)' }}>
            <ShieldCheck size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Unlock Resume Claim Validation</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Upload resumes to extract technical claims and run automated audits against public repository logs.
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

      {/* Case B: Uploading state */}
      {geminiKey && !result && !loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
          
          {/* File Upload Zone */}
          <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Option 1: Upload Resume Document</h4>
            
            <label 
              style={{
                border: '2px dashed var(--border-system)',
                borderRadius: '8px',
                padding: '24px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--bg-main)',
                transition: 'border-color 0.15s ease'
              }}
              className="hover:border-system-blue"
            >
              <Upload size={24} className="text-gray-400" />
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                <span className="text-system-blue font-bold">Click to browse</span> or drag text/markdown resume files
              </div>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Supports .txt, .md</span>
              <input 
                type="file" 
                accept=".txt,.md" 
                onChange={handleFileUpload} 
                style={{ display: 'none' }} 
              />
            </label>

            {resumeText && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', backgroundColor: 'var(--system-green-bg)', border: '1px solid var(--system-green-border)', borderRadius: '6px', fontSize: '11px', color: 'var(--system-green-text)' }}>
                <CheckCircle size={14} />
                <span>Resume content successfully loaded ({resumeText.length} characters)</span>
              </div>
            )}
          </div>

          {/* Raw Text pasting */}
          <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Option 2: Paste Resume Text</h4>
            
            <textarea
              placeholder="Paste full resume contents here (experience, projects summary, metrics description)..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              style={{
                width: '100%',
                height: '140px',
                border: '1px solid var(--border-system)',
                borderRadius: '8px',
                padding: '10px',
                fontSize: '11px',
                outline: 'none',
                resize: 'none',
                fontFamily: 'sans-serif',
                lineHeight: '1.4'
              }}
              className="focus:border-system-blue"
            />

            <button 
              onClick={triggerValidation}
              disabled={!resumeText.trim()}
              className="btn btn-primary"
              style={{ width: '100%', height: '34px', fontSize: '12px' }}
            >
              Analyze & Cross-Reference Claims
            </button>
          </div>

        </div>
      )}

      {/* Case C: Loading/Analyzing */}
      {loading && (
        <div className="mac-card text-center" style={{ padding: '48px', maxWidth: '360px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div className="relative w-8 h-8 mx-auto" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, border: '2px solid var(--border-system)', borderRadius: '50%' }}></div>
            <div className="animate-spin" style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: 'var(--system-blue)', borderRadius: '50%' }}></div>
          </div>
          <div>
            <h4 className="animate-pulse" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Auditing Resume Claims...</h4>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
              <span>• Extracting resume assertions...</span>
              <span>• Querying repository file list structures...</span>
              <span>• Parsing commit messages for metric indicators...</span>
              <span>• Calculating claim integrity verdicts...</span>
            </div>
          </div>
        </div>
      )}

      {/* Case D: Error */}
      {error && !loading && (
        <div className="mac-card" style={{ padding: '16px', border: '1px solid var(--system-red-border)', backgroundColor: 'var(--system-red-bg)', maxWidth: '480px', margin: '0 auto', display: 'flex', gap: '12px' }}>
          <AlertCircle size={16} className="text-system-red-text" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--system-red-text)', margin: '0 0 4px 0' }}>Validation Blocked</p>
            <p style={{ fontSize: '11px', color: 'var(--text-primary)', lineHeight: '1.4', margin: '0 0 10px 0' }}>{error}</p>
            {result ? (
              <button onClick={() => setError('')} className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }}>Dismiss</button>
            ) : (
              <button onClick={triggerValidation} className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }}>Retry Scan</button>
            )}
          </div>
        </div>
      )}

      {/* Case E: Results Feed display */}
      {result && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Top Score summary dashboard card */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', alignItems: 'stretch' }}>
            
            {/* Score circle */}
            <div className="mac-card text-left" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', backgroundColor: '#FFFFFF' }}>
              <div style={{ position: 'relative', width: '64px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
                  <circle cx="32" cy="32" r="27" stroke="#E5E5EA" fill="none" strokeWidth="4.5" />
                  <circle
                    cx="32"
                    cy="32"
                    r="27"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 27}`}
                    strokeDashoffset={`${2 * Math.PI * 27 * (1 - result.overallResumeScore / 100)}`}
                    strokeLinecap="round"
                    strokeWidth="4.5"
                    style={{ stroke: result.overallResumeScore >= 75 ? 'var(--system-green)' : result.overallResumeScore >= 50 ? 'var(--system-orange)' : 'var(--system-red)' }}
                  />
                </svg>
                <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {result.overallResumeScore}%
                </span>
              </div>

              <div>
                <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Overall Resume Score</span>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: '2px 0 4px 0' }}>
                  {result.overallResumeScore >= 75 ? 'High Authenticity' : result.overallResumeScore >= 50 ? 'Moderate Authenticity' : 'Low Authenticity'}
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.3' }}>
                  Calculated by cross-referencing extracted statements with public repository traces.
                </p>
              </div>
            </div>

            {/* Verdict summary breakdown counters */}
            <div className="mac-card text-left" style={{ padding: '20px', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '8px' }}>Claims Breakdown</span>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
                {[
                  { label: 'Verified', count: result.claims.filter(c => c.verdict === 'Verified').length, color: 'var(--system-green-text)' },
                  { label: 'Partial', count: result.claims.filter(c => c.verdict === 'Partially Verified').length, color: 'var(--system-blue)' },
                  { label: 'Unverified', count: result.claims.filter(c => c.verdict === 'Unverified - No Evidence').length, color: 'var(--text-secondary)' },
                  { label: 'Contradict', count: result.claims.filter(c => c.verdict === 'Contradicted').length, color: 'var(--system-red-text)' }
                ].map((item, idx) => (
                  <div key={idx} style={{ padding: '6px', backgroundColor: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-system)' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: item.color, display: 'block' }}>{item.count}</span>
                    <span style={{ fontSize: '8px', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginTop: '2px' }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Filtering bar control */}
          <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-system)', paddingBottom: '10px', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Claims Audited ({filteredClaims.length} items)
            </span>

            <div className="segmented-control" style={{ display: 'flex', alignItems: 'center', height: '28px' }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'Verified', label: 'Verified' },
                { id: 'Partially Verified', label: 'Partial' },
                { id: 'Unverified - No Evidence', label: 'Unverified' },
                { id: 'Contradicted', label: 'Contradict' }
              ].map(btn => (
                <button
                  key={btn.id}
                  onClick={() => setFilterVerdict(btn.id as any)}
                  className={filterVerdict === btn.id ? 'active' : ''}
                  style={{ height: '24px', padding: '0 10px', fontSize: '10px' }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Claims List display */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredClaims.map((claim) => {
              const styles = getVerdictStyles(claim.verdict);
              return (
                <div 
                  key={claim.id}
                  style={{
                    border: '1px solid var(--border-system)',
                    borderRadius: '8px',
                    backgroundColor: '#FFFFFF',
                    textAlign: 'left',
                    overflow: 'hidden'
                  }}
                >
                  {/* Status Banner */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 14px', backgroundColor: styles.bg, borderBottom: '1px solid var(--border-system)', borderColor: styles.border }}>
                    <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                      Category: {claim.category}
                    </span>
                    <span style={{ fontSize: '10px', fontWeight: 600, color: styles.text, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {styles.icon}
                      <span>{claim.verdict} ({claim.confidenceScore}%)</span>
                    </span>
                  </div>

                  {/* Body Content */}
                  <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px', fontWeight: 500 }}>Resume Claim Statement</span>
                      <p style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-primary)', margin: 0, lineHeight: '1.4' }}>
                        "{claim.statement}"
                      </p>
                    </div>

                    {claim.verificationStrategy && (
                      <div style={{ backgroundColor: 'var(--bg-main)', border: '1px dashed var(--border-system)', borderRadius: '6px', padding: '10px' }}>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px', fontWeight: 500 }}>Targeted Verification Strategy</span>
                        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.4' }}>
                          {claim.verificationStrategy}
                        </p>
                      </div>
                    )}

                    <div style={{ backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-system)', borderRadius: '6px', padding: '10px' }}>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px', fontWeight: 500 }}>Evidence Findings & Verdict</span>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.4' }}>
                        {claim.auditExplanation}
                      </p>
                    </div>

                    {/* Evidence blocks */}
                    {claim.evidenceFound && claim.evidenceFound.length > 0 && (
                      <div>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontWeight: 500 }}>Matching Codebase Footprints</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {claim.evidenceFound.map((ev, evIdx) => (
                            <span key={evIdx} style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '4px' }}>
                              repo: <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ev.repoName}</span> | file: <span style={{ fontWeight: 600, color: 'var(--system-blue)' }}>{ev.filePath}</span> | commits: {ev.commitsCount}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Verification Interview Questions */}
                    <div style={{ borderTop: '1px solid var(--border-system)', paddingTop: '10px', display: 'flex', gap: '8px', alignItems: 'start' }}>
                      <HelpCircle size={14} className="text-system-blue" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'block', marginBottom: '1px', fontWeight: 500 }}>Tailored Challenge Question</span>
                        <p style={{ fontSize: '11px', color: 'var(--text-primary)', margin: 0, lineHeight: '1.45', fontStyle: 'italic' }}>
                          "{claim.suggestedVerificationQuestion}"
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
};
