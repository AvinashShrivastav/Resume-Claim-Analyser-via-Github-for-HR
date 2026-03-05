import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ProfileAnalysis } from './githubService';

export interface RecruiterReportJSON {
  executiveSummary: string;
  integrityAssessment: {
    verdict: string;
    details: string;
    greenwashingLevel: 'Low' | 'Medium' | 'High';
    flags: string[];
  };
  technicalCompetencies: {
    area: string;
    skills: string[];
    evidence: string;
  }[];
  hiringRecommendation: {
    decision: 'Strong Buy' | 'Proceed with Technical Phone Screen' | 'Low Priority - Review Code Samples' | 'Do Not Hire - High Risk of Inflated Profile';
    reasoning: string;
  };
  tailoredQuestions: {
    project: string;
    question: string;
  }[];
}

export interface DevStoryJSON {
  developmentStart: string; // e.g. "April 2019" or when they made their first audited commit
  commitFrequency: string; // e.g. "8 commits per week" or similar text
  commitFrequencyDetails: string; // details about when they commit (time of day, days of week)
  averageProjectsPerMonth: number; // e.g. 0.5 or 1.2
  projectMaturity: string; // e.g. "Mature codebases with integrations" or "Primarily skeleton/sandbox"
  commitMessageStyle: string; // e.g. "Clear and conventional" or "Extremely messy/lazy"
  commitMessageDetails: string; // detail description about what they write in commits
  personalityType: string; // e.g. "The Core Architect" or "The Grid-Stuffer"
  personalityDescription: string; // detailed description of personality
  narrativeTimeline: {
    period: string; // e.g. "Early Days (2019)"
    title: string;
    description: string;
  }[];
}

// 1. Generate Structured Recruiter Assessment Report (JSON)
export async function generateCandidateReport(analysis: ProfileAnalysis, apiKey: string): Promise<RecruiterReportJSON> {
  const ai = new GoogleGenerativeAI(apiKey);
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });

  const topRepos = analysis.repos
    .filter(r => r.category === 'original-code')
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 10)
    .map(r => `- ${r.name} (${r.language || 'Unknown'}): ${r.description || 'No description'} (${r.stargazers_count} stars, ${r.commitCount} commits, ${Math.round(r.cheatRatio * 100)}% fluff commits)`)
    .join('\n');

  const warningFlagsStr = analysis.detectedFlags.length > 0 ? analysis.detectedFlags.join(', ') : 'None';

  const prompt = `
You are an expert technical recruiter and senior software engineer auditing a candidate's GitHub profile.
Perform a detailed, professional, and brutally honest analysis of the candidate's public profile and activity.
Identify whether the candidate is actually writing quality code or "green-washing" their contribution history with low-effort commits.

Candidate Information:
- Name: ${analysis.profile.name || analysis.profile.login}
- GitHub Username: ${analysis.profile.login}
- Bio: ${analysis.profile.bio || 'None'}
- Company: ${analysis.profile.company || 'None'}
- Location: ${analysis.profile.location || 'None'}
- Public Repos: ${analysis.profile.public_repos} (Audited: ${analysis.repos.length})
- Followers: ${analysis.profile.followers} | Following: ${analysis.profile.following}
- Account Created: ${new Date(analysis.profile.created_at).toLocaleDateString()}

Contribution Integrity Metrics:
- Profile Integrity Score: ${analysis.integrityScore}/100
- Total Commits Sampled/Audited: ${analysis.totalCommitsAudited}
- Trivial/Fluff Commits: ${analysis.totalCheatCommits} (Cheat Ratio: ${Math.round(analysis.overallCheatRatio * 100)}%)
- Warning Flags: ${warningFlagsStr}

Repository Breakdown:
- Original Code Projects: ${analysis.repoStats.originalCode}
- Forked Repositories: ${analysis.repoStats.forks}
- Documentation & Config-only Repos: ${analysis.repoStats.docsConfig}
- Dummy & Suspicious Sandbox Repos: ${analysis.repoStats.dummySuspicious}

Language Distribution:
${Object.entries(analysis.languageMetrics).map(([lang, pct]) => `- ${lang}: ${pct}%`).join('\n')}

Top Original Code Repositories:
${topRepos || 'None found'}

Generate a structured JSON response matching the following TypeScript interface definition exactly. Do NOT wrap it in markdown blockquotes, just return the raw JSON object.

Interface structure:
interface RecruiterReportJSON {
  executiveSummary: string; // 2-3 sentences summarizing who they are and their primary technical focus.
  integrityAssessment: {
    verdict: string; // Brief integrity verdict (e.g. "Solid Authenticity", "Inflated Grid Activity")
    details: string; // Honest, direct review of their contribution authenticity and if they greenwash.
    greenwashingLevel: 'Low' | 'Medium' | 'High';
    flags: string[]; // Specific flags detected (e.g. "Frequent text-only edits", "Placeholder commit messages")
  };
  technicalCompetencies: {
    area: string; // Area of competence (e.g., "Frontend Architecture", "Concurrent Scraping")
    skills: string[]; // List of specific skills demonstrated
    evidence: string; // Evidence found in the audited repositories
  }[];
  hiringRecommendation: {
    decision: 'Strong Buy' | 'Proceed with Technical Phone Screen' | 'Low Priority - Review Code Samples' | 'Do Not Hire - High Risk of Inflated Profile';
    reasoning: string; // Direct technical reasoning behind this decision
  };
  tailoredQuestions: {
    project: string; // Name of the repository this question targets
    question: string; // Custom technical challenge question that verifies their code authorship
  }[];
}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as RecruiterReportJSON;
  } catch (error: any) {
    console.error('Error generating structured recruiter report:', error);
    throw new Error(`Gemini AI Recruiter Error: ${error?.message || error}`);
  }
}

// 2. Generate Structured Developer Story (JSON)
export async function generateDeveloperStory(analysis: ProfileAnalysis, apiKey: string): Promise<DevStoryJSON> {
  const ai = new GoogleGenerativeAI(apiKey);
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });

  const allReposSummary = analysis.repos
    .map(r => `- ${r.name}: ${r.commitCount} commits, size ${r.size}KB, primary lang ${r.language || 'none'}, category ${r.category}, average ${r.cheatCommitCount} trivial updates.`)
    .join('\n');

  // Sample recent commits messages to analyze style
  const commitMessagesSample = analysis.repos
    .flatMap(r => (r.recentCommits || []).slice(0, 3).map(c => `[${r.name}] ${c.message}`))
    .slice(0, 15)
    .join('\n');

  const prompt = `
