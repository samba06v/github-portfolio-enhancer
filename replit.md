# GitHub Portfolio Analyzer & Enhancer

## Overview
A web application that analyzes GitHub profiles and provides recruiter-ready portfolio scores with actionable improvement recommendations. Built for a hackathon challenge focused on helping students and early-career developers optimize their GitHub presence.

## Architecture
- **Frontend**: React + TypeScript with Vite, using shadcn/ui components
- **Backend**: Express.js REST API
- **Database**: PostgreSQL (Neon-backed via Replit)
- **ORM**: Drizzle ORM
- **Styling**: Tailwind CSS with dark developer theme

## Key Features
- Accept GitHub username or profile URL
- Fetch and analyze public repositories via GitHub REST API
- Generate portfolio score across 6 dimensions (Documentation, Code Structure, Consistency, Organization, Impact, Technical Depth)
- Highlight strengths and red flags from a recruiter's perspective
- Provide actionable recommendations
- Per-repository breakdown with individual scores and suggestions
- Language distribution chart
- Analysis history

## Project Structure
- `shared/schema.ts` - Database schema and types
- `shared/routes.ts` - API contract definitions
- `server/routes.ts` - Express route handlers
- `server/storage.ts` - Database storage layer
- `server/github-analyzer.ts` - GitHub API integration and scoring logic
- `server/db.ts` - Database connection
- `client/src/pages/home.tsx` - Landing page with search
- `client/src/pages/results.tsx` - Analysis results display

## API Endpoints
- `POST /api/analyses` - Analyze a GitHub profile
- `GET /api/analyses` - List recent analyses
- `GET /api/analyses/:id` - Get specific analysis
- `DELETE /api/analyses/:id` - Delete an analysis

## Notes
- Uses unauthenticated GitHub API (60 req/hour rate limit)
- Dark theme by default (developer-focused aesthetic)
- Scores are 0-100 with color coding: red (0-40), amber (41-70), green (71-100)
