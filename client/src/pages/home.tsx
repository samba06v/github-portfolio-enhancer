import { useState } from "react";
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
} from "lucide-react";

const LOADING_MESSAGES = [
  "Fetching repositories...",
  "Analyzing code structure...",
  "Evaluating documentation quality...",
  "Checking commit consistency...",
  "Measuring technical depth...",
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
  if (score >= 71) return "text-green-400";
  if (score >= 41) return "text-amber-400";
  return "text-red-400";
}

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
    const interval = setInterval(() => {
      setLoadingMsgIndex((prev) => {
        if (prev >= LOADING_MESSAGES.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 2000);
    analyzeMutation.mutate(extracted);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !analyzeMutation.isPending) {
      handleAnalyze();
    }
  };

  const recentAnalyses = analyses?.slice(0, 5) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 pt-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Code2 className="w-10 h-10 text-primary" />
            <h1
              className="text-4xl font-bold tracking-tight"
              data-testid="text-app-title"
            >
              GitHub Portfolio Analyzer
            </h1>
          </div>
          <p
            className="text-muted-foreground text-lg max-w-xl mx-auto"
            data-testid="text-app-description"
          >
            Analyze any GitHub profile to get actionable insights on code quality,
            documentation, and portfolio strength.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-16"
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    data-testid="input-github-username"
                    placeholder="Enter GitHub username or profile URL..."
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={analyzeMutation.isPending}
                    className="pl-10"
                  />
                </div>
                <Button
                  data-testid="button-analyze"
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending || !username.trim()}
                  size="lg"
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Analyze
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <AnimatePresence>
            {analyzeMutation.isPending && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="relative w-10 h-10">
                      <div className="absolute inset-0 rounded-full border-2 border-primary/30" />
                      <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    </div>
                    <div>
                      <p
                        className="font-medium"
                        data-testid="text-loading-message"
                      >
                        {LOADING_MESSAGES[loadingMsgIndex]}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        This may take a moment...
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h2
              className="text-lg font-semibold"
              data-testid="text-recent-analyses-title"
            >
              Recent Analyses
            </h2>
          </div>

          {isLoadingAnalyses ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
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
            <Card>
              <CardContent className="p-8 text-center">
                <GitBranch className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p
                  className="text-muted-foreground"
                  data-testid="text-no-analyses"
                >
                  No analyses yet. Enter a GitHub username above to get started.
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
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className="hover-elevate cursor-pointer"
                    data-testid={`card-analysis-${analysis.id}`}
                    onClick={() => setLocation(`/results/${analysis.id}`)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4 flex-wrap">
                        <Avatar>
                          <AvatarImage
                            src={analysis.avatarUrl ?? undefined}
                            alt={analysis.githubUsername}
                            data-testid={`img-avatar-${analysis.id}`}
                          />
                          <AvatarFallback>
                            {analysis.githubUsername.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p
                              className="font-semibold truncate"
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
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              Score:{" "}
                              <span className={getScoreColor(analysis.overallScore)}>
                                {analysis.overallScore}
                              </span>
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {new Date(analysis.analyzedAt!).toLocaleDateString()}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            data-testid={`button-delete-${analysis.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteMutation.mutate(analysis.id);
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
