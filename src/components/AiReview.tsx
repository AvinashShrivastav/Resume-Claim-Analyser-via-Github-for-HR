import React, { useState } from 'react';
import { Cpu, Sparkles, AlertCircle, Key, ChevronDown, ChevronUp } from 'lucide-react';
import { generateCandidateReport } from '../utils/geminiService';
import type { RecruiterReportJSON } from '../utils/geminiService';
import type { ProfileAnalysis } from '../utils/githubService';

interface AiReviewProps {
  analysis: ProfileAnalysis;
  geminiKey: string;
  onSaveKey: (key: string) => void;
  onSaveReport: (report: RecruiterReportJSON) => void;
}

export const AiReview: React.FC<AiReviewProps> = ({ analysis, geminiKey, onSaveKey, onSaveReport }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<RecruiterReportJSON | null>(analysis.aiReportJson || null);
  const [error, setError] = useState<string>('');
  const [localKey, setLocalKey] = useState('');
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number | null>(0);

  React.useEffect(() => {
    setReport(analysis.aiReportJson || null);
    setError('');
  }, [analysis.aiReportJson, analysis.profile.login]);

  const triggerAudit = async () => {
    if (!geminiKey) return;
    setLoading(true);
    setError('');
    try {
      const generated = await generateCandidateReport(analysis, geminiKey);
      setReport(generated);
      onSaveReport(generated);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate AI recruiter report.');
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

  const getDecisionColor = (decision: RecruiterReportJSON['hiringRecommendation']['decision']) => {
    if (decision === 'Strong Buy') return { text: 'var(--system-green-text)', bg: 'var(--system-green-bg)', border: 'var(--system-green-border)' };
    if (decision === 'Proceed with Technical Phone Screen') return { text: 'var(--system-blue)', bg: 'var(--system-blue-glow)', border: 'rgba(0, 122, 255, 0.25)' };
    if (decision === 'Low Priority - Review Code Samples') return { text: 'var(--system-orange-text)', bg: 'var(--system-orange-bg)', border: 'var(--system-orange-border)' };
    return { text: 'var(--system-red-text)', bg: 'var(--system-red-bg)', border: 'var(--system-red-border)' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Configuration headers */}
      <div className="mac-card text-left" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-system)', paddingBottom: '12px', marginBottom: '16px', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Cpu size={15} className="text-system-blue" />
            <span>AI Recruiter Executive Scorecard</span>
          </h3>
          
          {geminiKey && report && !loading && (
            <button
              onClick={triggerAudit}
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px', height: '28px' }}
              title="Re-run assessment"
            >
              Regenerate Report
            </button>
          )}
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          Unlocks deep evaluation of technical capabilities, integrity verification, and custom technical screening questions compiled by Gemini.
        </p>
      </div>

      {/* Case 1: Key not configured */}
      {!geminiKey && (
        <div className="mac-card text-center" style={{ padding: '32px', maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--system-blue)' }}>
            <Sparkles size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Unlock Structured AI Review</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Analyze candidate coding depth, integrity metrics, and auto-generate tailored code verification questions.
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
          
          <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            Get keys at <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--system-blue)', textDecoration: 'none' }}>Google AI Studio</a>. Saved in browser cache.
          </p>
        </div>
      )}

      {/* Case 2: Key configured but not generated */}
      {geminiKey && !report && !loading && (
        <div className="mac-card text-center" style={{ padding: '32px', maxWidth: '440px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--system-blue)' }}>
            <Sparkles size={20} />
          </div>
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Credentials Loaded</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Click below to send the parsed metrics data to Gemini and compile the structured scorecard review.
            </p>
          </div>
          <button onClick={triggerAudit} className="btn btn-primary" style={{ margin: '0 auto', fontSize: '12px', padding: '6px 14px' }}>
            Run Recruiter Assessment
          </button>
        </div>
      )}

      {/* Case 3: Generating/Loading */}
      {loading && (
        <div className="mac-card text-center" style={{ padding: '48px', maxWidth: '320px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#FFFFFF' }}>
          <div className="relative w-8 h-8 mx-auto" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, border: '2px solid var(--border-system)', borderRadius: '50%' }}></div>
            <div className="animate-spin" style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: 'var(--system-blue)', borderRadius: '50%' }}></div>
          </div>
          <div>
            <h4 className="animate-pulse" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Consulting Gemini AI...</h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Parsing language competencies, grading commit integrity, and drafting custom validation questions...
            </p>
          </div>
        </div>
      )}

      {/* Case 4: API Error */}
      {error && !loading && (
        <div className="mac-card" style={{ padding: '16px', border: '1px solid var(--system-red-border)', backgroundColor: 'var(--system-red-bg)', maxWidth: '480px', margin: '0 auto', display: 'flex', gap: '12px' }}>
          <AlertCircle size={16} className="text-system-red-text" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--system-red-text)', margin: '0 0 4px 0' }}>Scorecard Assembly Failed</p>
            <p style={{ fontSize: '11px', color: 'var(--text-primary)', lineHeight: '1.4', margin: '0 0 10px 0' }}>{error}</p>
            <button onClick={triggerAudit} className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Case 5: Report Ready & Structured UI rendering */}
      {report && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Executive Verdict banner card */}
          {(() => {
            const decColor = getDecisionColor(report.hiringRecommendation.decision);
            return (
              <div 
                className="mac-card text-left" 
                style={{ 
                  padding: '20px', 
                  backgroundColor: decColor.bg, 
                  borderColor: decColor.border, 
                  borderWidth: '1px',
                  borderStyle: 'solid'
                }}
              >
                <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: decColor.text, letterSpacing: '0.05em', display: 'block' }}>
                  Hiring Decision Verdict
                </span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: decColor.text, display: 'block', marginTop: '2px' }}>
                  {report.hiringRecommendation.decision}
                </span>
                <p style={{ fontSize: '12px', color: 'var(--text-primary)', marginTop: '8px', lineHeight: '1.45' }}>
                  {report.hiringRecommendation.reasoning}
                </p>
              </div>
            );
          })()}

          {/* 2-Column Split: Summary and Integrity */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', alignItems: 'stretch' }}>
            
            {/* Executive summary details */}
            <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF' }}>
              <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
                Executive Candidate Summary
              </span>
              <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.5', margin: 0 }}>
                {report.executiveSummary}
              </p>
            </div>

            {/* Contribution integrity audit */}
            <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>
                  Contribution Authenticity Assessment
                </span>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  {report.integrityAssessment.verdict}
                </h4>
              </div>

              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.45', margin: 0 }}>
                {report.integrityAssessment.details}
              </p>

              <div style={{ borderTop: '1px solid var(--border-system)', paddingTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Greenwashing risk:</span>
                <span style={{ 
                  fontSize: '9px', 
                  fontWeight: 600, 
                  padding: '2px 8px', 
                  borderRadius: '4px',
                  color: report.integrityAssessment.greenwashingLevel === 'High' ? 'var(--system-red-text)' : report.integrityAssessment.greenwashingLevel === 'Medium' ? 'var(--system-orange-text)' : 'var(--system-green-text)',
                  backgroundColor: report.integrityAssessment.greenwashingLevel === 'High' ? 'var(--system-red-bg)' : report.integrityAssessment.greenwashingLevel === 'Medium' ? 'var(--system-orange-bg)' : 'var(--system-green-bg)',
                  border: `1px solid ${report.integrityAssessment.greenwashingLevel === 'High' ? 'var(--system-red-border)' : report.integrityAssessment.greenwashingLevel === 'Medium' ? 'var(--system-orange-border)' : 'var(--system-green-border)'}`
                }}>
                  {report.integrityAssessment.greenwashingLevel}
                </span>

                {report.integrityAssessment.flags.map((flag, idx) => (
                  <span key={idx} style={{ fontSize: '9px', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '4px' }}>
                    {flag}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Technical Competencies list layout */}
          <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF' }}>
            <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '14px' }}>
              Audited Core Competencies
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {report.technicalCompetencies.map((comp, idx) => (
                <div key={idx} style={{ 
                  padding: '12px 16px', 
                  border: '1px solid var(--border-system)', 
                  borderRadius: '8px', 
                  backgroundColor: 'var(--bg-main)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <h5 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                      {comp.area}
                    </h5>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {comp.skills.map((skill, sIdx) => (
                        <span key={sIdx} style={{ fontSize: '9px', padding: '1px 6px', backgroundColor: '#FFFFFF', border: '1px solid var(--border-system)', borderRadius: '4px', color: 'var(--system-blue)', fontWeight: 500 }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4', margin: 0 }}>
                    {comp.evidence}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Custom structured interview validation questions */}
          <div className="mac-card text-left" style={{ padding: '20px', backgroundColor: '#FFFFFF' }}>
            <span style={{ fontSize: '9px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'block', marginBottom: '14px' }}>
              Tailored Code Verification Questions
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {report.tailoredQuestions.map((q, idx) => {
                const isOpen = activeQuestionIdx === idx;
                return (
                  <div 
                    key={idx} 
                    style={{ 
                      border: '1px solid var(--border-system)', 
                      borderRadius: '8px', 
                      overflow: 'hidden' 
                    }}
                  >
                    <div 
                      onClick={() => setActiveQuestionIdx(isOpen ? null : idx)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        padding: '12px 14px', 
                        backgroundColor: isOpen ? 'var(--system-gray-bg)' : '#FFFFFF',
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        Target Repo: <span className="text-system-blue" style={{ fontFamily: 'var(--font-mono)' }}>{q.project}</span>
                      </span>
                      <button style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--text-muted)' }}>
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </div>

                    {isOpen && (
                      <div style={{ padding: '14px', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-system)' }}>
                        <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.5', margin: 0, fontStyle: 'italic' }}>
                          "{q.question}"
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
