export interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface Repository {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  fork: boolean;
  size: number;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  
  // Audited fields (added dynamically)
  audited: boolean;
  auditError?: string;
  category: 'original-code' | 'fork' | 'docs-config' | 'dummy-suspicious';
  commitCount: number;
  cheatCommitCount: number;
  cheatRatio: number; // 0 to 1
  recentCommits: CommitInfo[];
  detectedLanguages?: Record<string, number>;
  primaryRoleRelevance?: string[];
  confidenceScore?: number;
  summary?: string;
}

export interface CommitInfo {
  sha: string;
  message: string;
  date: string;
  author: string;
  isSuspicious: boolean;
  suspiciousReason?: string;
}

export interface ProfileAnalysis {
  profile: GitHubProfile;
  repos: Repository[];
  integrityScore: number; // 0 - 100
  totalCommitsAudited: number;
  totalCheatCommits: number;
  overallCheatRatio: number;
  repoStats: {
    originalCode: number;
    forks: number;
    docsConfig: number;
    dummySuspicious: number;
  };
  languageMetrics: Record<string, number>; // Language -> percentage weight
  rolesAlignment: Record<string, number>; // Role -> score 0-100
  detectedFlags: string[];
  aiReport?: string;
  aiReportJson?: any;
  devStoryJson?: any;
  resumeValidationJson?: any;
}

// Regex list to detect suspicious "cheat" commit messages
const SUSPICIOUS_MESSAGE_REGEXES = [
  /^update\s+readme(\.md)?$/i,
  /^create\s+readme(\.md)?$/i,
  /^update\s+main(\.txt)?$/i,
  /^update\s+text(\.txt)?$/i,
  /^update\s+(\w+)\.txt$/i,
  /^update(\s+file)?$/i,
  /^patch$/i,
  /^test$/i,
  /^temp$/i,
  /^\.$/i,
  /^a$/i,
  /^fix$/i,
  /^commit$/i,
  /^wip$/i,
  /^done$/i,
  /^changes$/i,
  /^add\s+files$/i,
  /^first\s+commit$/i,
  /^initial\s+commit$/i,
];

// Helper to determine if a commit is suspicious
export function analyzeCommit(message: string): { isSuspicious: boolean; reason?: string } {
  const trimmed = message.trim();
  
  // Rule 1: Empty or extremely short messages
  if (trimmed.length <= 3) {
    return { isSuspicious: true, reason: 'Extremely short message' };
  }
  
  // Rule 2: Matches common green-washing template messages
  for (const regex of SUSPICIOUS_MESSAGE_REGEXES) {
    if (regex.test(trimmed)) {
      return { isSuspicious: true, reason: `Matches green-washing pattern: "${trimmed}"` };
    }
  }
  
  // Rule 3: Very common repetitive placeholder formats like "commit 1", "update 4"
  if (/^(commit|update|add|test|file|run)\s*\d+$/i.test(trimmed)) {
    return { isSuspicious: true, reason: 'Repetitive indexed placeholder' };
  }
  
  return { isSuspicious: false };
}

// Helper: Classify a repository based on profile stats and metadata
export function classifyRepository(repo: Repository, languages: Record<string, number> = {}): Repository['category'] {
  // If it's a fork, classify it immediately as fork
  if (repo.fork) {
    return 'fork';
  }
  
  const repoNameLower = repo.name.toLowerCase();
  
  // Heuristic for dummy/suspicious repositories:
  // - Names containing "test", "practice", "demo", "dummy", "hello-world", "sample", "try" with very small sizes
  // - Size 0 or extremely close to 0 with no language
  const isSuspiciousName = /(test|practice|demo|dummy|sample|hello-world|sandbox|playground|tutorial)/i.test(repoNameLower);
  
  if (repo.size <= 4 && (repo.language === null || isSuspiciousName)) {
    return 'dummy-suspicious';
  }
  
  // Calculate language stats
  const totalLanguageBytes = Object.values(languages).reduce((a, b) => a + b, 0);
  
  // Check if it is a documentation/config repo
  // E.g. 100% Markdown, CSS/HTML only without JS, or only JSON/YAML/TeX configurations
  const docLanguages = ['Markdown', 'TeX', 'Asciidoc', 'Roff', 'JSON', 'YAML', 'TOML', 'HTML', 'CSS'];
  let docBytes = 0;
  let codeBytes = 0;
  
  Object.entries(languages).forEach(([lang, bytes]) => {
    if (docLanguages.includes(lang)) {
      docBytes += bytes;
    } else {
      codeBytes += bytes;
    }
  });
  
  // If no language detected but size > 0, check file name heuristics
  if (totalLanguageBytes > 0) {
    const docRatio = docBytes / totalLanguageBytes;
    if (docRatio > 0.85 || repo.language === 'Markdown') {
      return 'docs-config';
    }
  } else if (repo.language === 'Markdown' || repoNameLower.includes('readme') || repoNameLower.endsWith('-docs')) {
    return 'docs-config';
  }
  
  return 'original-code';
}