You are a senior tech lead translating a developer's GitHub footprints into a structured, narrative "Developer Story".
Analyze their repository creations, sizes, commit messages, and project types to explain their development cycle, coding habits, and journey.

Candidate Profile:
- GitHub Login: ${analysis.profile.login}
- Bio: ${analysis.profile.bio || 'None'}
- Account Created: ${new Date(analysis.profile.created_at).toLocaleDateString()}
- Total Repos: ${analysis.repos.length}

Audited Codebase footprints:
${allReposSummary}

Sample of Commit Messages:
${commitMessagesSample}

Calculate/infer:
1. **When did they start**: When was their account created or when did they begin active iterations.
2. **Commit Habits**: On average, how frequently do they commit? Do they bundle massive features or write tiny placeholder messages? What is their commit style?
3. **Project Building Velocity**: Approximately how many active codebases/projects do they iterate on per month?
4. **Maturity**: Are they building production-level components, or small tutorials/hello-worlds?
5. **Personality**: Give them a creative, honest personality type based on their code (e.g. "The Core Architect", "The Prolific Hacker", "The Detail-Oriented Documenter", "The contribution Inflator", "The Tutorial Learner").
6. **Narrative Timeline**: Construct a timeline of 3-4 key chronological phases of their developer journey (e.g., "Foundations", "Growth and Tooling", "Recent Iterations").

Generate a structured JSON response matching the following TypeScript interface definition exactly. Do NOT wrap it in markdown blockquotes, just return the raw JSON object.

Interface structure:
interface DevStoryJSON {
  developmentStart: string; // e.g. "April 2019"
  commitFrequency: string; // e.g. "4 commits/week on average"
  commitFrequencyDetails: string; // description of their commit spacing/times
  averageProjectsPerMonth: number; // estimated decimal number
  projectMaturity: string; // 1-sentence assessment of code depth (mature architectures vs toy repos)
  commitMessageStyle: string; // e.g. "Descriptive conventional commits" or "Short placeholder updates"
  commitMessageDetails: string; // description of their messages behavior
  personalityType: string; // e.g. "The Core Architect" or "The Grid-Stuffer"
  personalityDescription: string; // 2-3 sentences explaining this persona
  narrativeTimeline: {
    period: string; // e.g. "Phase 1: Early Beginnings (2019-2021)"
    title: string; // Title of this milestone phase
    description: string; // 2-3 sentences of what they built or focused on during this period
  }[];
}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as DevStoryJSON;
  } catch (error: any) {
    console.error('Error generating structured developer story:', error);
    throw new Error(`Gemini Developer Story Error: ${error?.message || error}`);
  }
}

