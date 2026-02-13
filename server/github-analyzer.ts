import type { RepoDetail, InsertAnalysis } from "@shared/schema";

interface GitHubUser {
  login: string;
  avatar_url: string;
  html_url: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  created_at: string;
  pushed_at: string;
  has_wiki: boolean;
  license: { name: string } | null;
  topics: string[];
  size: number;
  default_branch: string;
  fork: boolean;
  open_issues_count: number;
}

interface GitHubContent {
  name: string;
  type: string;
  size: number;
}

async function fetchGitHub(url: string): Promise<any> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "GitHub-Portfolio-Analyzer",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `token ${token}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 404) throw new Error("GitHub user not found");
    if (res.status === 403) throw new Error("GitHub API rate limit exceeded. Please try again later.");
    throw new Error(`GitHub API error: ${res.status}`);
  }
  return res.json();
}

async function fetchRepoContents(username: string, repoName: string): Promise<GitHubContent[]> {
  try {
    return await fetchGitHub(`https://api.github.com/repos/${username}/${repoName}/contents`);
  } catch {
    return [];
  }
}

async function fetchRepoReadme(username: string, repoName: string): Promise<boolean> {
  try {
    await fetchGitHub(`https://api.github.com/repos/${username}/${repoName}/readme`);
    return true;
  } catch {
    return false;
  }
}

async function fetchCommitActivity(username: string, repoName: string): Promise<number> {
  try {
    const commits = await fetchGitHub(
      `https://api.github.com/repos/${username}/${repoName}/commits?per_page=30`
    );
    return Array.isArray(commits) ? commits.length : 0;
  } catch {
    return 0;
  }
}

function scoreDocumentation(repos: GitHubRepo[], readmeStatuses: boolean[]): number {
  if (repos.length === 0) return 0;
  let score = 0;
  const reposWithDesc = repos.filter((r) => r.description && r.description.length > 10).length;
  const reposWithReadme = readmeStatuses.filter(Boolean).length;
  const reposWithTopics = repos.filter((r) => r.topics && r.topics.length > 0).length;
  const reposWithLicense = repos.filter((r) => r.license !== null).length;

  score += (reposWithReadme / repos.length) * 40;
  score += (reposWithDesc / repos.length) * 25;
  score += (reposWithTopics / repos.length) * 20;
  score += (reposWithLicense / repos.length) * 15;

  return Math.round(Math.min(100, score));
}

function scoreCodeStructure(repos: GitHubRepo[], repoContents: GitHubContent[][]): number {
  if (repos.length === 0) return 0;
  let score = 0;

  const configFiles = [
    ".gitignore", "package.json", "requirements.txt", "Makefile",
    "Dockerfile", ".eslintrc", "tsconfig.json", "setup.py",
    "Cargo.toml", "go.mod", "pom.xml", "build.gradle",
  ];

  let hasConfig = 0;
  let hasMultipleDirs = 0;

  for (const contents of repoContents) {
    if (contents.length === 0) continue;
    const hasConfigFile = contents.some((c) => configFiles.includes(c.name));
    if (hasConfigFile) hasConfig++;
    const dirs = contents.filter((c) => c.type === "dir").length;
    if (dirs >= 2) hasMultipleDirs++;
  }

  score += (hasConfig / Math.max(repos.length, 1)) * 50;
  score += (hasMultipleDirs / Math.max(repos.length, 1)) * 30;

  const avgSize = repos.reduce((sum, r) => sum + r.size, 0) / repos.length;
  if (avgSize > 50) score += 20;
  else if (avgSize > 10) score += 10;

  return Math.round(Math.min(100, score));
}

