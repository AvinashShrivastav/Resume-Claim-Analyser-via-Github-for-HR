# 🔍 GitHub Profile Analyser & Integrity Auditor

A modern, web-based audit tool that helps recruiters and engineering managers evaluate candidate profiles. By analyzing commit logs, codebase structures, and language patterns, it separates real development work from "green-washed" activity graph fillers (e.g., repeated readme or dummy text changes). It leverages Google Gemini to validate resume claims against actual Git history.

---

## ✨ Features

- **🛡️ Integrity Score & Activity Audit**: Detects artificial commits ("update README.md", "patch", "test", "temp", ".") and computes a real-to-fluff ratio to expose automated or inflated activity graphs.
- **📂 Smart Repository Categorization**: Automatically groups repositories into four categories:
  - `original-code` (true coding work)
  - `fork` (copied codebases)
  - `docs-config` (settings, markdown repositories)
  - `dummy-suspicious` (trivial/suspicious playgrounds)
- **🤖 AI Recruiter Assessment**: Generates structured markdown and JSON evaluation reports using Gemini 2.5 Flash. Includes an integrity assessment, technical competency validation, and candidate screening recommendations.
- **📖 Developer Story & Timeline**: Narrates the candidate's development journey, commit frequency cycles, commit message style, and matches them to developer personas (e.g., "The Core Architect", "The Grid-Stuffer").
- **📝 Resume Validator**: Extracts technology stacks and performance claims from copy-pasted resumes and cross-references them against actual codebases, file paths, and commit counts.
- **⚡ Interactive Dashboard**: Beautiful, high-fidelity UI built with modern glassmorphism design, progress bar transitions, commit heatmaps, and stats panels.

---

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 8
- **Language**: TypeScript
- **Styling**: Vanilla CSS (sleek dark mode dashboard with glassmorphism)
- **Icons**: Lucide React
- **Linter**: Oxlint (ultra-fast JS/TS linter)
- **AI Integration**: `@google/generative-ai` (Gemini SDK)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (version 18 or above recommended)
- A GitHub Personal Access Token (PAT) - *Highly recommended to avoid rate limits*
- A Google Gemini API Key - *Required for the AI Review, Developer Story, and Resume Validation features*

### Installation

1. Clone or navigate to the project directory:
   ```bash
   cd github-profile-analyser
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory:
   ```env
   # Add your GitHub Personal Access Token (PAT) for default API calls
   PAT=your_github_personal_access_token_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## ⚙️ Configuration & Credentials

You can easily configure access tokens dynamically in the application interface:
- Click the **Gear (Settings)** icon in the top navigation bar.
- Paste your **GitHub Token** and **Gemini API Key**.
- These credentials will be stored securely in your browser's `localStorage` and will override the default `.env` configuration.

---

## 🧪 Development & Quality

- Run the linter to verify code quality:
  ```bash
  npm run lint
  ```
- Build the production bundle:
  ```bash
  npm run build
  ```
