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
} from "lucide-react";

function getScoreColor(score: number): string {
  if (score >= 71) return "hsl(142 72% 29%)";
  if (score >= 41) return "hsl(38 92% 50%)";
  return "hsl(0 84% 60%)";
}

function getScoreTextClass(score: number): string {
  if (score >= 71) return "text-green-400";
  if (score >= 41) return "text-amber-400";
  return "text-red-400";
}

function getScoreBgClass(score: number): string {
  if (score >= 71) return "bg-green-500/20 text-green-400";
  if (score >= 41) return "bg-amber-500/20 text-amber-400";
  return "bg-red-500/20 text-red-400";
}

function CircularScore({
  score,
  size = 180,
}: {
  score: number;
  size?: number;
}) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`text-4xl font-bold ${getScoreTextClass(score)}`}
          data-testid="text-overall-score"
        >
          {score}
        </span>
        <span className="text-sm text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

const DIMENSION_CONFIG = [
  { key: "documentationScore" as const, label: "Documentation", icon: FileText },
  { key: "codeStructureScore" as const, label: "Code Structure", icon: Code2 },
  { key: "consistencyScore" as const, label: "Consistency", icon: RefreshCw },
  { key: "organizationScore" as const, label: "Organization", icon: FolderTree },
  { key: "impactScore" as const, label: "Impact", icon: TrendingUp },
  { key: "technicalDepthScore" as const, label: "Technical Depth", icon: Layers },
];

const CHART_COLORS = [
  "hsl(217 91% 60%)",
  "hsl(142 72% 42%)",
  "hsl(38 92% 50%)",
  "hsl(280 65% 60%)",
  "hsl(0 84% 60%)",
  "hsl(190 80% 50%)",
  "hsl(330 70% 55%)",
  "hsl(60 80% 50%)",
];

