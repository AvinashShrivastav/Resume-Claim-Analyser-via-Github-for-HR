import type { ProfileAnalysis } from './githubService';

// Helper to generate a date offset string (YYYY-MM-DD)
const getPastDateStr = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
};

export const mockDemoAnalysis: ProfileAnalysis = {
  profile: {
    login: "alexrivera",
    name: "Alex Rivera",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    html_url: "https://github.com/alexrivera",
    bio: "Full Stack Engineer & Open Source Enthusiast. Building performant developer tools, ORMs, and glassmorphic UI kits. Former Senior Dev at Stripe.",
    company: "Stripe (formerly)",
    location: "San Francisco, CA",
    blog: "alexrivera.dev",
    twitter_username: "alex_codes",
    public_repos: 42,
    followers: 1240,
    following: 180,
    created_at: "2019-04-12T10:00:00Z"
  },
  repos: [
    {
      id: 101,
      name: "visual-db-orm",
      description: "A lightweight, type-safe visual ORM for PostgreSQL and TypeScript. Simplifies schema migrations and auto-generates client APIs.",
      html_url: "https://github.com/alexrivera/visual-db-orm",
      fork: false,
      size: 1240,
      stargazers_count: 142,
      forks_count: 18,
      language: "TypeScript",
      created_at: getPastDateStr(240),
      updated_at: getPastDateStr(2),
      pushed_at: getPastDateStr(2),
      audited: true,
      category: "original-code",
      commitCount: 20,
      cheatCommitCount: 0,
      cheatRatio: 0,
      confidenceScore: 95,
      summary: "An original, high-integrity TypeScript codebase representing a type-safe visual ORM. Audited commits verify complex logic with zero trivial/automated updates.",
      detectedLanguages: {
        TypeScript: 94000,
        JavaScript: 8000,
        HTML: 2000
      },
      recentCommits: [
        { sha: "8f5a11c", message: "feat: Add migration engine auto-resolver", date: getPastDateStr(2), author: "Alex Rivera", isSuspicious: false },
        { sha: "3a9c7b2", message: "fix: Resolve circular dependency in type compiler", date: getPastDateStr(4), author: "Alex Rivera", isSuspicious: false },
        { sha: "b2d8e4f", message: "refactor: Optimize QueryBuilder execution plan", date: getPastDateStr(8), author: "Alex Rivera", isSuspicious: false },
        { sha: "7a5f6e3", message: "test: Add comprehensive integration tests for Postgres driver", date: getPastDateStr(12), author: "Alex Rivera", isSuspicious: false },
        { sha: "c9d8b1a", message: "feat: Implement visual schema designer frontend component", date: getPastDateStr(15), author: "Alex Rivera", isSuspicious: false },
        { sha: "e4a3b2c", message: "docs: Update QueryBuilder execution documentation", date: getPastDateStr(20), author: "Alex Rivera", isSuspicious: false }
      ]
    },
    {
      id: 102,
      name: "react-glass-ui",
      description: "A sleek component library implementing modern glassmorphism design specifications for React applications.",
      html_url: "https://github.com/alexrivera/react-glass-ui",
      fork: false,
      size: 420,
      stargazers_count: 89,
      forks_count: 11,
      language: "TypeScript",
      created_at: getPastDateStr(180),
      updated_at: getPastDateStr(5),
      pushed_at: getPastDateStr(5),
      audited: true,
      category: "original-code",
      commitCount: 15,
      cheatCommitCount: 1,
      cheatRatio: 0.06,
      confidenceScore: 84,
      summary: "An original TypeScript & CSS component library implementing glassmorphism patterns. Audited commits show active development, with a single minor documentation warning.",
      detectedLanguages: {
        TypeScript: 42000,
        CSS: 24000,
        HTML: 3000
      },
      recentCommits: [
        { sha: "c9281bf", message: "feat: Add floating popovers and anchor positioning alignment", date: getPastDateStr(5), author: "Alex Rivera", isSuspicious: false },
        { sha: "a102bf9", message: "fix: Resolve blur background lag in mobile Safari browsers", date: getPastDateStr(9), author: "Alex Rivera", isSuspicious: false },
        { sha: "b810fe5", message: "update readme.md", date: getPastDateStr(14), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update readme.md\"" },
        { sha: "77d20af", message: "feat: Add responsive sidebar navigation menu widget", date: getPastDateStr(19), author: "Alex Rivera", isSuspicious: false }
      ]
    },
    {
      id: 103,
      name: "crawler-service",
      description: "A concurrent, distributed web scraper service written in Go. Supports proxies and automated captcha solving.",
      html_url: "https://github.com/alexrivera/crawler-service",
      fork: false,
      size: 280,
      stargazers_count: 32,
      forks_count: 4,
      language: "Go",
      created_at: getPastDateStr(120),
      updated_at: getPastDateStr(11),
      pushed_at: getPastDateStr(11),
      audited: true,
      category: "original-code",
      commitCount: 12,
      cheatCommitCount: 0,
      cheatRatio: 0,
      confidenceScore: 100,
      summary: "An original concurrent web crawler service written in Go. Verified commit history contains zero low-effort or template modifications, indicating strong code authorship.",
      detectedLanguages: {
        Go: 65000,
        Shell: 2000
      },
      recentCommits: [
        { sha: "fa108de", message: "feat: Implement goroutine worker pool with speed throttlers", date: getPastDateStr(11), author: "Alex Rivera", isSuspicious: false },
        { sha: "99e1c20", message: "fix: Resolve memory leak in HTTP response body reader", date: getPastDateStr(18), author: "Alex Rivera", isSuspicious: false }
      ]
    },
    {
      id: 104,
      name: "my-sandbox",
      description: "Scratch sandbox project. Test files, playgrounds, and code snippets.",
      html_url: "https://github.com/alexrivera/my-sandbox",
      fork: false,
      size: 4,
      stargazers_count: 0,
      forks_count: 0,
      language: null,
      created_at: getPastDateStr(60),
      updated_at: getPastDateStr(1),
      pushed_at: getPastDateStr(1),
      audited: true,
      category: "dummy-suspicious",
      commitCount: 25,
      cheatCommitCount: 22,
      cheatRatio: 0.88,
      confidenceScore: 8,
      summary: "A minimal sandbox/scratch repository. Filled with high-density automated text updates (88% trivial commits). High risk profile, flagged as dummy grid-filler activity.",
      detectedLanguages: {},
      recentCommits: [
        { sha: "a001b0f", message: "update text.txt", date: getPastDateStr(1), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b0e", message: "update text.txt", date: getPastDateStr(1), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b0d", message: "update text.txt", date: getPastDateStr(1), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b0c", message: "update text.txt", date: getPastDateStr(2), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b0b", message: "update text.txt", date: getPastDateStr(2), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b0a", message: "update text.txt", date: getPastDateStr(2), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b09", message: "update text.txt", date: getPastDateStr(3), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b08", message: "update text.txt", date: getPastDateStr(3), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b07", message: "update text.txt", date: getPastDateStr(3), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b06", message: "update text.txt", date: getPastDateStr(4), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b05", message: "update text.txt", date: getPastDateStr(4), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b04", message: "update text.txt", date: getPastDateStr(4), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b03", message: "update text.txt", date: getPastDateStr(5), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b02", message: "update text.txt", date: getPastDateStr(5), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "a001b01", message: "update text.txt", date: getPastDateStr(5), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"update text.txt\"" },
        { sha: "99a9b9c", message: "wip", date: getPastDateStr(6), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Extremely short message" },
        { sha: "88b8c8d", message: "initial commit", date: getPastDateStr(6), author: "Alex Rivera", isSuspicious: true, suspiciousReason: "Matches green-washing pattern: \"initial commit\"" }
      ]
    },
    {
      id: 105,
      name: "kubernetes-deploy-pipeline",
      description: "Configuration manifests and Ansible playbooks to set up distrib-service on local microk8s.",
      html_url: "https://github.com/alexrivera/kubernetes-deploy-pipeline",
      fork: false,
      size: 32,
      stargazers_count: 2,
      forks_count: 0,
      language: "YAML",
      created_at: getPastDateStr(90),
      updated_at: getPastDateStr(22),
      pushed_at: getPastDateStr(22),
      audited: true,
      category: "docs-config",
      commitCount: 5,
      cheatCommitCount: 0,
      cheatRatio: 0,
      confidenceScore: 60,
      summary: "Documentation and structural configurations. Contains mostly Ansible files and k8s YAML config manifests. Clean but lacks programming logic depth.",
      detectedLanguages: {
        YAML: 18000,
        Shell: 4000
      },
      recentCommits: [
        { sha: "bc921ba", message: "feat: Add load balancer ingress configurations", date: getPastDateStr(22), author: "Alex Rivera", isSuspicious: false },
        { sha: "77fa1cd", message: "fix: Adjust limits and requested resources for worker nodes", date: getPastDateStr(30), author: "Alex Rivera", isSuspicious: false }
      ]
    }
  ],
  integrityScore: 78,
  totalCommitsAudited: 77,
  totalCheatCommits: 24,
  overallCheatRatio: 0.31,
  repoStats: {
    originalCode: 3,
    forks: 0,
    docsConfig: 1,
    dummySuspicious: 1
  },
  languageMetrics: {
    TypeScript: 58,
    Go: 28,
    CSS: 10,
    YAML: 4
  },
  rolesAlignment: {
    frontend: 82,
    backend: 78,
    fullstack: 88,
    mobile: 15,
    data: 12,
    devops: 58
  },
  detectedFlags: ["HIGH_DUMMY_REPO_RATIO"],
  aiReportJson: {
    executiveSummary: "Alex Rivera is a highly competent Full Stack Engineer with strong language foundations in TypeScript and Go. He has a solid open-source background, with experience building developer utility libraries (e.g. type-safe ORMs and glassmorphic component frameworks).",
    integrityAssessment: {
      verdict: "Moderate Integrity with Minor Grid-Filling",
      details: "Alex Rivera receives a 78/100 Integrity Score. The background audit confirms that the majority of his repositories are authentic and exhibit solid engineering depth. However, we flagged one dummy sandbox repository (my-sandbox) that contains 22 automated placeholder commits (e.g. 'update text.txt'). This sandbox repository was created and updated repeatedly in a short timeframe, likely to fill or maintain his GitHub contribution grid density. Excluding this sandbox, his core repositories (visual-db-orm and react-glass-ui) show authentic, incremental, and highly structured commits.",
      greenwashingLevel: "Medium",
      flags: ["HIGH_DUMMY_REPO_RATIO", "Placeholder commit messages in sandbox"]
    },
    technicalCompetencies: [
      {
        area: "Frontend Architecture",
        skills: ["React", "TypeScript", "CSS Layout", "Glassmorphic Design Systems"],
        evidence: "Demonstrates highly structured CSS/layout mechanics and responsive layouts in react-glass-ui, utilizing modern TypeScript specifications."
      },
      {
        area: "Backend Systems",
        skills: ["Go", "Concurrent Programming", "Worker Pools", "Postgres Schema Design"],
        evidence: "Built a concurrent distributed scraper service in Go (crawler-service) and a type-safe schema migration engine (visual-db-orm) for PostgreSQL."
      },
      {
        area: "Infrastructure",
        skills: ["Kubernetes Manifests", "Load Balancing", "Deployment Pipelines"],
        evidence: "Configured microk8s load balancing ingress manifests and resource requests in kubernetes-deploy-pipeline."
      }
    ],
    hiringRecommendation: {
      decision: "Proceed with Technical Phone Screen",
      reasoning: "The candidate's original code in visual-db-orm is exceptional, showcasing advanced TypeScript compiler API logic and schema resolvers. Although he has engaged in minor contribution inflation (green-washing) via my-sandbox, his real projects represent true substance and iterative design depth."
    },
    tailoredQuestions: [
      {
        project: "visual-db-orm",
        question: "In your project visual-db-orm, how did you implement the TypeScript compiler API schema auto-resolution to compile user database schemas? What circular dependency issues did you encounter?"
      },
      {
        project: "visual-db-orm",
        question: "When optimizing query execution plans for PostgreSQL in visual-db-orm, what indexing strategies did you build into the auto-migration engine?"
      },
      {
        project: "crawler-service",
        question: "In crawler-service (Go), how did you coordinate goroutines in your worker pool to prevent resource exhaustion or rate limits on target sites? How did you throttle concurrent scrapers?"
      }
    ]
  },
  devStoryJson: {
    developmentStart: "April 2019",
    commitFrequency: "8 commits per week",
    commitFrequencyDetails: "Iterates in active bursts, typically mid-week and late evenings, representing focused sprint-like development habits.",
    averageProjectsPerMonth: 0.8,
    projectMaturity: "High-depth original codebases and custom tools (ORMs, crawlers), along with minor playground sandboxes.",
    commitMessageStyle: "Descriptive conventional commits (feat/fix/refactor) in original repositories, with brief placeholder logs in sandbox playground repositories.",
    commitMessageDetails: "Uses clear prefixes like 'feat: Add migration engine auto-resolver' for production packages, but reverts to simple 'update text.txt' during activity grid-filler sessions.",
    personalityType: "The Pragmatic Toolbuilder",
    personalityDescription: "Driven by creating developer utilities, library APIs, and custom frameworks. While they occasionally inflate their GitHub grid to maintain streaks, their core projects show genuine iteration, code quality, and engineering craft.",
    narrativeTimeline: [
      {
        period: "Phase 1: Early Days & Foundations (2019-2021)",
        title: "Establishing Stripe Engineering Footprints",
        description: "Began active engineering projects focusing on frontend frameworks and basic pipeline structures, contributing to developer tools."
      },
      {
        period: "Phase 2: Distributed Architectures (2022-2024)",
        title: "Diving into Go and Distributed Services",
        description: "Initiated crawler-service and database utility tools, exploring Go concurrent worker pools, Goroutines, channels, and scraper engines."
      },
      {
        period: "Phase 3: Visual Tooling & ORMs (2025-Present)",
        title: "Deepening TypeScript Compiler Architectures",
        description: "Designed and launched visual-db-orm, writing type-safe schema compilers, visual designers, and React component packages."
      }
    ]
  },
  resumeValidationJson: {
    overallResumeScore: 65,
    claims: [
      {
        id: "claim-1",
        statement: "Designed and built a custom Go-based concurrent web scraping crawler service handling backpressure.",
        category: "Backend",
        verdict: "Verified",
        confidenceScore: 95,
        verificationStrategy: "Verify the presence of a Go-based repository containing scraper/crawler logic. Verify active commits by the candidate and search for concurrent concurrency setups (goroutines, sync.WaitGroup, or channels) in main.go.",
        evidenceFound: [
          { repoName: "crawler-service", filePath: "main.go", commitsCount: 38 }
        ],
        auditExplanation: "Active original repository 'crawler-service' has 38 commits and features robust concurrent worker pool coordination in main.go, fully validating the claim.",
        suggestedVerificationQuestion: "In crawler-service, how did you handle rate-limit backpressure when scraper workers encountered HTTP 429 status codes from target servers?"
      },
      {
        id: "claim-2",
        statement: "Implemented type-safe database migration and ORM schema mapping using the TypeScript Compiler API.",
        category: "Database",
        verdict: "Verified",
        confidenceScore: 98,
        verificationStrategy: "Search repositories for TypeScript compiler usage. Check package.json for typescript library imports and scan code files for compiler host initialization (ts.createCompilerHost or AST parser methods).",
        evidenceFound: [
          { repoName: "visual-db-orm", filePath: "src/compiler/resolver.ts", commitsCount: 22 }
        ],
        auditExplanation: "The 'visual-db-orm' repository has 22 commits and explicitly invokes ts.createCompilerHost and AST traversal node APIs, matching the type-safe ORM compiler claim.",
        suggestedVerificationQuestion: "How does your schema migration compiler in visual-db-orm perform AST mapping of User models to database migration scripts?"
      },
      {
        id: "claim-3",
        statement: "Automated deployment pipelines to k8s nodes, reducing runtime overhead and build latency by 50%.",
        category: "DevOps",
        verdict: "Partially Verified",
        confidenceScore: 60,
        verificationStrategy: "Inspect repository files for DevOps tooling. Verify the existence of k8s manifests, Ansible playbooks, or Dockerfiles, and review build script logs or commits for performance tuning annotations.",
        evidenceFound: [
          { repoName: "kubernetes-deploy-pipeline", filePath: "ansible/deploy.yml", commitsCount: 15 }
        ],
        auditExplanation: "Found Ansible Playbooks and ingress configs in 'kubernetes-deploy-pipeline' with 15 commits, confirming automated k8s deployment. However, no evidence was found regarding build performance optimization or a 50% decrease in overhead latency.",
        suggestedVerificationQuestion: "What specific metrics did you measure to verify the 50% reduction in k8s build pipeline latency, and what bottlenecks did you resolve?"
      },
      {
        id: "claim-4",
        statement: "Lead developer for cross-platform React Native mobile applications.",
        category: "Frontend",
        verdict: "Unverified - No Evidence",
        confidenceScore: 0,
        verificationStrategy: "Search repositories for react-native dependencies in package.json files and verify mobile directory folders (ios/android packages).",
        evidenceFound: [],
        auditExplanation: "None of the audited repositories contain React Native mobile code, packages, or related mobile frameworks.",
        suggestedVerificationQuestion: "Could you point us to any React Native mobile repositories or showcase codebases showing your experience with cross-platform mobile setups?"
      },
      {
        id: "claim-5",
        statement: "Designed and scaled high-volume credit card payment gateways processing over $10M in volume.",
        category: "Backend",
        verdict: "Contradicted",
        confidenceScore: 5,
        verificationStrategy: "Scan all codebases for payment vendor libraries (stripe, paypal, ledger setups) or banking databases schema configs.",
        evidenceFound: [],
        auditExplanation: "No payment gateway, Stripe integrations, ledger, or financial transaction source code logs were found in any audited projects. The claim is completely uncorroborated by active repositories.",
        suggestedVerificationQuestion: "Which repository contains the ledger and payment transaction logic? How did you implement transaction safety and PCI compliance?"
      }
    ]
  }
};