// Fetch GitHub profile details
export async function fetchUserProfile(username: string, token?: string): Promise<GitHubProfile> {
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `token ${token}`;
  }
  
  // Handle profile link vs username
  let cleanUsername = username.trim();
  if (cleanUsername.includes('github.com/')) {
    const parts = cleanUsername.split('github.com/');
    cleanUsername = parts[parts.length - 1].split('/')[0];
  }
  
  const response = await fetch(`https://api.github.com/users/${cleanUsername}`, { headers });
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`GitHub user "${cleanUsername}" not found.`);
    }
    if (response.status === 403) {
      throw new Error('API Rate Limit exceeded. Please provide a GitHub Personal Access Token in the settings.');
    }
    throw new Error(`GitHub API error: ${response.statusText}`);
  }
  
  return response.json();
}

// Fetch all public repositories (supporting pagination)
export async function fetchUserRepos(username: string, totalRepos: number, token?: string): Promise<Repository[]> {
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `token ${token}`;
  }
  
  let cleanUsername = username.trim();
  if (cleanUsername.includes('github.com/')) {
    const parts = cleanUsername.split('github.com/');
    cleanUsername = parts[parts.length - 1].split('/')[0];
  }
  
  const repos: Repository[] = [];
  const perPage = 100;
  const pages = Math.ceil(totalRepos / perPage);
  
  for (let page = 1; page <= Math.max(1, pages); page++) {
    const response = await fetch(
      `https://api.github.com/users/${cleanUsername}/repos?per_page=${perPage}&page=${page}&sort=updated`,
      { headers }
    );
    
    if (!response.ok) {
      break;
    }
    
    const data = await response.json();
    if (data.length === 0) break;
    
    // Map initial structure
    data.forEach((r: any) => {
      repos.push({
        id: r.id,
        name: r.name,
        description: r.description,
        html_url: r.html_url,
        fork: r.fork,
        size: r.size,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        language: r.language,
        created_at: r.created_at,
        updated_at: r.updated_at,
        pushed_at: r.pushed_at,
        audited: false,
        category: r.fork ? 'fork' : 'original-code',
        commitCount: 0,
        cheatCommitCount: 0,
        cheatRatio: 0,
        recentCommits: []
      });
    });
    
    if (data.length < perPage) break;
  }
  
  return repos;
}

// Fetch languages breakdown for a repo
export async function fetchRepoLanguages(username: string, repoName: string, token?: string): Promise<Record<string, number>> {
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `token ${token}`;
  }
  
  try {
    const response = await fetch(`https://api.github.com/repos/${username}/${repoName}/languages`, { headers });
    if (!response.ok) return {};
    return await response.json();
  } catch {
    return {};
  }
}

// Fetch commits for audit (capped at recent 25 commits to optimize requests)
export async function fetchRepoCommits(
  username: string,
  repoName: string,
  token?: string
): Promise<CommitInfo[]> {
  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `token ${token}`;
  }
  
  try {
    const response = await fetch(
      `https://api.github.com/repos/${username}/${repoName}/commits?per_page=25`,
      { headers }
    );
    
    if (!response.ok) {
      return [];
    }
    
    const data = await response.json();
    if (!Array.isArray(data)) return [];
    
    return data.map((c: any) => {
      const message = c.commit?.message || '';
      const date = c.commit?.author?.date || '';
      const author = c.commit?.author?.name || c.author?.login || 'Unknown';
      const analysis = analyzeCommit(message);
      return {
        sha: c.sha,
        message,
        date,
        author,
        isSuspicious: analysis.isSuspicious,
        suspiciousReason: analysis.reason
      };
    });
  } catch (error) {
    console.error(`Error fetching commits for ${repoName}:`, error);
    return [];
  }
}

