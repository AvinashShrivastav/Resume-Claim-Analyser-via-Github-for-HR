import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Star, GitFork, ExternalLink, ShieldCheck, AlertTriangle, Terminal as TermIcon, FileText } from 'lucide-react';
import type { Repository } from '../utils/githubService';

interface RepoAuditProps {
  repos: Repository[];
}

export const RepoAudit: React.FC<RepoAuditProps> = ({ repos }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'original-code' | 'fork' | 'docs-config' | 'dummy-suspicious'>('all');
  const [sortBy, setSortBy] = useState<'pushed_at' | 'confidenceScore' | 'commitCount' | 'size'>('pushed_at');
  const [expandedRepoId, setExpandedRepoId] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    if (expandedRepoId === id) {
      setExpandedRepoId(null);
    } else {
      setExpandedRepoId(id);
    }
  };

  const filteredRepos = repos.filter(repo => {
    const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (repo.description && repo.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = categoryFilter === 'all' || repo.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const sortedRepos = [...filteredRepos].sort((a, b) => {
    if (sortBy === 'pushed_at') {
      return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
    }
    if (sortBy === 'confidenceScore') {
      const scoreA = a.confidenceScore ?? (100 - Math.round(a.cheatRatio * 100));
      const scoreB = b.confidenceScore ?? (100 - Math.round(b.cheatRatio * 100));
      return scoreB - scoreA;
    }
    return (b[sortBy] as number) - (a[sortBy] as number);
  });

  const getCategoryBadge = (cat: Repository['category']) => {
    switch (cat) {
      case 'original-code':
        return <span style={{ fontSize: '11px', color: 'var(--system-green-text)', backgroundColor: 'var(--system-green-bg)', border: '1px solid var(--system-green-border)', borderRadius: '4px', padding: '2px 8px', fontWeight: 500 }}>Original</span>;
      case 'fork':
        return <span style={{ fontSize: '11px', color: '#6B21A8', backgroundColor: '#F3E8FF', border: '1px solid #E9D5FF', borderRadius: '4px', padding: '2px 8px', fontWeight: 500 }}>Forked</span>;
      case 'docs-config':
        return <span style={{ fontSize: '11px', color: 'var(--system-blue)', backgroundColor: 'var(--system-blue-glow)', border: '1px solid rgba(0, 122, 255, 0.2)', borderRadius: '4px', padding: '2px 8px', fontWeight: 500 }}>Docs / Config</span>;
      case 'dummy-suspicious':
        return <span style={{ fontSize: '11px', color: 'var(--system-red-text)', backgroundColor: 'var(--system-red-bg)', border: '1px solid var(--system-red-border)', borderRadius: '4px', padding: '2px 8px', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AlertTriangle size={11} />Dummy Sandbox</span>;
    }
  };

  const formatBytes = (kb: number) => {
    if (kb < 1024) return `${kb} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="mac-card animate-fade-in text-left" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', borderBottom: '1px solid var(--border-system)', paddingBottom: '12px', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <ShieldCheck size={15} className="text-system-blue" />
          <span>Repository Integrity Audit Log</span>
        </h3>
      </div>

      {/* Filters bar */}
      <div style={{ display: 'flex', flexDirection: 'row', gap: '12px', marginBottom: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Finder Search */}
        <div style={{ flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            id="input-repo-search"
            placeholder="Search audited repositories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field"
            style={{ paddingLeft: '32px', height: '32px' }}
          />
        </div>

        {/* macOS segmented filter */}
        <div className="segmented-control" style={{ height: '32px', display: 'flex', alignItems: 'center' }}>
          {[
            { id: 'all', label: 'All' },
            { id: 'original-code', label: 'Original' },
            { id: 'fork', label: 'Forks' },
            { id: 'docs-config', label: 'Docs' },
            { id: 'dummy-suspicious', label: 'Dummy' }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => setCategoryFilter(btn.id as any)}
              className={categoryFilter === btn.id ? 'active' : ''}
              style={{ height: '28px', padding: '0 12px', fontSize: '11px' }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>Sort:</span>
          <select
            id="select-repo-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs text-gray-800 outline-none focus:border-system-blue shadow-sm cursor-pointer"
            style={{ height: '32px', padding: '0 8px' }}
          >
            <option value="pushed_at">Recent Pushed</option>
            <option value="confidenceScore">Confidence Score</option>
            <option value="commitCount">Commits Count</option>
            <option value="size">Size</option>
          </select>
        </div>
      </div>

      {/* Repos Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {sortedRepos.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '12px', border: '1px solid var(--border-system)', borderRadius: '10px', backgroundColor: 'var(--bg-main)' }}>
            No repositories matching constraints.
          </div>
        ) : (
          sortedRepos.map(repo => {
            const isExpanded = expandedRepoId === repo.id;
            const datePushed = new Date(repo.pushed_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            });

            const score = repo.confidenceScore ?? (100 - Math.round(repo.cheatRatio * 100));

            return (
              <div 
                key={repo.id}
                style={{
                  border: '1px solid var(--border-system)',
                  borderRadius: '10px',
                  backgroundColor: isExpanded ? 'var(--bg-main)' : '#FFFFFF',
                  borderColor: isExpanded ? 'var(--system-blue)' : 'var(--border-system)',
                  transition: 'all 0.15s ease',
                  overflow: 'hidden'
                }}
              >
                {/* Header row */}
                <div 
                  onClick={() => toggleExpand(repo.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    padding: '12px 16px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    flexWrap: 'wrap'
                  }}
                >
                  {/* Left Column: Score Badge & Repository name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      flexShrink: 0, 
                      width: '44px', 
                      height: '44px', 
                      backgroundColor: '#FFFFFF', 
                      border: '1px solid var(--border-system)', 
                      borderRadius: '8px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                    }}>
                      <span style={{ fontSize: '8px', textTransform: 'uppercase', fontWeight: 600, color: 'var(--text-muted)' }}>Score</span>
                      <span style={{ 
                        fontSize: '12px', 
                        fontWeight: '700', 
                        color: score >= 80 ? 'var(--system-green-text)' : score >= 55 ? 'var(--system-orange-text)' : 'var(--system-red-text)'
                      }}>
                        {score}%
                      </span>
                    </div>

                    <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '13px' }}>{repo.name}</span>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ display: 'inline-flex', color: 'var(--text-muted)' }}
                          className="hover:text-system-blue"
                        >
                          <ExternalLink size={12} />
                        </a>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Pushed {datePushed}</span>
                        <span style={{ fontSize: '11px', color: 'var(--border-system)' }}>•</span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatBytes(repo.size)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Category, Languages, Commits Stats */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '12px', 
                    flexWrap: 'wrap', 
                    justifyContent: 'flex-end', 
                    fontSize: '11px', 
                    flexShrink: 0 
                  }}>
                    {getCategoryBadge(repo.category)}
                    
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-secondary)' }}>
                      {repo.language || 'N/A'}
                    </span>

                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      backgroundColor: '#FFFFFF', 
                      border: '1px solid var(--border-system)', 
                      padding: '2px 6px', 
                      borderRadius: '4px', 
                      color: 'var(--text-secondary)' 
                    }}>
                      <span className="flex items-center gap-0.5" title="Stars"><Star size={11} className="text-amber-500" />{repo.stargazers_count}</span>
                      <span className="flex items-center gap-0.5" title="Forks"><GitFork size={11} />{repo.forks_count}</span>
                    </div>

                    <div style={{ width: '100px', textAlign: 'right' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>{repo.commitCount} commits</span>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', marginTop: '1px' }}>{Math.round(repo.cheatRatio * 100)}% fluff</span>
                    </div>

                    <button style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--text-muted)', display: 'inline-flex' }}>
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* Expandable details */}
                {isExpanded && (
                  <div style={{ padding: '16px', borderTop: '1px solid var(--border-system)', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Description</span>
                      <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                        {repo.description || "No description provided."}
                      </p>
                    </div>

                    {/* Repository summary from rules/API audit */}
                    {repo.summary && (
                      <div style={{ backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', borderRadius: '8px', padding: '12px', display: 'flex', alignItems: 'start', gap: '10px' }}>
                        <FileText size={14} className="text-system-blue" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <div>
                          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '2px' }}>Audit Findings Summary</span>
                          <p style={{ fontSize: '11px', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                            {repo.summary}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Language breakdowns */}
                    {repo.detectedLanguages && Object.keys(repo.detectedLanguages).length > 0 && (
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Language Breakdowns</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {Object.entries(repo.detectedLanguages).map(([lang, bytes]) => (
                            <span key={lang} style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', backgroundColor: 'var(--system-gray-bg)', border: '1px solid var(--border-system)', color: 'var(--text-primary)', borderRadius: '6px', padding: '3px 8px' }}>
                              {lang}: <span style={{ fontWeight: 600 }}>{formatBytes(Math.round(bytes / 1024))}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Commit scan logs in Light Terminal Mockup */}
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Commit Audit Logs (last 25 commits)</span>
                      {repo.recentCommits.length === 0 ? (
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No commits found.</p>
                      ) : (
                        <div className="terminal-card">
                          <div style={{ height: '28px', backgroundColor: '#EFEFEF', display: 'flex', alignItems: 'center', gap: '6px', padding: '0 12px', borderBottom: '1px solid #D1D1D6' }}>
                            <span className="terminal-dot red"></span>
                            <span className="terminal-dot yellow"></span>
                            <span className="terminal-dot green"></span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)', marginLeft: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}><TermIcon size={10} /> commit-integrity-check --repo={repo.name}</span>
                          </div>
                          
                          <div style={{ maxHeight: '220px', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#FFFFFF' }}>
                            {repo.recentCommits.map((com, index) => (
                              <div
                                key={index}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '8px 12px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border-system)',
                                  backgroundColor: com.isSuspicious ? 'var(--system-red-bg)' : 'var(--system-gray-bg)',
                                  borderColor: com.isSuspicious ? 'var(--system-red-border)' : 'var(--border-system)',
                                  gap: '12px'
                                }}
                              >
                                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                                    <span style={{ color: 'var(--system-blue)', fontWeight: 600 }}>{com.sha.substring(0, 7)}</span>
                                    <span>by {com.author}</span>
                                    <span>{new Date(com.date).toLocaleDateString()}</span>
                                  </div>
                                  <p style={{ fontSize: '11px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: '2px 0 0 0' }}>
                                    {com.message}
                                  </p>
                                </div>
                                
                                {com.isSuspicious && (
                                  <span style={{ 
                                    fontSize: '9px', 
                                    color: 'var(--system-red-text)', 
                                    backgroundColor: 'var(--system-red-bg)', 
                                    border: '1px solid var(--system-red-border)', 
                                    borderRadius: '4px', 
                                    padding: '2px 6px', 
                                    fontWeight: 500, 
                                    whiteSpace: 'nowrap',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}>
                                    <AlertTriangle size={9} />
                                    <span>Fluff: {com.suspiciousReason?.replace('Matches green-washing pattern: ', '')}</span>
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