function scoreConsistency(repos: GitHubRepo[], commitCounts: number[]): number {
  if (repos.length === 0) return 0;
  let score = 0;

  const now = Date.now();
  const recentRepos = repos.filter((r) => {
    const pushed = new Date(r.pushed_at).getTime();
    const monthsAgo = (now - pushed) / (1000 * 60 * 60 * 24 * 30);
    return monthsAgo < 6;
  }).length;

  score += (recentRepos / repos.length) * 40;

  const avgCommits = commitCounts.reduce((s, c) => s + c, 0) / commitCounts.length;
  if (avgCommits > 20) score += 30;
  else if (avgCommits > 10) score += 20;
  else if (avgCommits > 5) score += 10;

  const pushDates = repos.map((r) => new Date(r.pushed_at).getTime()).sort();
  if (pushDates.length >= 2) {
    const gaps = [];
    for (let i = 1; i < pushDates.length; i++) {
      gaps.push((pushDates[i] - pushDates[i - 1]) / (1000 * 60 * 60 * 24));
    }
    const avgGap = gaps.reduce((s, g) => s + g, 0) / gaps.length;
    if (avgGap < 30) score += 30;
    else if (avgGap < 90) score += 20;
    else score += 5;
  }

  return Math.round(Math.min(100, score));
}

function scoreOrganization(repos: GitHubRepo[]): number {
  if (repos.length === 0) return 0;
  let score = 0;

  const named = repos.filter((r) => !r.name.match(/^(test|untitled|project|repo)\d*$/i)).length;
  score += (named / repos.length) * 30;

  const withDesc = repos.filter((r) => r.description && r.description.length > 0).length;
  score += (withDesc / repos.length) * 30;

  const nonFork = repos.filter((r) => !r.fork).length;
  score += (nonFork / repos.length) * 20;

  const withTopics = repos.filter((r) => r.topics && r.topics.length > 0).length;
  score += (withTopics / repos.length) * 20;

  return Math.round(Math.min(100, score));
}

function scoreImpact(repos: GitHubRepo[]): number {
  if (repos.length === 0) return 0;
  let score = 0;

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  if (totalStars > 100) score += 40;
  else if (totalStars > 20) score += 30;
  else if (totalStars > 5) score += 20;
  else if (totalStars > 0) score += 10;

  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);
  if (totalForks > 20) score += 30;
  else if (totalForks > 5) score += 20;
  else if (totalForks > 0) score += 10;

  const withIssues = repos.filter((r) => r.open_issues_count > 0).length;
  score += Math.min(15, (withIssues / Math.max(repos.length, 1)) * 15);

  const meaningfulRepos = repos.filter((r) => r.size > 100 && !r.fork).length;
  score += Math.min(15, (meaningfulRepos / Math.max(repos.length, 1)) * 15);

  return Math.round(Math.min(100, score));
}

function scoreTechnicalDepth(repos: GitHubRepo[]): number {
  if (repos.length === 0) return 0;
  let score = 0;

  const languages = new Set(repos.map((r) => r.language).filter(Boolean));
  if (languages.size >= 5) score += 35;
  else if (languages.size >= 3) score += 25;
  else if (languages.size >= 2) score += 15;
  else score += 5;

  const avgSize = repos.reduce((s, r) => s + r.size, 0) / repos.length;
  if (avgSize > 500) score += 25;
  else if (avgSize > 100) score += 15;
  else score += 5;

  const nonFork = repos.filter((r) => !r.fork).length;
  score += Math.min(20, (nonFork / Math.max(repos.length, 1)) * 20);

  if (repos.length >= 10) score += 20;
  else if (repos.length >= 5) score += 15;
  else if (repos.length >= 3) score += 10;
  else score += 5;

  return Math.round(Math.min(100, score));
}

function generateStrengths(
  scores: Record<string, number>,
  repos: GitHubRepo[],
  user: GitHubUser
): string[] {
  const strengths: string[] = [];

  if (scores.documentation >= 70) strengths.push("Strong documentation practices across repositories");
  if (scores.codeStructure >= 70) strengths.push("Well-organized code structure with proper configuration files");
  if (scores.consistency >= 70) strengths.push("Consistent coding activity and regular contributions");
  if (scores.organization >= 70) strengths.push("Clean repository naming and organization");
  if (scores.impact >= 60) strengths.push("Projects have community engagement (stars/forks)");
  if (scores.technicalDepth >= 70) strengths.push("Diverse technical skill set across multiple languages");

  const languages = new Set(repos.map((r) => r.language).filter(Boolean));
  if (languages.size >= 4) strengths.push(`Proficiency in ${languages.size} programming languages`);

  if (user.followers >= 10) strengths.push(`Active community presence with ${user.followers} followers`);
  if (repos.filter((r) => !r.fork).length >= 10) strengths.push("Large portfolio of original projects");

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  if (totalStars >= 10) strengths.push(`Projects have earned ${totalStars} total stars`);

  return strengths.length > 0 ? strengths : ["Getting started with building a GitHub portfolio"];
}