// Audit a specific repository based on fetched languages and commits
export function auditRepository(repo: Repository, commits: CommitInfo[], languages: Record<string, number>): Repository {
  const category = classifyRepository(repo, languages);
  
  let cheatCommitCount = 0;
  // Filter out automated github actions / web-flow commits
  const authorCommits = commits.filter(c => c.author.toLowerCase() !== 'github' && c.author.toLowerCase() !== 'web-flow');
  
  authorCommits.forEach(c => {
    if (c.isSuspicious) cheatCommitCount++;
  });
  
  // Compute cheat ratio
  let cheatRatio = 0;
  if (authorCommits.length > 0) {
    cheatRatio = cheatCommitCount / authorCommits.length;
  }
  
  // If the repository classification is "original-code" but has very high cheat commits, classify as dummy
  let finalCategory = category;
  if (cheatRatio > 0.6 && category === 'original-code' && repo.size < 50) {
    finalCategory = 'dummy-suspicious';
  }

  // 1. Calculate Confidence / Integrity Score (0 - 100)
  let confidenceScore = 100;
  if (repo.fork) {
    confidenceScore = Math.max(15, 70 - Math.round(cheatRatio * 50));
  } else if (finalCategory === 'dummy-suspicious') {
    confidenceScore = Math.max(5, 30 - Math.round(cheatRatio * 25));
  } else if (finalCategory === 'docs-config') {
    confidenceScore = Math.max(15, 60 - Math.round(cheatRatio * 40));
  } else { // original-code
    confidenceScore = 100 - Math.round(cheatRatio * 75);
    if (repo.size < 20) confidenceScore -= 10;
    else if (repo.size < 100) confidenceScore -= 5;
    if (commits.length < 5) confidenceScore -= 10;
    confidenceScore = Math.max(15, confidenceScore);
  }

  // 2. Generate a structured text summary
  let summary = '';
  const sizeStr = repo.size < 1024 ? `${repo.size} KB` : `${(repo.size / 1024).toFixed(1)} MB`;
  const primaryLang = repo.language || 'unspecified language';
  
  if (repo.fork) {
    summary = `A forked codebase written in ${primaryLang}. Iteration log contains ${commits.length} commits with ${cheatCommitCount} low-effort/trivial modifications. Typically used for reference or dependency integrations.`;
  } else if (finalCategory === 'dummy-suspicious') {
    summary = `Suspicious minimal playground. Consists of a very small size (${sizeStr}) and high density of trivial commit updates (${cheatCommitCount} flagged out of ${commits.length} commits). Shows patterns of artificial activity graph filling.`;
  } else if (finalCategory === 'docs-config') {
    summary = `Documentation and structural configurations. Contains mostly Markdown, HTML/CSS, or package setups. Contains ${commits.length} commits with ${cheatCommitCount} trivial adjustments. Shows low active programming logic depth.`;
  } else {
    if (cheatRatio === 0) {
      summary = `An original, high-integrity ${primaryLang} codebase (${sizeStr}). Features ${commits.length} audited commits with zero flagged trivial adjustments. Represents clean programming iteration and active project ownership.`;
    } else {
      const pct = Math.round(cheatRatio * 100);
      summary = `An original ${primaryLang} codebase of ${sizeStr}, containing ${commits.length} commits. Includes ${pct}% low-substance modifications (such as readme edits, white-spaces, or automated templates). Solid base with some minor noise.`;
    }
  }
  
  return {
    ...repo,
    category: finalCategory,
    commitCount: commits.length,
    cheatCommitCount,
    cheatRatio,
    recentCommits: commits,
    detectedLanguages: languages,
    audited: true,
    confidenceScore,
    summary
  };
}

