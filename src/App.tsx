import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Terminal, AlertTriangle, ShieldCheck, RefreshCw, Key, X, ChevronUp, ChevronDown, CheckCircle, Cpu, ArrowRight, Sparkles } from 'lucide-react';
import { ProfileHeader } from './components/ProfileHeader';
import { HiringFit } from './components/HiringFit';
import { RepoAudit } from './components/RepoAudit';
import { Visuals } from './components/Visuals';
import { AiReview } from './components/AiReview';
import { CommitGrid } from './components/CommitGrid';
import { DevStory } from './components/DevStory';
import { ResumeValidator } from './components/ResumeValidator';

import {
  fetchUserProfile,
  fetchUserRepos,
  fetchRepoCommits,
  fetchRepoLanguages,
  auditRepository,
  finalizeProfileAnalysis
} from './utils/githubService';
import type { Repository, ProfileAnalysis } from './utils/githubService';
import { mockDemoAnalysis } from './utils/demoData';

interface RecentProfile {
  username: string;
  name: string;
  avatarUrl: string;
  integrityScore: number;
  timestamp: number;
}

function App() {
  const [usernameInput, setUsernameInput] = useState('vinitvijal');
  const [githubToken, setGithubToken] = useState(() => localStorage.getItem('gitaudit_github_token') || '');
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('gitaudit_gemini_key') || '');
  
  // Loading & Progress States
  const [isFetchingInitial, setIsFetchingInitial] = useState(false);
  const [isQueueRunning, setIsQueueRunning] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [totalQueueCount, setTotalQueueCount] = useState(0);
  
  // Data States
  const [analysis, setAnalysis] = useState<ProfileAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'repos' | 'ai' | 'story' | 'resume'>('overview');
  const [isFromCache, setIsFromCache] = useState(false);
  const [cacheTimestamp, setCacheTimestamp] = useState<number | null>(null);

  // Recent profiles list
  const [recentProfiles, setRecentProfiles] = useState<RecentProfile[]>(() => {
    try {
      const data = localStorage.getItem('gitaudit_recent_profiles');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  });

  // Settings visibility
  const [showSettings, setShowSettings] = useState(false);

  // Rate Limit Status
  const [rateLimit, setRateLimit] = useState<{ limit: number; remaining: number } | null>(null);

  // References for mutable queue state in loop
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeReposRef = useRef<Repository[]>([]);

  // Fetch Rate Limit details on mount
  useEffect(() => {
    fetchRateLimit();
  }, [githubToken]);

  const fetchRateLimit = async () => {
    try {
      const headers: HeadersInit = {};
      if (githubToken) {
        headers['Authorization'] = `token ${githubToken}`;
      }
      const res = await fetch('https://api.github.com/rate_limit', { headers });
      if (res.ok) {
        const data = await res.json();
        setRateLimit({
          limit: data.rate.limit,
          remaining: data.rate.remaining
        });
      }
    } catch (e) {
      console.error('Error fetching rate limit status:', e);
    }
  };

  const handleSaveCredentials = (token: string, key: string) => {
    setGithubToken(token);
    setGeminiKey(key);
    localStorage.setItem('gitaudit_github_token', token);
    localStorage.setItem('gitaudit_gemini_key', key);
    setErrorMsg('');
    fetchRateLimit();
  };

  const handleSaveGeminiKey = (key: string) => {
    setGeminiKey(key);
    localStorage.setItem('gitaudit_gemini_key', key);
  };

  const handleSaveAiReportJson = (report: any) => {
    if (analysis) {
      const updated = { ...analysis, aiReportJson: report };
      setAnalysis(updated);
      cacheAnalysis(updated);
    }
  };

  const handleSaveDevStoryJson = (story: any) => {
    if (analysis) {
      const updated = { ...analysis, devStoryJson: story };
      setAnalysis(updated);
      cacheAnalysis(updated);
    }
  };

  const handleSaveResumeValidationJson = (validation: any) => {
    if (analysis) {
      const updated = { ...analysis, resumeValidationJson: validation };
      setAnalysis(updated);
      cacheAnalysis(updated);
    }
  };

  // Helper: Save fully parsed analysis to localStorage cache
  const cacheAnalysis = (finalAnalysis: ProfileAnalysis) => {
    const username = finalAnalysis.profile.login.toLowerCase();
    if (username === "alexrivera") return; // Don't cache demo data in API cache
    const cacheObject = {
      timestamp: Date.now(),
      analysis: finalAnalysis
    };
    
    try {
      localStorage.setItem(`gitaudit_cache_${username}`, JSON.stringify(cacheObject));
      
      // Update recent history
      const updatedRecent: RecentProfile[] = [
        {
          username: finalAnalysis.profile.login,
          name: finalAnalysis.profile.name || finalAnalysis.profile.login,
          avatarUrl: finalAnalysis.profile.avatar_url,
          integrityScore: finalAnalysis.integrityScore,
          timestamp: Date.now()
        },
        ...recentProfiles.filter(p => p.username.toLowerCase() !== username)
      ].slice(0, 8); // limit to 8 profiles

      setRecentProfiles(updatedRecent);
      localStorage.setItem('gitaudit_recent_profiles', JSON.stringify(updatedRecent));
    } catch (e) {
      console.warn('LocalStorage cache failed:', e);
    }
  };

  // Trigger analysis for a candidate
  const handleStartAnalysis = async (e: React.FormEvent | null, forceRefresh = false, searchUser?: string) => {
    if (e) e.preventDefault();
    
    const targetUser = (searchUser || usernameInput).trim();
    if (!targetUser) return;

    const cleanUsername = targetUser.includes('github.com/')
      ? targetUser.split('github.com/').pop()?.split('/')[0] || targetUser
      : targetUser;

    // Reset previous states
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setErrorMsg('');
    setIsFromCache(false);
    setCacheTimestamp(null);
    setIsFetchingInitial(true);
    setProgressMsg('Querying GitHub profile API...');
    setProgressPercent(5);
    setIsQueueRunning(false);

    // Caching check
    if (!forceRefresh) {
      try {
        const cachedString = localStorage.getItem(`gitaudit_cache_${cleanUsername.toLowerCase()}`);
        if (cachedString) {
          const cached = JSON.parse(cachedString);
          setAnalysis(cached.analysis);
          setIsFromCache(true);
          setCacheTimestamp(cached.timestamp);
          setIsFetchingInitial(false);
          setProgressPercent(100);
          setProgressMsg('Loaded profile from local cache.');
          return;
        }
      } catch (err) {
        console.warn('Failed to parse cached profile:', err);
      }
    }

    // Standard API flow
    try {
      // 1. Fetch user Profile
      const profile = await fetchUserProfile(cleanUsername, githubToken);
      
      // 2. Fetch all public repos
      setProgressMsg(`Found ${profile.public_repos} repositories. Fetching list...`);
      setProgressPercent(15);
      const repos = await fetchUserRepos(profile.login, profile.public_repos, githubToken);
      
      if (repos.length === 0) {
        setIsFetchingInitial(false);
        throw new Error('This user has no public repositories to audit.');
      }

      activeReposRef.current = repos;
      
      // Initial skeleton
      const initialAnalysis = finalizeProfileAnalysis(profile, repos);
      setAnalysis(initialAnalysis);
      setIsFetchingInitial(false);
      
      // 3. Start Background Audit Queue
      await startBackgroundAudit(profile, repos);
      
    } catch (err: any) {
      console.error(err);
      setIsFetchingInitial(false);
      setErrorMsg(err.message || 'An unexpected error occurred.');
    }
  };

  // Background audit queue loop to scan each repo sequentially
  const startBackgroundAudit = async (profile: any, repos: Repository[]) => {
    setIsQueueRunning(true);
    setTotalQueueCount(repos.length);
    setCurrentQueueIndex(0);
    setProgressPercent(20);

    const signal = abortControllerRef.current?.signal;
    const sortedAuditingList = [...repos].sort(
      (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
    );

    let currentAnalysis: ProfileAnalysis | null = null;

    for (let i = 0; i < sortedAuditingList.length; i++) {
      if (signal?.aborted) break;

      const repo = sortedAuditingList[i];
      setCurrentQueueIndex(i + 1);
      setProgressMsg(`Auditing repository (${i + 1}/${sortedAuditingList.length}): ${repo.name}...`);
      
      const pct = Math.round(20 + (i / sortedAuditingList.length) * 80);
      setProgressPercent(pct);

      try {
        const [languages, commits] = await Promise.all([
          fetchRepoLanguages(profile.login, repo.name, githubToken),
          fetchRepoCommits(profile.login, repo.name, githubToken)
        ]);

        if (signal?.aborted) break;

        const auditedRepo = auditRepository(repo, commits, languages);

        activeReposRef.current = activeReposRef.current.map(r => 
          r.id === repo.id ? auditedRepo : r
        );

        const updatedAnalysis = finalizeProfileAnalysis(profile, activeReposRef.current);
        setAnalysis(updatedAnalysis);
        currentAnalysis = updatedAnalysis;

        if (i % 5 === 0) {
          fetchRateLimit();
        }

        await new Promise((resolve) => setTimeout(resolve, 100));

      } catch (err: any) {
        console.error(`Failed to audit ${repo.name}:`, err);
        const errorRepo = {
          ...repo,
          audited: true,
          auditError: err.message || 'Fetch failed',
          category: repo.fork ? 'fork' : 'original-code' as any,
          commitCount: 0,
          cheatCommitCount: 0,
          cheatRatio: 0,
          recentCommits: []
        };
        activeReposRef.current = activeReposRef.current.map(r => r.id === repo.id ? errorRepo : r);
      }
    }

    if (!signal?.aborted) {
      setProgressPercent(100);
      setIsQueueRunning(false);
      setProgressMsg('GitHub Profile Integrity Audit complete!');
      
      // Save final result to local cache
      if (currentAnalysis) {
        cacheAnalysis(currentAnalysis);
      }
      fetchRateLimit();
    }
  };

  const handleCancelAudit = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsQueueRunning(false);
    setProgressMsg('Audit paused.');
  };

  const handleSelectRecentProfile = (username: string) => {
    setUsernameInput(username);
    handleStartAnalysis(null, false, username);
  };

  const handleStartDemo = () => {
    setErrorMsg('');
    setIsFromCache(true);
    setCacheTimestamp(Date.now() - 3600000);
    setAnalysis(mockDemoAnalysis);
    setActiveTab('overview');
  };

  const handleReset = () => {
    setAnalysis(null);
    setUsernameInput('');
    setErrorMsg('');
  };

  // ==========================================
  // VIEW 1: LANDING PAGE PHASE (LIGHT MODE)
  // ==========================================
  if (!analysis && !isFetchingInitial && !errorMsg) {
    return (
      <div className="w-full min-h-screen overflow-y-auto flex flex-col justify-between px-6 py-12 md:py-16 text-center max-w-5xl mx-auto">
        <div className="my-auto space-y-12">
          {/* Landing Brand Header */}
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white border border-gray-200 p-3.5 rounded-2xl text-system-blue inline-flex shadow-sm mb-2">
              <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900">
              GitHub Profile <span className="text-system-blue">Integrity Scan</span>
            </h1>
            <p className="text-sm text-gray-500 max-w-xl mx-auto leading-relaxed">
              Detect contribution grid green-washing, filter sandbox repositories, and audit candidate code depth instantly for professional recruitment.
            </p>
          </div>

          {/* Central macOS Spotlight-like Input Form */}
          <div className="max-w-xl mx-auto p-1.5 bg-white border border-gray-300 rounded-xl shadow-md animate-fade-in space-y-4">
            <form onSubmit={handleStartAnalysis} className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  id="input-username"
                  placeholder="Enter GitHub Username or Profile Link..."
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="input-field pl-10 pr-8 py-2.5 text-sm"
                  required
                />
                {usernameInput && (
                  <button
                    type="button"
                    onClick={() => setUsernameInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-705 border-0 p-0 bg-transparent"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <button
                type="submit"
                id="btn-analyze"
                className="btn btn-primary px-5 py-2.5 shrink-0"
              >
                <span>Audit Profile</span>
                <ArrowRight size={14} />
              </button>
            </form>
            
            <div className="flex items-center justify-between px-2.5 text-xs text-gray-500 border-t border-gray-150 pt-2.5">
              <span>No token required for basic audits.</span>
              <button 
                onClick={handleStartDemo}
                className="text-system-blue hover:underline bg-transparent border-0 p-0 font-bold flex items-center gap-1"
              >
                <span>Try Demo Profile</span>
                <Sparkles size={11} />
              </button>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left max-w-4xl mx-auto">
            <div className="mac-card p-5 space-y-2.5">
              <div className="bg-gray-100 border border-gray-200 rounded-lg p-2 text-system-blue w-fit">
                <Terminal size={16} />
              </div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-0">Trivial Commit Scans</h3>
              <p className="text-xs text-gray-550 leading-relaxed">
                Scans the last 25 commits per repository using regex rules to filter low-effort grid-filler activity.
              </p>
            </div>

            <div className="mac-card p-5 space-y-2.5">
              <div className="bg-system-green-bg border border-system-green-border rounded-lg p-2 text-system-green-text w-fit">
                <CheckCircle size={16} />
              </div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-0">Role Alignment Matrix</h3>
              <p className="text-xs text-gray-550 leading-relaxed">
                Aggregates language byte volumes and codebase characteristics to align candidate depth with target careers.
              </p>
            </div>

            <div className="mac-card p-5 space-y-2.5">
              <div className="bg-system-orange-bg border border-system-orange-border rounded-lg p-2 text-system-orange-text w-fit">
                <Cpu size={16} />
              </div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-0">AI Recruiter Assessment</h3>
              <p className="text-xs text-gray-550 leading-relaxed">
                Drafts structured audit verdicts and custom challenge questions based directly on verified codebase history.
              </p>
            </div>
          </div>

          {/* Credentials Setup */}
          <div className="max-w-xl mx-auto">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-xs text-gray-500 hover:text-gray-700 bg-transparent border-0 p-0 font-semibold flex items-center gap-1.5 mx-auto transition-all"
            >
              <Key size={12} />
              <span>Configure API Credentials (Increases scan limit and unlocks AI review)</span>
              {showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            {showSettings && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 mt-4 space-y-4 text-left animate-fade-in shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">GitHub Token</label>
                    <input
                      type="password"
                      value={githubToken}
                      onChange={(e) => handleSaveCredentials(e.target.value, geminiKey)}
                      placeholder="ghp_xxxx..."
                      className="input-field text-xs py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Gemini Key</label>
                    <input
                      type="password"
                      value={geminiKey}
                      onChange={(e) => handleSaveCredentials(githubToken, e.target.value)}
                      placeholder="AIzaSy..."
                      className="input-field text-xs py-2"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recent Searches */}
          {recentProfiles.length > 0 && (
            <div className="max-w-xl mx-auto space-y-3.5 border-t border-gray-150 pt-8">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Recently Audited Candidates</span>
              <div className="flex flex-wrap justify-center gap-2">
                {recentProfiles.map(p => (
                  <button
                    key={p.username}
                    onClick={() => handleSelectRecentProfile(p.username)}
                    className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl px-3 py-1.5 text-xs text-gray-800 transition-all font-semibold shadow-sm"
                  >
                    <img src={p.avatarUrl} alt={p.name} className="w-5 h-5 rounded-full object-cover border border-gray-200" />
                    <span>{p.name}</span>
                    <span className="text-[10px] text-gray-500 font-mono">({p.integrityScore}%)</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="text-[10px] text-gray-400 pt-8 shrink-0">
          GitAudit Integrity Scan Service. Data cached locally in browser database.
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: DASHBOARD / RESULTS PHASE (LIGHT MODE)
  // ==========================================
  return (
    <>
      {/* LEFT SIDEBAR: History & API states */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="bg-white p-2 rounded-xl text-system-blue flex shrink-0 border border-gray-200 shadow-sm">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
            </svg>
          </div>
          <div className="text-left">
            <h1 className="sidebar-logo-title" onClick={handleReset} style={{ cursor: 'pointer' }}>GitAudit</h1>
            <span className="sidebar-logo-subtitle">Integrity Scan</span>
          </div>
        </div>

        {/* Audit new profile from sidebar */}
        <form onSubmit={handleStartAnalysis} className="space-y-2 mb-6 text-left">
          <label htmlFor="sidebar-username" className="sidebar-label">Audit Candidate</label>
          <div className="relative">
            <input
              type="text"
              id="sidebar-username"
              placeholder="Username..."
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="input-field pr-8 text-xs py-1.5"
              required
            />
            {usernameInput && (
              <button
                type="button"
                onClick={() => setUsernameInput('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-650 border-0 p-0 bg-transparent"
              >
                <X size={12} />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isFetchingInitial}
            className="btn btn-primary w-full py-1.5 justify-center text-xs"
          >
            {isFetchingInitial ? (
              <>
                <Loader2 size={12} className="animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Search size={12} />
                <span>Audit Profile</span>
              </>
            )}
          </button>
        </form>

        {/* Collapsible settings details */}
        <div className="border-t border-gray-300 pt-4 mb-4 text-left">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="btn btn-secondary w-full text-xs py-1.5 justify-between"
          >
            <span className="flex items-center gap-2">
              <Key size={12} className="text-gray-550" />
              <span>API Credentials</span>
            </span>
            <span className="text-gray-450">{showSettings ? <ChevronUp size={12} /> : <ChevronDown size={12} />}</span>
          </button>

          {showSettings && (
            <div className="bg-white border border-gray-250 rounded-xl p-3.5 mt-2 space-y-3 text-left animate-fade-in text-[10px] shadow-sm">
              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>GitHub Token</span>
                  <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-system-blue lowercase font-normal hover:underline">Get Token</a>
                </label>
                <input
                  type="password"
                  value={githubToken}
                  onChange={(e) => handleSaveCredentials(e.target.value, geminiKey)}
                  placeholder="ghp_xxxx..."
                  className="input-field text-xs py-1"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Gemini API Key</span>
                  <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-system-blue lowercase font-normal hover:underline">Get Key</a>
                </label>
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => handleSaveCredentials(githubToken, e.target.value)}
                  placeholder="AIzaSy..."
                  className="input-field text-xs py-1"
                />
              </div>
            </div>
          )}
        </div>

        {/* Recently Audited List */}
        <div className="flex-1 flex flex-col min-h-0 border-t border-gray-300 pt-4 text-left">
          <span className="sidebar-label px-1 mb-2">Recently Audited ({recentProfiles.length})</span>
          <div className="flex-1 overflow-y-auto min-h-0">
            {recentProfiles.length === 0 ? (
              <p className="text-xs text-gray-500 italic px-2 pt-2">No audits cached yet.</p>
            ) : (
              <ul className="sidebar-list">
                {recentProfiles.map(p => (
                  <li
                    key={p.username}
                    onClick={() => handleSelectRecentProfile(p.username)}
                    className={`sidebar-list-item ${analysis?.profile.login.toLowerCase() === p.username.toLowerCase() ? 'active' : ''}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={p.avatarUrl} alt={p.name} className="w-5 h-5 rounded-full object-cover border border-gray-200" />
                      <div className="truncate">
                        <div className="font-semibold truncate leading-none mb-1 text-gray-800">{p.name}</div>
                        <div className="text-[10px] opacity-75 font-mono">integrity: {p.integrityScore}%</div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Rate limit status details at the bottom */}
        {rateLimit && (
          <div className="border-t border-gray-350 pt-3.5 text-xs text-gray-500 text-left leading-normal shrink-0 mt-4">
            <div className="flex justify-between items-center">
              <span>GitHub API Remaining</span>
              <span className="font-mono bg-white border border-gray-300 px-2 py-0.5 rounded text-gray-850 font-bold shadow-sm">{rateLimit.remaining} / {rateLimit.limit}</span>
            </div>
            {!githubToken && (
              <div className="text-[10px] text-system-orange-text font-bold mt-2 leading-normal flex items-start gap-1">
                <AlertTriangle size={11} className="shrink-0 mt-0.5" />
                <span>Public limit 60/hr. Paste GitHub Token to increase.</span>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* MAIN CONTAINER WINDOW */}
      <main className="main-window">
        {/* Top Header Toolbar */}
        <header>
          <div className="text-left">
            <h2 className="text-base font-bold text-gray-800 mb-0 flex items-center gap-2.5">
              {analysis ? (
                <>
                  <button 
                    onClick={handleReset}
                    className="text-xs text-gray-500 hover:text-gray-800 p-0 bg-transparent border-0 font-semibold"
                  >
                    Home
                  </button>
                  <span className="text-gray-350 font-normal">/</span>
                  <span>Results for</span>
                  <span className="text-system-blue">{analysis.profile.name || analysis.profile.login}</span>
                </>
              ) : (
                <span>GitHub Profile Analyzer</span>
              )}
            </h2>
            {analysis && (
              <div className="flex items-center gap-2 mt-0.5">
                {isFromCache && cacheTimestamp && (
                  <span className="text-xs text-system-green-text font-bold flex items-center gap-1">
                    <ShieldCheck size={12} />
                    <span>Loaded from local cache ({new Date(cacheTimestamp).toLocaleTimeString()})</span>
                  </span>
                )}
                {isFromCache && analysis.profile.login !== "alexrivera" && (
                  <button
                    onClick={() => handleStartAnalysis(null, true)}
                    disabled={isFetchingInitial || isQueueRunning}
                    className="text-[10px] text-system-blue hover:underline p-0 bg-transparent border-0 font-bold flex items-center gap-0.5 ml-1.5"
                  >
                    <RefreshCw size={10} />
                    <span>Force Refresh API Scan</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Segmented Control tabs */}
          {analysis && (
            <div className="segmented-control">
              <button
                className={activeTab === 'overview' ? 'active' : ''}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                className={activeTab === 'repos' ? 'active' : ''}
                onClick={() => setActiveTab('repos')}
              >
                Audited Repos ({analysis.repos.length})
              </button>
              <button
                className={activeTab === 'ai' ? 'active' : ''}
                onClick={() => setActiveTab('ai')}
              >
                AI Recruiter Review
              </button>
              <button
                className={activeTab === 'story' ? 'active' : ''}
                onClick={() => setActiveTab('story')}
              >
                Developer Story
              </button>
              <button
                className={activeTab === 'resume' ? 'active' : ''}
                onClick={() => setActiveTab('resume')}
              >
                Resume Validator
              </button>
            </div>
          )}
        </header>

        {/* Scrollable Workspace Panel */}
        <div className="main-content-scrollable">
          {/* Scanning / Loading Progress Card */}
          {(isFetchingInitial || isQueueRunning) && (
            <div className="mac-card text-center max-w-xl mx-auto border-gray-200 p-6 py-8 mb-6 bg-white">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-system-blue uppercase tracking-wider flex items-center gap-2">
                  <Terminal size={14} />
                  <span>{isFetchingInitial ? 'Querying Candidate Metadata' : `Auditing Repos (${currentQueueIndex}/${totalQueueCount})`}</span>
                </span>
                <span className="text-xs font-mono font-bold text-gray-500">{progressPercent}%</span>
              </div>
              
              {/* macOS Progress Bar */}
              <div className="h-2 w-full bg-gray-200 border border-gray-300/40 rounded-full overflow-hidden mb-4 shadow-inner">
                <div
                  className="h-full bg-system-blue transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-gray-500 text-left font-mono truncate max-w-md">
                  {progressMsg}
                </p>
                {isQueueRunning && (
                  <button
                    onClick={handleCancelAudit}
                    className="btn btn-secondary py-1 px-3 text-[10px] shrink-0 text-system-red border-system-red-border hover:bg-system-red-bg"
                  >
                    Pause Scan
                  </button>
                )}
              </div>
            </div>
          )}

          {/* API errors alert */}
          {errorMsg && (
            <div className="bg-system-red-bg border border-system-red-border rounded-xl p-4.5 text-center max-w-md mx-auto mb-8 animate-fade-in flex flex-col items-center gap-2">
              <AlertTriangle className="text-system-red" size={24} />
              <div>
                <h4 className="text-sm font-bold text-system-red-text">Scan Blocked</h4>
                <p className="text-xs text-gray-700 mt-1 leading-normal">{errorMsg}</p>
              </div>
              <button onClick={handleReset} className="btn btn-secondary text-xs py-1.5 px-3.5 mt-2">Return Home</button>
            </div>
          )}

          {/* Results Workspace panel */}
          {analysis && !isFetchingInitial && !errorMsg && (
            <div className="space-y-6">
              
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Profile Info Header */}
                  <ProfileHeader analysis={analysis} />

                  {/* Commit Activity Integrity Heatmap */}
                  <CommitGrid repos={analysis.repos} />

                  {/* 2-Column Dashboard Grid */}
                  <div className="grid grid-cols-1 lg-grid-cols-3 gap-6 items-start">
                    <div className="lg-col-span-2">
                      <HiringFit analysis={analysis} />
                    </div>
                    <div>
                      <Visuals analysis={analysis} />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'repos' && (
                <div className="animate-fade-in">
                  <RepoAudit repos={analysis.repos} />
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="animate-fade-in">
                  <AiReview
                    analysis={analysis}
                    geminiKey={geminiKey}
                    onSaveKey={handleSaveGeminiKey}
                    onSaveReport={handleSaveAiReportJson}
                  />
                </div>
              )}

              {activeTab === 'story' && (
                <div className="animate-fade-in">
                  <DevStory
                    analysis={analysis}
                    geminiKey={geminiKey}
                    onSaveKey={handleSaveGeminiKey}
                    onSaveStory={handleSaveDevStoryJson}
                  />
                </div>
              )}

              {activeTab === 'resume' && (
                <div className="animate-fade-in">
                  <ResumeValidator
                    analysis={analysis}
                    geminiKey={geminiKey}
                    onSaveKey={handleSaveGeminiKey}
                    onSaveValidation={handleSaveResumeValidationJson}
                  />
                </div>
              )}

            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default App;
