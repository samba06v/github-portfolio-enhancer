import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  PieChart,
  Pie,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import AnimatedCounter from "@/components/AnimatedCounter";
import type { Analysis, RepoDetail } from "@shared/schema";
import {
  ArrowLeft,
  FileText,
  Code2,
  RefreshCw,
  FolderTree,
  TrendingUp,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Star,
  GitFork,
  FileCheck,
  Scale,
  ExternalLink,
  Users,
  GitBranch,
  BookOpen,
  ArrowRight,
  Download,
  Share2,
} from "lucide-react";

function getScoreColor(score: number): string {
  if (score >= 80) return "hsl(160 84% 39%)";
  if (score >= 60) return "hsl(217 91% 60%)";
  if (score >= 40) return "hsl(38 92% 50%)";
  return "hsl(0 84% 60%)";
}

function getScoreTextClass(score: number): string {
  if (score >= 80) return "score-excellent";
  if (score >= 60) return "score-good";
  if (score >= 40) return "score-average";
  return "score-poor";
}

function getScoreBgClass(score: number): string {
  if (score >= 80) return "score-bg-excellent";
  if (score >= 60) return "score-bg-good";
  if (score >= 40) return "score-bg-average";
  return "score-bg-poor";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Needs Work";
  return "Poor";
}

function CircularScore({
  score,
  size = 200,
}: {
  score: number;
  size?: number;
}) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div className="relative inline-flex items-center justify-center animate-score-glow">
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.3}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={score >= 60 ? "url(#scoreGrad)" : color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <AnimatedCounter
          end={score}
          duration={1500}
          className={`text-5xl font-display font-bold ${getScoreTextClass(score)}`}
        />
        <span className="text-sm text-muted-foreground mt-1">/ 100</span>
        <Badge
          className={`mt-2 ${getScoreBgClass(score)} border font-medium text-xs`}
        >
          {getScoreLabel(score)}
        </Badge>
      </div>
    </div>
  );
}

const DIMENSION_CONFIG = [
  { key: "documentationScore" as const, label: "Documentation", icon: FileText, color: "#60a5fa", desc: "README quality, descriptions, licenses" },
  { key: "codeStructureScore" as const, label: "Code Structure", icon: Code2, color: "#a78bfa", desc: "Config files, folder organization" },
  { key: "consistencyScore" as const, label: "Consistency", icon: RefreshCw, color: "#34d399", desc: "Commit frequency, activity patterns" },
  { key: "organizationScore" as const, label: "Organization", icon: FolderTree, color: "#fbbf24", desc: "Naming, descriptions, original work" },
  { key: "impactScore" as const, label: "Impact", icon: TrendingUp, color: "#f97316", desc: "Stars, forks, community engagement" },
  { key: "technicalDepthScore" as const, label: "Technical Depth", icon: Layers, color: "#ec4899", desc: "Language diversity, project scale" },
];

const CHART_COLORS = [
  "#60a5fa", "#a78bfa", "#34d399", "#fbbf24", "#f97316", "#ec4899",
  "#06b6d4", "#84cc16",
];

const PIE_COLORS = [
  "#60a5fa", "#a78bfa", "#34d399", "#fbbf24", "#f97316", "#ec4899",
  "#06b6d4", "#84cc16",
];