// Calculate role suitability score (0 - 100)
export function calculateRoleSuitability(
  repos: Repository[],
  role: string
): { score: number; strengths: string[]; warnings: string[] } {
  let score = 0;
  const strengths: string[] = [];
  const warnings: string[] = [];
  
  // Map of language categories
  const langCategories: Record<string, string[]> = {
    frontend: ['TypeScript', 'JavaScript', 'HTML', 'CSS', 'Vue', 'Svelte'],
    backend: ['Go', 'Rust', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Shell'],
    mobile: ['Swift', 'Kotlin', 'Dart', 'Objective-C'],
    data: ['Python', 'Jupyter Notebook', 'R', 'Julia'],
    devops: ['Shell', 'HCL', 'Dockerfile', 'YAML']
  };
  
  // Calculate total original repositories of size > 50kb
  const originalCodeRepos = repos.filter(r => r.category === 'original-code');
  const dummyRepos = repos.filter(r => r.category === 'dummy-suspicious');
  
  // Baseline count checks
  if (originalCodeRepos.length === 0) {
    warnings.push('Has zero original code repositories. All projects are forks, documents, or dummy templates.');
    return { score: 5, strengths, warnings };
  }
  
  // Greenwashing flags
  const totalAuditedCommits = repos.reduce((sum, r) => sum + r.commitCount, 0);
  const totalCheatCommits = repos.reduce((sum, r) => sum + r.cheatCommitCount, 0);
  const integrityRatio = totalAuditedCommits > 0 ? (totalAuditedCommits - totalCheatCommits) / totalAuditedCommits : 1;
  
  if (integrityRatio < 0.5) {
    warnings.push(`Extremely low contribution integrity (${Math.round(integrityRatio * 100)}%). Significant contribution inflating (green-washing) detected.`);
  } else if (integrityRatio < 0.75) {
    warnings.push('Moderate commit inflating patterns detected (frequent README/text-only changes).');
  }
  
  if (dummyRepos.length > 5) {
    warnings.push(`High number of dummy/sandbox repositories (${dummyRepos.length}) which fill activity graphs but hold no substance.`);
  }

  // Language frequency across code repositories
  const languageBytes: Record<string, number> = {};
  originalCodeRepos.forEach(r => {
    if (r.detectedLanguages) {
      Object.entries(r.detectedLanguages).forEach(([lang, bytes]) => {
        languageBytes[lang] = (languageBytes[lang] || 0) + bytes;
      });
    } else if (r.language) {
      languageBytes[r.language] = (languageBytes[r.language] || 0) + (r.size * 1024);
    }
  });
  
  const totalBytes = Object.values(languageBytes).reduce((a, b) => a + b, 0);
  
  // Function to get share of specific language group
  const getLanguageShare = (langs: string[]): number => {
    if (totalBytes === 0) return 0;
    const groupBytes = langs.reduce((sum, l) => sum + (languageBytes[l] || 0), 0);
    return groupBytes / totalBytes;
  };
  
  // 1. Scoring logic per Role
  let roleMatchShare = 0;
  
  switch (role) {
    case 'frontend':
      roleMatchShare = getLanguageShare(langCategories.frontend);
      // Extra search for web frameworks in descriptions/configs
      const hasWebFrameworks = originalCodeRepos.some(r => 
        /(react|next|vue|angular|svelte|tailwind|sass|vite|webpack)/i.test(r.description || '') ||
        /(react|next|vue|angular|svelte|tailwind|sass|vite|webpack)/i.test(r.name)
      );
      if (roleMatchShare > 0.4) {
        strengths.push(`Solid language foundations in modern web tech (${Math.round(roleMatchShare * 100)}% TS/JS/HTML/CSS content).`);
      }
      if (hasWebFrameworks) {
        score += 25;
        strengths.push('Active use of frontend frameworks (React/Next/Vue/Tailwind) detected in project descriptions/names.');
      } else if (roleMatchShare > 0.2) {
        warnings.push('Has frontend language activity, but lacks explicit framework references in repos.');
      }
      score += roleMatchShare * 55;
      break;
      
    case 'backend':
      roleMatchShare = getLanguageShare(langCategories.backend);
      const hasBackendFrameworks = originalCodeRepos.some(r => 
        /(express|django|fastapi|spring|flask|gin|nest|graphql|postgres|mysql|redis|docker|api|grpc)/i.test(r.description || '') ||
        /(express|django|fastapi|spring|flask|gin|nest|graphql|postgres|mysql|redis|docker|api|grpc)/i.test(r.name)
      );
      if (roleMatchShare > 0.4) {
        strengths.push(`Strong backend systems coding profile (${Math.round(roleMatchShare * 100)}% backend language distribution).`);
      }
      if (hasBackendFrameworks) {
        score += 25;
        strengths.push('Backend patterns (databases, REST/GraphQL APIs, Docker, Express/Django) found in active codebases.');
      }
      score += roleMatchShare * 55;
      break;
      
    case 'fullstack':
      const feShare = getLanguageShare(langCategories.frontend);
      const beShare = getLanguageShare(langCategories.backend);
      roleMatchShare = Math.min(feShare, beShare) * 2 + Math.max(feShare, beShare) * 0.5; // balances both
      roleMatchShare = Math.min(1, roleMatchShare);
      
      const hasFeFw = originalCodeRepos.some(r => /(react|next|vue|angular|svelte|tailwind|vite)/i.test(r.description || '') || /(react|next|vue|angular|svelte|tailwind|vite)/i.test(r.name));
      const hasBeFw = originalCodeRepos.some(r => /(express|django|fastapi|spring|flask|nest|postgres|mysql|redis|api)/i.test(r.description || '') || /(express|django|fastapi|spring|flask|nest|postgres|mysql|redis|api)/i.test(r.name));
      
      if (feShare > 0.25 && beShare > 0.25) {
        strengths.push(`Good balance of Frontend (${Math.round(feShare * 100)}%) and Backend (${Math.round(beShare * 100)}%) codebase coverage.`);
      } else {
        warnings.push(`Imbalanced fullstack experience (Heavy on ${feShare > beShare ? 'Frontend' : 'Backend'}).`);
      }
      if (hasFeFw && hasBeFw) {
        score += 25;
        strengths.push('Demonstrates building end-to-end fullstack products with modern frontend and backend architectures.');
      }
      score += roleMatchShare * 55;
      break;
      
    case 'mobile':
      roleMatchShare = getLanguageShare(langCategories.mobile);
      const hasMobileFw = originalCodeRepos.some(r => 
        /(flutter|react-native|expo|android|ios|xcode|swiftui|kotlin)/i.test(r.description || '') ||
        /(flutter|react-native|expo|android|ios|xcode|swiftui|kotlin)/i.test(r.name)
      );
      if (roleMatchShare > 0.3 || hasMobileFw) {
        score += 30;
        strengths.push('Explicit mobile app repositories or languages (Swift/Kotlin/Dart) identified.');
      } else {
        warnings.push('Very low or absent mobile native codebase footprint.');
      }
      score += roleMatchShare * 50;
      break;
      
    case 'data':
      roleMatchShare = getLanguageShare(langCategories.data);
      const hasDataFw = originalCodeRepos.some(r => 
        /(pytorch|tensorflow|scikit-learn|numpy|pandas|keras|huggingface|transformers|llama|analytics|nlp|ml|ai)/i.test(r.description || '') ||
        /(pytorch|tensorflow|scikit-learn|numpy|pandas|keras|huggingface|transformers|llama|analytics|nlp|ml|ai)/i.test(r.name)
      );
      if (roleMatchShare > 0.4 || hasDataFw) {
        score += 30;
        strengths.push('Active in Data Science, Machine Learning, or Generative AI stacks.');
      } else {
        warnings.push('No significant evidence of PyTorch/TensorFlow, model training or data processing pipelines.');
      }
      score += roleMatchShare * 50;
      break;
      
    case 'devops':
      roleMatchShare = getLanguageShare(langCategories.devops);
      const hasDevopsFw = originalCodeRepos.some(r => 
        /(terraform|ansible|kubernetes|k8s|github-actions|jenkins|aws|gcp|docker-compose|ci-cd|pipeline)/i.test(r.description || '') ||
        /(terraform|ansible|kubernetes|k8s|github-actions|jenkins|aws|gcp|docker-compose|ci-cd|pipeline)/i.test(r.name)
      );
      if (roleMatchShare > 0.2 || hasDevopsFw) {
        score += 35;
        strengths.push('Active infrastructure-as-code, Docker configuration, or CI/CD pipeline automation.');
      } else {
        warnings.push('No infrastructure configurations, cloud assets, or deployment pipelines discovered in original codebases.');
      }
      score += roleMatchShare * 45;
      break;
  }
  
  // 2. Adjustments based on Repo Quality & Activity
  // Boost for repository stars/popularity (indicates actual public impact)
  const totalStars = originalCodeRepos.reduce((sum, r) => sum + r.stargazers_count, 0);
  if (totalStars > 100) {
    score += 15;
    strengths.push(`High project validation: profile holds ${totalStars} stars across original code repositories.`);
  } else if (totalStars > 10) {
    score += 8;
    strengths.push('Some developer traction: holds popular repositories with community stars.');
  }
  
  // Penalty for low depth (repos with less than 5 commits average)
  const reposWithGoodCommits = originalCodeRepos.filter(r => r.commitCount >= 5);
  const goodRatio = reposWithGoodCommits.length / originalCodeRepos.length;
  if (goodRatio < 0.3) {
    score -= 15;
    warnings.push('Most repositories are skeletal, holding less than 5 commits (lacks iteration depth).');
  } else if (goodRatio > 0.6) {
    score += 5;
    strengths.push('Projects show iterative history (multiple commits per repository, not just single-push files).');
  }
  
  // Severe greenwashing penalty
  if (integrityRatio < 0.4) {
    score -= 30; // heavy hit to suitability for greenwashing
  } else if (integrityRatio < 0.6) {
    score -= 15;
  }
  
  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    strengths: Array.from(new Set(strengths)),
    warnings: Array.from(new Set(warnings))
  };
}