function RepoCard({ repo }: { repo: RepoDetail }) {
  return (
    <AccordionItem value={repo.name} data-testid={`accordion-repo-${repo.name}`}>
      <AccordionTrigger className="px-4" data-testid={`trigger-repo-${repo.name}`}>
        <div className="flex items-center gap-3 flex-1 flex-wrap">
          <span className="font-semibold">{repo.name}</span>
          {repo.language && (
            <Badge variant="outline" className="text-xs">
              {repo.language}
            </Badge>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground ml-auto mr-4 flex-wrap">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3" />
              {repo.stars}
            </span>
            <span className="flex items-center gap-1">
              <GitFork className="w-3 h-3" />
              {repo.forks}
            </span>
            <span
              className={`font-semibold ${getScoreTextClass(repo.score)}`}
              data-testid={`text-repo-score-${repo.name}`}
            >
              {repo.score}/100
            </span>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4">
        <div className="space-y-3">
          {repo.description && (
            <p className="text-sm text-muted-foreground">{repo.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm flex-wrap">
            <span className="flex items-center gap-1">
              <FileCheck className="w-3 h-3" />
              README: {repo.hasReadme ? (
                <span className="text-green-400">Yes</span>
              ) : (
                <span className="text-red-400">No</span>
              )}
            </span>
            <span className="flex items-center gap-1">
              <Scale className="w-3 h-3" />
              License: {repo.hasLicense ? (
                <span className="text-green-400">Yes</span>
              ) : (
                <span className="text-red-400">No</span>
              )}
            </span>
            <span className="text-muted-foreground">
              Updated: {new Date(repo.lastUpdated).toLocaleDateString()}
            </span>
          </div>
          {repo.suggestions.length > 0 && (
            <div className="space-y-1">
              <p className="text-sm font-medium flex items-center gap-1">
                <Lightbulb className="w-3 h-3 text-amber-400" />
                Suggestions
              </p>
              <ul className="space-y-1">
                {repo.suggestions.map((suggestion, i) => (
                  <li
                    key={i}
                    className="text-sm text-muted-foreground pl-4"
                    data-testid={`text-suggestion-${repo.name}-${i}`}
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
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
        <div className="max-w-5xl mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="flex flex-col items-center gap-4 mb-8">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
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
        <Card>
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-destructive mx-auto mb-3" />
            <p className="font-semibold mb-2">Analysis not found</p>
            <p className="text-sm text-muted-foreground mb-4">
              {error?.message ?? "Could not load the analysis."}
            </p>
            <Button
              variant="outline"
              onClick={() => setLocation("/")}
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

  const languageData = Object.entries(analysis.topLanguages ?? {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mb-6"
            data-testid="button-back-home"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>

          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <Avatar className="w-20 h-20">
                  <AvatarImage
                    src={analysis.avatarUrl ?? undefined}
                    alt={analysis.githubUsername}
                    data-testid="img-profile-avatar"
                  />
                  <AvatarFallback className="text-2xl">
                    {analysis.githubUsername.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-center md:text-left">
                  <div className="flex items-center gap-2 justify-center md:justify-start flex-wrap">
                    <h1
                      className="text-2xl font-bold"
                      data-testid="text-profile-username"
                    >
                      {analysis.githubUsername}
                    </h1>
                    {analysis.profileUrl && (
                      <a
                        href={analysis.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="link-github-profile"
                      >
                        <ExternalLink className="w-4 h-4 text-muted-foreground" />
                      </a>
                    )}
                  </div>
                  {analysis.name && (
                    <p
                      className="text-muted-foreground"
                      data-testid="text-profile-name"
                    >
                      {analysis.name}
                    </p>
                  )}
                  {analysis.bio && (
                    <p
                      className="text-sm text-muted-foreground mt-1"
                      data-testid="text-profile-bio"
                    >
                      {analysis.bio}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground justify-center md:justify-start flex-wrap">
                    <span
                      className="flex items-center gap-1"
                      data-testid="text-profile-repos"
                    >
                      <GitBranch className="w-3 h-3" />
                      {analysis.publicRepos ?? 0} repos
                    </span>
                    <span
                      className="flex items-center gap-1"
                      data-testid="text-profile-followers"
                    >
                      <Users className="w-3 h-3" />
                      {analysis.followers ?? 0} followers
                    </span>
                    <span
                      className="flex items-center gap-1"
                      data-testid="text-profile-following"
                    >
                      <BookOpen className="w-3 h-3" />
                      {analysis.following ?? 0} following
                    </span>
                  </div>
                </div>
                <CircularScore score={analysis.overallScore} />
              </div>
            </CardContent>
          </Card>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-lg font-semibold mb-4" data-testid="text-dimension-scores-title">
              Dimension Scores
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {DIMENSION_CONFIG.map(({ key, label, icon: Icon }) => {
                const score = analysis[key] as number;
                return (
                  <Card key={key} data-testid={`card-dimension-${key}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{label}</span>
                        <span
                          className={`ml-auto text-lg font-bold ${getScoreTextClass(score)}`}
                          data-testid={`text-score-${key}`}
                        >
                          {score}
                        </span>
                      </div>
                      <Progress
                        value={score}
                        className="h-2"
                        data-testid={`progress-${key}`}
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center gap-2 pb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <CardTitle className="text-base" data-testid="text-strengths-title">
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analysis.strengths.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No strengths identified.</p>
                  ) : (
                    <ul className="space-y-2">
                      {analysis.strengths.map((s, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm"
                          data-testid={`text-strength-${i}`}
                        >
                          <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center gap-2 pb-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <CardTitle className="text-base" data-testid="text-red-flags-title">
                    Red Flags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analysis.redFlags.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No red flags found.</p>
                  ) : (
                    <ul className="space-y-2">
                      {analysis.redFlags.map((f, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm"
                          data-testid={`text-red-flag-${i}`}
                        >
                          <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <Card>
              <CardHeader className="flex flex-row items-center gap-2 pb-2">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                <CardTitle className="text-base" data-testid="text-recommendations-title">
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analysis.recommendations.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No recommendations at this time.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {analysis.recommendations.map((r, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm"
                        data-testid={`text-recommendation-${i}`}
                      >
                        <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {languageData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="mb-8"
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base" data-testid="text-languages-title">
                    Top Languages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64" data-testid="chart-languages">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={languageData}
                        layout="vertical"
                        margin={{ top: 0, right: 20, bottom: 0, left: 80 }}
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
                            borderRadius: 6,
                            color: "hsl(210 20% 92%)",
                          }}
                          formatter={(value: number) => [
                            `${value} repos`,
                            "Count",
                          ]}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {languageData.map((_, index) => (
                            <Cell
                              key={index}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {analysis.repoDetails && analysis.repoDetails.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-8"
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base" data-testid="text-repos-title">
                    Repository Details ({analysis.repoDetails.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="multiple">
                    {analysis.repoDetails.map((repo) => (
                      <RepoCard key={repo.name} repo={repo} />
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