function RepoCard({ repo, index }: { repo: RepoDetail; index: number }) {
  return (
    <AccordionItem value={repo.name} data-testid={`accordion-repo-${repo.name}`} className="border-b border-border/50">
      <AccordionTrigger className="px-4 py-3 hover:no-underline" data-testid={`trigger-repo-${repo.name}`}>
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center text-sm font-display font-bold text-muted-foreground">
            {index + 1}
          </div>
          <div className="flex-1 text-left min-w-0">
            <span className="font-semibold block truncate">{repo.name}</span>
            {repo.description && (
              <span className="text-xs text-muted-foreground block truncate">{repo.description}</span>
            )}
          </div>
          <div className="flex items-center gap-3 text-sm flex-wrap">
            {repo.language && (
              <Badge variant="outline" className="text-xs">
                {repo.language}
              </Badge>
            )}
            <span className="flex items-center gap-1 text-muted-foreground">
              <Star className="w-3 h-3" />
              {repo.stars}
            </span>
            <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${getScoreBgClass(repo.score)} border`}>
              {repo.score}
            </div>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4">
        <div className="space-y-4 pl-11">
          <div className="flex items-center gap-6 text-sm flex-wrap">
            <span className="flex items-center gap-1.5">
              <FileCheck className="w-4 h-4" />
              README:{" "}
              {repo.hasReadme ? (
                <span className="text-green-400 font-medium">✓</span>
              ) : (
                <span className="text-red-400 font-medium">✗</span>
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <Scale className="w-4 h-4" />
              License:{" "}
              {repo.hasLicense ? (
                <span className="text-green-400 font-medium">✓</span>
              ) : (
                <span className="text-red-400 font-medium">✗</span>
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <GitFork className="w-4 h-4" />
              {repo.forks} forks
            </span>
            <span className="text-muted-foreground">
              Updated {new Date(repo.lastUpdated).toLocaleDateString()}
            </span>
          </div>
          {/* Score bar */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Repo Score</span>
              <span className={`font-bold ${getScoreTextClass(repo.score)}`}>{repo.score}/100</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: getScoreColor(repo.score) }}
                initial={{ width: 0 }}
                animate={{ width: `${repo.score}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
          {repo.suggestions.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                Improvements
              </p>
              <div className="space-y-1.5">
                {repo.suggestions.map((suggestion, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-sm text-muted-foreground bg-amber-500/5 rounded-lg px-3 py-2"
                    data-testid={`text-suggestion-${repo.name}-${i}`}
                  >
                    <span className="text-amber-400 font-medium shrink-0">{i + 1}.</span>
                    {suggestion}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export default function Results() {
  const [, params] = useRoute("/results/:id");
  const [, setLocation] = useLocation();
  const id = params?.id;

  const { data: analysis, isLoading, error } = useQuery<Analysis>({
    queryKey: ["/api/analyses", id],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="flex flex-col items-center gap-4 mb-8">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="glass-card border-0">
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-6 w-16" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="glass-card border-0">
          <CardContent className="p-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <p className="font-display font-semibold text-xl mb-2">Analysis Not Found</p>
            <p className="text-sm text-muted-foreground mb-6">
              {error?.message ?? "Could not load the analysis."}
            </p>
            <Button
              onClick={() => setLocation("/")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              data-testid="button-back-error"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const radarData = DIMENSION_CONFIG.map(({ key, label }) => ({
    dimension: label,
    score: analysis[key] as number,
    fullMark: 100,
  }));

  const languageData = Object.entries(analysis.topLanguages ?? {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  const totalLangRepos = languageData.reduce((s, l) => s + l.value, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* NAV */}
          <div className="flex items-center justify-between mb-8">
            <Button
              variant="ghost"
              onClick={() => setLocation("/")}
              className="group"
              data-testid="button-back-home"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Code2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-sm">GitProof</span>
            </div>
          </div>

          {/* ===== PROFILE HEADER ===== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="mb-8 glass-card border-0 gradient-border overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row items-center gap-8">
                  <Avatar className="w-24 h-24 ring-4 ring-blue-500/20 shadow-lg shadow-blue-500/10">
                    <AvatarImage
                      src={analysis.avatarUrl ?? undefined}
                      alt={analysis.githubUsername}
                      data-testid="img-profile-avatar"
                    />
                    <AvatarFallback className="text-3xl bg-gradient-to-br from-blue-500 to-purple-600 text-white font-display font-bold">
                      {analysis.githubUsername.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-center lg:text-left">
                    <div className="flex items-center gap-3 justify-center lg:justify-start flex-wrap">
                      <h1
                        className="font-display text-3xl font-bold"
                        data-testid="text-profile-username"
                      >
                        {analysis.githubUsername}
                      </h1>
                      {analysis.profileUrl && (
                        <a
                          href={analysis.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-blue-400 transition-colors"
                          data-testid="link-github-profile"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                    {analysis.name && (
                      <p
                        className="text-lg text-muted-foreground mt-1"
                        data-testid="text-profile-name"
                      >
                        {analysis.name}
                      </p>
                    )}
                    {analysis.bio && (
                      <p
                        className="text-sm text-muted-foreground mt-2 max-w-lg"
                        data-testid="text-profile-bio"
                      >
                        {analysis.bio}
                      </p>
                    )}
                    <div className="flex items-center gap-6 mt-4 justify-center lg:justify-start flex-wrap">
                      <div className="flex items-center gap-2" data-testid="text-profile-repos">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <GitBranch className="w-4 h-4 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{analysis.publicRepos ?? 0}</p>
                          <p className="text-xs text-muted-foreground">Repos</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2" data-testid="text-profile-followers">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                          <Users className="w-4 h-4 text-purple-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{analysis.followers ?? 0}</p>
                          <p className="text-xs text-muted-foreground">Followers</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2" data-testid="text-profile-following">
                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-green-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{analysis.following ?? 0}</p>
                          <p className="text-xs text-muted-foreground">Following</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <CircularScore score={analysis.overallScore} />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* ===== RADAR + DIMENSION SCORES ===== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2" data-testid="text-dimension-scores-title">
              <Layers className="w-5 h-5 text-blue-400" />
              Dimension Breakdown
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-8">
              {/* Radar Chart */}
              <Card className="lg:col-span-2 glass-card border-0">
                <CardContent className="p-4 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={radarData} outerRadius="75%">
                      <PolarGrid stroke="hsl(215 20% 25%)" />
                      <PolarAngleAxis
                        dataKey="dimension"
                        tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={false}
                        axisLine={false}
                      />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#60a5fa"
                        fill="#60a5fa"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Dimension Cards */}
              <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {DIMENSION_CONFIG.map(({ key, label, icon: Icon, color, desc }, i) => {
                  const score = analysis[key] as number;
                  return (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.05 }}
                    >
                      <Card
                        className="glass-card border-0 h-full"
                        style={{ borderLeft: `3px solid ${color}` }}
                        data-testid={`card-dimension-${key}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center"
                              style={{ background: `${color}15` }}
                            >
                              <Icon className="w-4 h-4" style={{ color }} />
                            </div>
                            <span className="text-xs text-muted-foreground flex-1">{label}</span>
                          </div>
                          <div className="flex items-end gap-1.5 mb-2">
                            <AnimatedCounter
                              end={score}
                              className={`text-2xl font-display font-bold ${getScoreTextClass(score)}`}
                            />
                            <span className="text-xs text-muted-foreground mb-1">/100</span>
                          </div>
                          <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              style={{ background: color }}
                              initial={{ width: 0 }}
                              animate={{ width: `${score}%` }}
                              transition={{ duration: 1, delay: 0.3 + i * 0.05 }}
                            />
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-2 leading-tight">{desc}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* ===== STRENGTHS / RED FLAGS / RECOMMENDATIONS ===== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
            {/* Strengths */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="glass-card border-0 accent-green h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2" data-testid="text-strengths-title">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    </div>
                    <span>Strengths</span>
                    <Badge variant="outline" className="ml-auto text-green-400 border-green-500/30 text-xs">
                      {analysis.strengths.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {analysis.strengths.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No strengths identified yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {analysis.strengths.map((s, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 text-sm bg-green-500/5 rounded-lg px-3 py-2"
                          data-testid={`text-strength-${i}`}
                        >
                          <span className="text-green-400 font-bold shrink-0 font-display">{i + 1}</span>
                          <span className="text-muted-foreground leading-relaxed">{s}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Red Flags */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Card className="glass-card border-0 accent-red h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2" data-testid="text-red-flags-title">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    </div>
                    <span>Red Flags</span>
                    <Badge variant="outline" className="ml-auto text-red-400 border-red-500/30 text-xs">
                      {analysis.redFlags.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {analysis.redFlags.length === 0 ? (
                    <div className="text-center py-4">
                      <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No red flags found! Great job.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {analysis.redFlags.map((f, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 text-sm bg-red-500/5 rounded-lg px-3 py-2"
                          data-testid={`text-red-flag-${i}`}
                        >
                          <span className="text-red-400 font-bold shrink-0 font-display">{i + 1}</span>
                          <span className="text-muted-foreground leading-relaxed">{f}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="glass-card border-0 accent-amber h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2" data-testid="text-recommendations-title">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <Lightbulb className="w-4 h-4 text-amber-400" />
                    </div>
                    <span>Recommendations</span>
                    <Badge variant="outline" className="ml-auto text-amber-400 border-amber-500/30 text-xs">
                      {analysis.recommendations.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {analysis.recommendations.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recommendations at this time.</p>
                  ) : (
                    <div className="space-y-2">
                      {analysis.recommendations.map((r, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 text-sm bg-amber-500/5 rounded-lg px-3 py-2"
                          data-testid={`text-recommendation-${i}`}
                        >
                          <span className="text-amber-400 font-bold shrink-0 font-display">{i + 1}</span>
                          <span className="text-muted-foreground leading-relaxed">{r}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* ===== LANGUAGES ===== */}
          {languageData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="mb-8"
            >
              <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2" data-testid="text-languages-title">
                <Code2 className="w-5 h-5 text-purple-400" />
                Language Distribution
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Donut Chart */}
                <Card className="glass-card border-0">
                  <CardContent className="p-4 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={languageData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={110}
                          dataKey="value"
                          stroke="none"
                          paddingAngle={2}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {languageData.map((_, index) => (
                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: "hsl(220 35% 14%)",
                            border: "1px solid hsl(215 20% 22%)",
                            borderRadius: 8,
                            color: "hsl(210 20% 92%)",
                            fontSize: 12,
                          }}
                          formatter={(value: number) => [`${value} repos`, "Count"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Bar Chart */}
                <Card className="glass-card border-0">
                  <CardContent className="p-4" data-testid="chart-languages">
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart
                        data={languageData}
                        layout="vertical"
                        margin={{ top: 5, right: 20, bottom: 5, left: 80 }}
                      >
                        <XAxis type="number" hide />
                        <YAxis
                          dataKey="name"
                          type="category"
                          tick={{ fill: "hsl(215 14% 55%)", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                          width={75}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: "hsl(220 35% 14%)",
                            border: "1px solid hsl(215 20% 22%)",
                            borderRadius: 8,
                            color: "hsl(210 20% 92%)",
                            fontSize: 12,
                          }}
                          formatter={(value: number) => [
                            `${value} repos (${totalLangRepos ? ((value / totalLangRepos) * 100).toFixed(0) : 0}%)`,
                            "Count",
                          ]}
                        />
                        <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                          {languageData.map((_, index) => (
                            <Cell
                              key={index}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {/* ===== REPOSITORY DETAILS ===== */}
          {analysis.repoDetails && analysis.repoDetails.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-8"
            >
              <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2" data-testid="text-repos-title">
                <GitBranch className="w-5 h-5 text-green-400" />
                Repository Details
                <Badge variant="outline" className="text-xs">{analysis.repoDetails.length} repos</Badge>
              </h2>
              <Card className="glass-card border-0">
                <CardContent className="p-0">
                  <Accordion type="multiple">
                    {analysis.repoDetails.map((repo, i) => (
                      <RepoCard key={repo.name} repo={repo} index={i} />
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ===== CTA FOOTER ===== */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="mb-8"
          >
            <Card className="glass-card border-0 gradient-border">
              <CardContent className="p-8 text-center">
                <h3 className="font-display text-2xl font-bold mb-2">
                  Analyze Another Profile
                </h3>
                <p className="text-muted-foreground mb-6">
                  Compare portfolios or check a colleague's profile
                </p>
                <Button
                  onClick={() => setLocation("/")}
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-blue-500/25"
                >
                  Analyze Another Profile
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Footer */}
          <footer className="border-t border-border/50 py-6 text-center">
            <p className="text-xs text-muted-foreground">
              GitProof — GitHub Portfolio Analyzer & Enhancer · Built for UnsaidTalks Hackathon
            </p>
          </footer>
        </motion.div>
      </div>
    </div>
  );
}