// Complete the full analysis profile aggregation
export function finalizeProfileAnalysis(profile: GitHubProfile, repos: Repository[]): ProfileAnalysis {
  // Stats
  let originalCode = 0;
  let forks = 0;
  let docsConfig = 0;
  let dummySuspicious = 0;
  
  let totalCommitsAudited = 0;
  let totalCheatCommits = 0;
  
  const languageBytes: Record<string, number> = {};
  
  repos.forEach(r => {
    if (!r.audited) return;
    
    totalCommitsAudited += r.commitCount;
    totalCheatCommits += r.cheatCommitCount;
    
    if (r.category === 'original-code') {
      originalCode++;
      // sum language bytes
      if (r.detectedLanguages) {
        Object.entries(r.detectedLanguages).forEach(([lang, bytes]) => {
          languageBytes[lang] = (languageBytes[lang] || 0) + bytes;
        });
      }
    } else if (r.category === 'fork') {
      forks++;
    } else if (r.category === 'docs-config') {
      docsConfig++;
    } else if (r.category === 'dummy-suspicious') {
      dummySuspicious++;
    }
  });
  
  // Language percentages
  const totalBytes = Object.values(languageBytes).reduce((a, b) => a + b, 0);
  const languageMetrics: Record<string, number> = {};
  if (totalBytes > 0) {
    Object.entries(languageBytes).forEach(([lang, bytes]) => {
      languageMetrics[lang] = Math.round((bytes / totalBytes) * 100);
    });
  }
  
  // Integrity Score Calculation
  // Base score 100.
  // 1. Subtract proportion of cheat commits
  const overallCheatRatio = totalCommitsAudited > 0 ? totalCheatCommits / totalCommitsAudited : 0;
  let integrityScore = 100 * (1 - overallCheatRatio);
  
  // 2. Heavy penalty for having too many dummy repositories
  const dummyRatio = repos.length > 0 ? dummySuspicious / repos.length : 0;
  if (dummyRatio > 0.3) {
    integrityScore -= 20;
  } else if (dummyRatio > 0.1) {
    integrityScore -= 10;
  }
  
  // 3. Penalty for empty profiles
  if (repos.length === 0) {
    integrityScore = 100; // clean slate
  }
  
  // Cap at 0-100
  integrityScore = Math.max(0, Math.min(100, Math.round(integrityScore)));
  
  // Flags detection
  const detectedFlags: string[] = [];
  if (overallCheatRatio > 0.4) {
    detectedFlags.push('HIGH_CHEAT_COMMIT_RATIO');
  }
  if (dummyRatio > 0.25) {
    detectedFlags.push('HIGH_DUMMY_REPO_RATIO');
  }
  if (repos.filter(r => r.category === 'original-code').length === 0 && repos.length > 0) {
    detectedFlags.push('NO_ORIGINAL_CODE');
  }
  const ratioForks = repos.length > 0 ? forks / repos.length : 0;
  if (ratioForks > 0.7 && repos.length > 5) {
    detectedFlags.push('FORK_HEAVY_PROFILE');
  }
  
  // Pre-calculate roles suitability
  const roles = ['frontend', 'backend', 'fullstack', 'mobile', 'data', 'devops'];
  const rolesAlignment: Record<string, number> = {};
  roles.forEach(role => {
    rolesAlignment[role] = calculateRoleSuitability(repos, role).score;
  });
  
  return {
    profile,
    repos,
    integrityScore,
    totalCommitsAudited,
    totalCheatCommits,
    overallCheatRatio,
    repoStats: {
      originalCode,
      forks,
      docsConfig,
      dummySuspicious
    },
    languageMetrics,
    rolesAlignment,
    detectedFlags
  };
}
