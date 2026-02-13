<p align="center">
  <img src="https://img.shields.io/badge/GitProof-Portfolio_Analyzer-blue?style=for-the-badge&logo=github&logoColor=white" alt="GitProof Badge" />
  <img src="https://img.shields.io/badge/Hackathon-UnsaidTalks_2026-purple?style=for-the-badge&logo=hackclub&logoColor=white" alt="Hackathon Badge" />
  <img src="https://img.shields.io/badge/Built_With-React_+_TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React Badge" />
</p>

<h1 align="center">🔍 GitProof — GitHub Portfolio Analyzer & Enhancer</h1>

<p align="center">
  <strong>AI-powered GitHub profile analysis that turns repositories into recruiter-ready proof.</strong><br/>
  Get an objective portfolio score, identify red flags, and receive actionable recommendations — in seconds.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#%EF%B8%8F-scoring-methodology">Scoring</a> •
  <a href="#-api-reference">API</a> •
  <a href="#-team">Team</a>
</p>

---

## 🎯 Problem Statement

Developers spend months building projects, but their GitHub profiles often **fail to communicate their skills** to recruiters. Common issues include:

- Missing READMEs and documentation on otherwise solid projects
- No licenses, making repos unusable for professional evaluation
- Inconsistent commit activity suggesting abandoned projects
- Forked repos drowning out original work
- No project descriptions or context for what was built

**GitProof solves this** by analyzing a GitHub profile through the lens of a technical recruiter and providing a comprehensive, actionable report.

---

## ✨ Features

### 🏠 Cinematic Landing Page
- **Particle Network Background** — Canvas-based floating particle animation with connecting lines for a premium tech aesthetic
- **Glassmorphism Search** — Frosted-glass card with gradient border glow and pulse animation
- **Quick-Try Buttons** — Analyze famous developers (torvalds, sindresorhus, tj) with one click
- **Animated Loading Overlay** — Full-screen 8-step progress indicator showing exactly what's happening behind the scenes

### 📊 Comprehensive Analysis Dashboard
- **Overall Portfolio Score** — 0–100 animated circular score ring with color-coded rating (Excellent / Good / Needs Work / Poor)
- **6-Dimension Radar Chart** — At-a-glance view across Documentation, Code Structure, Consistency, Organization, Impact, and Technical Depth
- **Strengths & Red Flags** — Color-themed panels highlighting what recruiters will love and what they'll red-flag
- **Actionable Recommendations** — Specific, repo-level suggestions to immediately improve your score
- **Language Distribution** — Interactive donut chart + horizontal bar chart showing tech stack diversity
- **Repository Deep-Dive** — Expandable accordion cards for every repo with individual scores, README/license status, and per-repo improvement suggestions

### ⚡ Smart Features
- **URL or Username** — Paste `github.com/username` URLs or just type the username
- **GitHub Token Support** — Optional authentication for 5,000 req/hour (vs 60 unauthenticated)
- **Recent Analyses History** — Quick access to previously analyzed profiles
- **Zero-Config Deployment** — In-memory storage, no database setup required

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + TypeScript | Component-based UI with type safety |
| **Styling** | Tailwind CSS + Custom CSS | Utility-first + premium glassmorphism & animations |
| **Animations** | Framer Motion | Scroll-triggered animations, page transitions |
| **Charts** | Recharts | Radar chart, donut chart, bar chart |
| **Routing** | Wouter | Lightweight client-side routing |
| **Data Fetching** | TanStack React Query | Caching, mutations, background refresh |
| **UI Components** | shadcn/ui (Radix) | Accessible, composable component primitives |
| **Backend** | Express.js + TypeScript | RESTful API server |
| **API** | GitHub REST API v3 | Repository, user, and commit data |
| **Build** | Vite | Fast HMR in dev, optimized production builds |
| **Runtime** | Node.js + TSX | Direct TypeScript execution |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (React)                      │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │ home.tsx  │  │results.tsx│  │   Components          │  │
│  │ Landing   │  │ Dashboard│  │ ParticleBackground    │  │
│  │ Search    │  │ Score    │  │ AnimatedCounter       │  │
│  │ Features  │  │ Charts   │  │ shadcn/ui (Card,      │  │
│  │ How It    │  │ Insights │  │  Badge, Avatar, etc.) │  │
│  │ Works     │  │ Repos    │  │                       │  │
│  └──────────┘  └──────────┘  └──────────────────────┘  │
│                        │                                 │
│              TanStack Query (fetch + cache)              │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (REST)
┌────────────────────────┴────────────────────────────────┐
│                    SERVER (Express)                      │
│                                                         │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ routes.ts│  │github-analyzer│  │  storage.ts      │  │
│  │ REST API │──│ Fetch + Score │  │  MemoryStorage   │  │
│  │ CRUD     │  │ 6 Dimensions  │  │  (In-memory)     │  │
│  └──────────┘  └──────┬───────┘  └──────────────────┘  │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS
              ┌──────────┴──────────┐
              │   GitHub REST API   │
              │   api.github.com    │
              └─────────────────────┘