function generateRedFlags(
  scores: Record<string, number>,
  repos: GitHubRepo[],
  readmeStatuses: boolean[]
): string[] {
  const flags: string[] = [];

  const reposWithoutReadme = repos.length - readmeStatuses.filter(Boolean).length;
  if (reposWithoutReadme > repos.length * 0.5) flags.push(`${reposWithoutReadme} repositories lack README files`);

  const reposWithoutDesc = repos.filter((r) => !r.description).length;
  if (reposWithoutDesc > repos.length * 0.3) flags.push(`${reposWithoutDesc} repositories have no description`);

  if (scores.consistency < 40) flags.push("Irregular contribution pattern may signal inconsistency to recruiters");

  const now = Date.now();
  const staleRepos = repos.filter((r) => {
    const monthsAgo = (now - new Date(r.pushed_at).getTime()) / (1000 * 60 * 60 * 24 * 30);
    return monthsAgo > 12;
  }).length;
  if (staleRepos > repos.length * 0.5) flags.push(`${staleRepos} repositories haven't been updated in over a year`);

  const forkRatio = repos.filter((r) => r.fork).length / Math.max(repos.length, 1);
  if (forkRatio > 0.5) flags.push("More than half of repositories are forks, not original work");

  if (scores.documentation < 40) flags.push("Poor documentation makes it hard for recruiters to evaluate projects");

  const noLicense = repos.filter((r) => !r.license).length;
  if (noLicense > repos.length * 0.7) flags.push("Most repositories lack a license file");

  return flags;
}

function generateRecommendations(
  scores: Record<string, number>,
  repos: GitHubRepo[],
  readmeStatuses: boolean[],
  user: GitHubUser
): string[] {
  const recs: string[] = [];

  if (scores.documentation < 70) {
    const missing = repos.filter((_, i) => !readmeStatuses[i]).map((r) => r.name).slice(0, 3);
    if (missing.length > 0) {
      recs.push(`Add detailed README files to: ${missing.join(", ")}. Include project purpose, setup instructions, screenshots, and tech stack.`);
    }
  }

  const noDesc = repos.filter((r) => !r.description).map((r) => r.name).slice(0, 3);
  if (noDesc.length > 0) {
    recs.push(`Add descriptions to repositories: ${noDesc.join(", ")}. A clear one-liner helps recruiters quickly understand your project.`);
  }

  if (scores.consistency < 60) {
    recs.push("Aim for regular commits - even small improvements count. Recruiters look for consistent activity over bursts of work.");
  }

  const noTopics = repos.filter((r) => !r.topics || r.topics.length === 0).length;
  if (noTopics > repos.length * 0.5) {
    recs.push("Add topics/tags to your repositories to improve discoverability and show what technologies you use.");
  }

  if (scores.impact < 50) {
    recs.push("Pin your best 6 repositories on your GitHub profile. Choose projects that demonstrate different skills and have good documentation.");
  }

  if (!user.bio) {
    recs.push("Add a professional bio to your GitHub profile. Include your role, interests, and what you're working on.");
  }

  if (scores.codeStructure < 60) {
    recs.push("Improve code organization: add .gitignore files, use consistent folder structures, and include configuration files like package.json or requirements.txt.");
  }

  const noLicense = repos.filter((r) => !r.license && !r.fork).map((r) => r.name).slice(0, 3);
  if (noLicense.length > 0) {
    recs.push(`Add licenses to: ${noLicense.join(", ")}. MIT License is a good default for open-source projects.`);
  }

  if (scores.technicalDepth < 50) {
    recs.push("Diversify your portfolio by working on projects in different languages or domains. This signals adaptability to employers.");
  }

  return recs.slice(0, 8);
}