export interface ResumeClaim {
  id: string;
  statement: string;
  category: 'Database' | 'DevOps' | 'Frontend' | 'Backend' | 'System-Performance' | 'Machine-Learning' | 'General-Software';
  verdict: 'Verified' | 'Partially Verified' | 'Unverified - No Evidence' | 'Contradicted';
  confidenceScore: number;
  verificationStrategy: string; // Detail how this claim should be verified
  evidenceFound: {
    repoName: string;
    filePath: string;
    commitsCount: number;
  }[];
  auditExplanation: string;
  suggestedVerificationQuestion: string;
}

export interface ResumeValidationJSON {
  claims: ResumeClaim[];
  overallResumeScore: number;
}

export async function validateResumeClaims(
  resumeText: string,
  analysis: ProfileAnalysis,
  apiKey: string
): Promise<ResumeValidationJSON> {
  const ai = new GoogleGenerativeAI(apiKey);
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });

  const allReposSummary = analysis.repos
    .map(r => `- Repo: ${r.name} | Size: ${r.size}KB | Lang: ${r.language || 'None'} | Commits: ${r.commitCount} | Category: ${r.category} | Description: ${r.description || 'None'}`)
    .join('\n');

  const prompt = `
You are a senior tech lead auditing a candidate's resume claims against their actual GitHub repository activity and codebases footprints.
Your job is to read their resume text, extract 4-6 specific technical claims they make (e.g. tools built, frameworks used, performance metrics optimization, database tuning, containerization/deployments), and verify them against their public GitHub profile details.

Candidate Resume Text:
"""
${resumeText}
"""

GitHub Codebase footprints:
${allReposSummary}

For each claim:
1. Formulate a Verification Strategy: explain what exact indicators (e.g. file structure, framework imports, repository names, concurrent loops, package setups) you should check in the codebase metadata to validate the claim.
2. Determine if there is direct repository evidence based on that strategy.
3. Formulate a Verdict:
   - "Verified": Code footprints exist matching this technology with real commit histories.
   - "Partially Verified": Technology exists (e.g., they used Docker), but the high-impact metric claim (e.g. "reduced load by 60%") is not supported by code details.
   - "Unverified - No Evidence": The resume mentions the skill/tool, but there are zero files, repositories, or commits containing it.
   - "Contradicted": The resume claims they built a tool from scratch, but the repository is a third-party fork or is dummy-suspicious with 0 local commits.
4. Calculate a Confidence Score (0 to 100).
5. Provide a direct, professional, and honest audit explanation.
6. Formulate a suggested technical validation question to ask them in an interview.

Generate a structured JSON response matching the following TypeScript interface definition exactly. Do NOT wrap it in markdown blockquotes, just return the raw JSON object.

Interface structure:
interface ResumeValidationJSON {
  overallResumeScore: number; // Overall resume authenticity score (0-100) based on claim validations.
  claims: {
    id: string; // Unique short string (e.g., "claim-1", "claim-2")
    statement: string; // The exact claim extracted from the resume
    category: 'Database' | 'DevOps' | 'Frontend' | 'Backend' | 'System-Performance' | 'Machine-Learning' | 'General-Software';
    verdict: 'Verified' | 'Partially Verified' | 'Unverified - No Evidence' | 'Contradicted';
    confidenceScore: number; // 0 to 100
    verificationStrategy: string; // Detail how this claim should be verified (e.g. 'Must check for go.mod, look for concurrent scraper files, search for goroutines count')
    evidenceFound: {
      repoName: string; // Name of matching repository
      filePath: string; // Approximate matching path (e.g., "Dockerfile", "package.json", "src/db.ts")
      commitsCount: number; // Number of commits in that matching repo
    }[];
    auditExplanation: string; // Direct analysis explanation (e.g., "Found Dockerfile and docker-compose.yml in repo-name, validating the deployment claim.")
    suggestedVerificationQuestion: string; // A highly targeted technical question verifying they wrote the code (e.g. "In your project X, how did you...")
  }[];
}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as ResumeValidationJSON;
  } catch (error: any) {
    console.error('Error validating resume claims:', error);
    throw new Error(`Gemini Claim Validator Error: ${error?.message || error}`);
  }
}