```

### 📁 Project Structure

```
├── client/
│   ├── index.html                 # Entry HTML with SEO meta tags
│   └── src/
│       ├── main.tsx               # React root
│       ├── App.tsx                # Router + providers
│       ├── index.css              # Design system (animations, glass, gradients)
│       ├── components/
│       │   ├── ParticleBackground.tsx   # Canvas particle network
│       │   ├── AnimatedCounter.tsx      # Smooth number animation
│       │   └── ui/                     # shadcn/ui components
│       ├── pages/
│       │   ├── home.tsx           # Landing page
│       │   └── results.tsx        # Analysis dashboard
│       ├── hooks/                 # Custom React hooks
│       └── lib/                   # Query client, utilities
├── server/
│   ├── index.ts                   # Express server + Vite integration
│   ├── routes.ts                  # REST API endpoints
│   ├── github-analyzer.ts         # Core analysis engine (6 dimensions)
│   └── storage.ts                 # In-memory storage layer
├── shared/
│   ├── schema.ts                  # TypeScript types + Drizzle schema
│   └── routes.ts                  # API route type definitions
├── package.json
├── tailwind.config.ts
├── vite.config.ts
└── tsconfig.json
```

---

## ⚙️ Scoring Methodology

GitProof evaluates profiles across **6 weighted dimensions**, each scored 0–100:

| Dimension | Weight | What We Measure |
|-----------|--------|----------------|
| 📝 **Documentation** | High | README presence & quality, repo descriptions, license files |
| 🏗 **Code Structure** | High | Config files (`.eslintrc`, `tsconfig`, `Dockerfile`), folder organization |
| 🔄 **Consistency** | Medium | Commit frequency, recency of updates, activity distribution |
| 📂 **Organization** | Medium | Naming conventions, descriptions, ratio of original vs forked repos |
| ⭐ **Impact** | Medium | Stars, forks, watchers — evidence of community adoption |
| 🔬 **Technical Depth** | Medium | Language diversity, project size/complexity, advanced patterns |

### Score Ranges

| Range | Rating | Color | Meaning |
|-------|--------|-------|---------|
| 80–100 | **Excellent** | 🟢 Green | Recruiter-ready, strong portfolio |
| 60–79 | **Good** | 🔵 Blue | Solid foundation, minor improvements needed |
| 40–59 | **Needs Work** | 🟡 Amber | Significant gaps, follow recommendations |
| 0–39 | **Poor** | 🔴 Red | Major red flags, needs substantial improvement |

The **overall score** is a weighted average of all six dimensions, calibrated against what real technical recruiters prioritize when evaluating candidates.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/github-portfolio-enhancer.git
cd github-portfolio-enhancer

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:5000**

### Environment Variables (Optional)

| Variable | Description | Default |
|----------|-------------|---------|
| `GITHUB_TOKEN` | GitHub Personal Access Token for higher API rate limits (60 → 5,000 req/hr) | None |
| `PORT` | Server port | `5000` |

```bash
# PowerShell
$env:GITHUB_TOKEN="ghp_your_token_here"

# Linux / macOS
export GITHUB_TOKEN=ghp_your_token_here
```

> **💡 Tip:** Create a token at [github.com/settings/tokens](https://github.com/settings/tokens) with no special permissions needed — public repo read access is sufficient.

---

## 📡 API Reference

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analyses` | List all recent analyses (max 20) |
| `GET` | `/api/analyses/:id` | Get a specific analysis by ID |
| `POST` | `/api/analyses` | Create new analysis for a GitHub username |
| `DELETE` | `/api/analyses/:id` | Delete an analysis |

### Example Request

```bash
# Analyze a GitHub profile
curl -X POST http://localhost:5000/api/analyses \
  -H "Content-Type: application/json" \
  -d '{"githubUsername": "torvalds"}'
```

### Example Response

```json
{
  "id": 1,
  "githubUsername": "torvalds",
  "name": "Linus Torvalds",
  "overallScore": 72,
  "documentationScore": 65,
  "codeStructureScore": 70,
  "consistencyScore": 85,
  "organizationScore": 75,
  "impactScore": 95,
  "technicalDepthScore": 80,
  "strengths": ["Extremely high community impact with massive star counts", ...],
  "redFlags": ["Some repositories lack README files", ...],
  "recommendations": ["Add comprehensive README to linux repo", ...],
  "topLanguages": {"C": 15, "Assembly": 3},
  "repoDetails": [...]
}
```

---

## 🎨 Design Philosophy

- **Glassmorphism** — Semi-transparent cards with backdrop blur for depth and hierarchy
- **Gradient Motion** — Animated gradient text and border effects to catch the eye
- **Micro-Interactions** — Hover effects, animated counters, and scroll-triggered transitions
- **Particle Network** — Canvas-based particle background creating a dynamic tech aesthetic
- **Score Visualization** — Color-coded system (green/blue/amber/red) that communicates at a glance
- **Dark-First Design** — Optimized for dark mode with carefully tuned contrast ratios

---

## 🏆 Hackathon

**Built for the UnsaidTalks Hackathon 2026**

This project demonstrates:
- Full-stack TypeScript application with shared type definitions
- Real-time data fetching and analysis from GitHub's REST API
- Advanced data visualization (radar chart, donut chart, bar chart, score rings)
- Premium UI/UX with cinematic animations and glassmorphism design
- Production-ready architecture with clean separation of concerns
- Zero-config deployment (no database or external services required)

---

## 👥 Team

| Name | Role | GitHub |
|------|------|--------|
| Samba Ghosh | Full-Stack Developer | [@samba06v](https://github.com/samba06v) |

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

<p align="center">
  <strong>⭐ If you found this useful, consider starring the repo!</strong><br/>
  Built with ❤️ for the UnsaidTalks Hackathon
</p>
