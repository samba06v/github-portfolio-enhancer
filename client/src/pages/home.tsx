import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ParticleBackground from "@/components/ParticleBackground";
import type { Analysis } from "@shared/schema";
import {
  Search,
  GitBranch,
  Star,
  Users,
  ArrowRight,
  Loader2,
  Trash2,
  Clock,
  Code2,
  FileText,
  Target,
  Zap,
  Shield,
  TrendingUp,
  Github,
  ChevronDown,
} from "lucide-react";

const LOADING_MESSAGES = [
  "Connecting to GitHub API...",
  "Fetching repositories...",
  "Analyzing code structure...",
  "Evaluating documentation quality...",
  "Checking commit consistency...",
  "Measuring technical depth...",
  "Calculating impact score...",
  "Generating recommendations...",
];

function extractUsername(input: string): string {
  const trimmed = input.trim();
  const githubUrlMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)/
  );
  if (githubUrlMatch) return githubUrlMatch[1];
  return trimmed.replace(/^@/, "");
}

function getScoreColor(score: number): string {
  if (score >= 80) return "score-excellent";
  if (score >= 60) return "score-good";
  if (score >= 40) return "score-average";
  return "score-poor";
}

const FEATURES = [
  {
    icon: Target,
    title: "6 Scoring Dimensions",
    desc: "Documentation, Code Structure, Consistency, Organization, Impact & Technical Depth",
    color: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-400",
  },
  {
    icon: Zap,
    title: "Actionable Insights",
    desc: "Get specific, repo-level recommendations that make your profile stand out to recruiters",
    color: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-400",
  },
  {
    icon: Shield,
    title: "Red Flag Detection",
    desc: "Identify exactly what recruiters notice negatively and fix issues before they cost you",
    color: "from-red-500/20 to-pink-500/20",
    iconColor: "text-red-400",
  },
  {
    icon: TrendingUp,
    title: "Recruiter Perspective",
    desc: "Understand how hiring managers actually evaluate GitHub profiles and what they look for",
    color: "from-green-500/20 to-emerald-500/20",
    iconColor: "text-green-400",
  },
];

const STEPS = [
  { num: "01", title: "Enter Profile", desc: "Paste any GitHub username or profile URL" },
  { num: "02", title: "AI Analysis", desc: "We analyze repos, commits, docs & structure" },
  { num: "03", title: "Get Your Score", desc: "Receive a detailed recruiter-ready report" },
];