export async function analyzeGitHubProfile(username: string): Promise<InsertAnalysis> {
  const user: GitHubUser = await fetchGitHub(`https://api.github.com/users/${username}`);

  let allRepos: GitHubRepo[] = await fetchGitHub(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed&type=owner`
  );

  allRepos = allRepos.filter((r) => !r.fork);
  const topRepos = allRepos.slice(0, 15);

  const readmePromises = topRepos.map((r) => fetchRepoReadme(username, r.name));
  const contentsPromises = topRepos.map((r) => fetchRepoContents(username, r.name));
  const commitPromises = topRepos.map((r) => fetchCommitActivity(username, r.name));

  const [readmeStatuses, repoContents, commitCounts] = await Promise.all([
    Promise.all(readmePromises),
    Promise.all(contentsPromises),
    Promise.all(commitPromises),
  ]);

  const docScore = scoreDocumentation(topRepos, readmeStatuses);
  const codeScore = scoreCodeStructure(topRepos, repoContents);
  const consistScore = scoreConsistency(topRepos, commitCounts);
  const orgScore = scoreOrganization(allRepos);
  const impScore = scoreImpact(allRepos);
  const techScore = scoreTechnicalDepth(allRepos);

  const overallScore = Math.round(
    docScore * 0.2 + codeScore * 0.15 + consistScore * 0.2 +
    orgScore * 0.15 + impScore * 0.15 + techScore * 0.15
  );

  const scores = {
    documentation: docScore,
    codeStructure: codeScore,
    consistency: consistScore,
    organization: orgScore,
    impact: impScore,
    technicalDepth: techScore,
  };

  const languageCounts: Record<string, number> = {};
  for (const repo of allRepos) {
    if (repo.language) {
      languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
    }
  }

  const repoDetails: RepoDetail[] = topRepos.map((repo, i) => {
    const repoScore = Math.round(
      (readmeStatuses[i] ? 25 : 0) +
      (repo.description ? 15 : 0) +
      (repo.license ? 10 : 0) +
      (repo.topics && repo.topics.length > 0 ? 10 : 0) +
      Math.min(20, commitCounts[i]) +
      Math.min(10, repo.stargazers_count * 2) +
      Math.min(10, repo.size > 50 ? 10 : repo.size > 10 ? 5 : 0)
    );

    const suggestions: string[] = [];
    if (!readmeStatuses[i]) suggestions.push("Add a README with project description, setup instructions, and screenshots");
    if (!repo.description) suggestions.push("Add a repository description");
    if (!repo.license) suggestions.push("Add a license file (e.g., MIT)");
    if (!repo.topics || repo.topics.length === 0) suggestions.push("Add topic tags for discoverability");
    if (commitCounts[i] < 5) suggestions.push("Increase commit frequency to show active development");

    return {
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      hasReadme: readmeStatuses[i],
      hasLicense: repo.license !== null,
      lastUpdated: repo.pushed_at,
      score: Math.min(100, repoScore),
      suggestions,
    };
  });

  return {
    githubUsername: user.login,
    avatarUrl: user.avatar_url,
    profileUrl: user.html_url,
    name: user.name,
    bio: user.bio,
    publicRepos: user.public_repos,
    followers: user.followers,
    following: user.following,
    overallScore,
    documentationScore: docScore,
    codeStructureScore: codeScore,
    consistencyScore: consistScore,
    organizationScore: orgScore,
    impactScore: impScore,
    technicalDepthScore: techScore,
    strengths: generateStrengths(scores, allRepos, user),
    redFlags: generateRedFlags(scores, allRepos, readmeStatuses),
    recommendations: generateRecommendations(scores, allRepos, readmeStatuses, user),
    topLanguages: languageCounts,
    repoDetails,
  };
}