export default function Home() {
  const [username, setUsername] = useState("");
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: analyses, isLoading: isLoadingAnalyses } = useQuery<Analysis[]>({
    queryKey: ["/api/analyses"],
  });

  const analyzeMutation = useMutation({
    mutationFn: async (githubUsername: string) => {
      const res = await apiRequest("POST", "/api/analyses", { githubUsername });
      return (await res.json()) as Analysis;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
      setLocation(`/results/${data.id}`);
    },
    onError: (err: Error) => {
      toast({
        title: "Analysis failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/analyses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
    },
  });

  useEffect(() => {
    if (!analyzeMutation.isPending) return;
    const interval = setInterval(() => {
      setLoadingMsgIndex((prev) => {
        if (prev >= LOADING_MESSAGES.length - 1) return prev;
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(interval);
  }, [analyzeMutation.isPending]);

  const handleAnalyze = () => {
    const extracted = extractUsername(username);
    if (!extracted) {
      toast({
        title: "Invalid input",
        description: "Please enter a GitHub username or profile URL.",
        variant: "destructive",
      });
      return;
    }
    setLoadingMsgIndex(0);
    analyzeMutation.mutate(extracted);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !analyzeMutation.isPending) {
      handleAnalyze();
    }
  };

  const recentAnalyses = analyses?.slice(0, 5) ?? [];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <ParticleBackground />

      {/* ===== HERO SECTION ===== */}
      <div className="relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Nav */}
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-between py-6"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-lg">GitProof</span>
            </div>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="w-4 h-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </motion.nav>

          {/* Hero */}
          <div className="text-center pt-12 sm:pt-20 pb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge
                variant="outline"
                className="mb-6 px-4 py-1.5 text-sm border-blue-500/30 text-blue-400"
              >
                ✨ AI-Powered GitHub Analysis
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
              data-testid="text-app-title"
            >
              Turn Repositories Into
              <br />
              <span className="gradient-text">Recruiter-Ready Proof</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
              data-testid="text-app-description"
            >
              Analyze any GitHub profile in seconds. Get an objective portfolio score,
              identify red flags, and receive actionable recommendations to impress recruiters.
            </motion.p>

            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="max-w-2xl mx-auto mb-6"
            >
              <div className="glass-card rounded-2xl p-2 animate-pulse-glow">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      data-testid="input-github-username"
                      placeholder="Enter GitHub username or profile URL..."
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={analyzeMutation.isPending}
                      className="pl-12 h-14 text-base bg-background/50 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-blue-500/50"
                    />
                  </div>
                  <Button
                    data-testid="button-analyze"
                    onClick={handleAnalyze}
                    disabled={analyzeMutation.isPending || !username.trim()}
                    size="lg"
                    className="h-14 px-8 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-base shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-blue-500/40"
                  >
                    {analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Analyze Profile
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm text-muted-foreground"
            >
              Try: <button onClick={() => setUsername("torvalds")} className="text-blue-400 hover:underline">torvalds</button>
              {" · "}
              <button onClick={() => setUsername("sindresorhus")} className="text-blue-400 hover:underline">sindresorhus</button>
              {" · "}
              <button onClick={() => setUsername("tj")} className="text-blue-400 hover:underline">tj</button>
            </motion.p>
          </div>

          {/* Loading Overlay */}
          <AnimatePresence>
            {analyzeMutation.isPending && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
              >
                <div className="glass-card-strong rounded-3xl p-10 max-w-md w-full mx-4 text-center">
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 rounded-full border-4 border-muted" />
                    <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
                    <div className="absolute inset-3 rounded-full border-4 border-purple-500 border-b-transparent animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                    <Code2 className="absolute inset-0 m-auto w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="font-display font-semibold text-xl mb-2">Analyzing Profile</h3>
                  <div className="space-y-3 mb-6">
                    {LOADING_MESSAGES.map((msg, i) => (
                      <motion.div
                        key={msg}
                        initial={{ opacity: 0.3 }}
                        animate={{
                          opacity: i <= loadingMsgIndex ? 1 : 0.3,
                        }}
                        className="flex items-center gap-3 text-sm"
                      >
                        {i < loadingMsgIndex ? (
                          <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                            <div className="w-2 h-2 rounded-full bg-green-400" />
                          </div>
                        ) : i === loadingMsgIndex ? (
                          <Loader2 className="w-5 h-5 text-blue-400 animate-spin shrink-0" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border border-muted-foreground/20 shrink-0" />
                        )}
                        <span className={i <= loadingMsgIndex ? "text-foreground" : "text-muted-foreground"}>
                          {msg}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: `${((loadingMsgIndex + 1) / LOADING_MESSAGES.length) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex justify-center py-8"
          >
            <ChevronDown className="w-5 h-5 text-muted-foreground animate-bounce" />
          </motion.div>

          {/* ===== FEATURES ===== */}
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="py-12"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-center mb-3">
              What We Analyze
            </h2>
            <p className="text-muted-foreground text-center mb-10 max-w-lg mx-auto">
              A comprehensive evaluation of your GitHub presence across every dimension recruiters care about.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FEATURES.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full glass-card border-0 hover:scale-[1.02] transition-transform duration-300">
                    <CardContent className="p-6">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                        <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ===== HOW IT WORKS ===== */}
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="py-12"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-center mb-10">
              How It Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {STEPS.map((step, i) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="text-center"
                >
                  <div className="text-5xl font-display font-bold gradient-text mb-3">{step.num}</div>
                  <h3 className="font-semibold text-lg mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ===== RECENT ANALYSES ===== */}
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="py-12 pb-20"
          >
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h2
                className="font-display text-xl font-semibold"
                data-testid="text-recent-analyses-title"
              >
                Recent Analyses
              </h2>
            </div>

            {isLoadingAnalyses ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="glass-card border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-48" />
                        </div>
                        <Skeleton className="h-8 w-16" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : recentAnalyses.length === 0 ? (
              <Card className="glass-card border-0">
                <CardContent className="p-10 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <GitBranch className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p
                    className="text-muted-foreground text-lg mb-2"
                    data-testid="text-no-analyses"
                  >
                    No analyses yet
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Enter a GitHub username above to generate your first portfolio report.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {recentAnalyses.map((analysis, index) => (
                  <motion.div
                    key={analysis.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <Card
                      className="glass-card border-0 hover:scale-[1.01] transition-all duration-300 cursor-pointer group"
                      data-testid={`card-analysis-${analysis.id}`}
                      onClick={() => setLocation(`/results/${analysis.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4 flex-wrap">
                          <Avatar className="w-12 h-12 ring-2 ring-blue-500/20">
                            <AvatarImage
                              src={analysis.avatarUrl ?? undefined}
                              alt={analysis.githubUsername}
                              data-testid={`img-avatar-${analysis.id}`}
                            />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold">
                              {analysis.githubUsername.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p
                                className="font-semibold truncate group-hover:text-blue-400 transition-colors"
                                data-testid={`text-username-${analysis.id}`}
                              >
                                {analysis.githubUsername}
                              </p>
                              {analysis.name && (
                                <span className="text-sm text-muted-foreground truncate">
                                  {analysis.name}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1 flex-wrap">
                              <span className="flex items-center gap-1">
                                <GitBranch className="w-3 h-3" />
                                {analysis.publicRepos ?? 0} repos
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {analysis.followers ?? 0} followers
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className={`text-2xl font-bold font-display ${getScoreColor(analysis.overallScore)}`}>
                              {analysis.overallScore}
                              <span className="text-xs text-muted-foreground font-normal">/100</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-delete-${analysis.id}`}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteMutation.mutate(analysis.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-muted-foreground hover:text-red-400" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>

          {/* ===== FOOTER ===== */}
          <footer className="border-t border-border/50 py-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Code2 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-display font-semibold text-sm">GitProof</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Built for UnsaidTalks Hackathon · GitHub Portfolio Analyzer & Enhancer
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
