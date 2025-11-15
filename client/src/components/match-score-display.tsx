import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface MatchScoreDisplayProps {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function MatchScoreDisplay({
  score,
  label,
  size = "md",
  className,
}: MatchScoreDisplayProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-muted-foreground";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "[&>div]:bg-green-600 dark:[&>div]:bg-green-400";
    if (score >= 60) return "[&>div]:bg-yellow-600 dark:[&>div]:bg-yellow-400";
    return "";
  };

  const sizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <div className={cn("space-y-2", className)} data-testid="match-score-display">
      {label && (
        <div className="text-sm text-muted-foreground font-medium" data-testid="match-score-label">
          {label}
        </div>
      )}
      <div className="flex items-center gap-3">
        <div 
          className={cn("font-semibold", getScoreColor(score), sizeClasses[size])}
          data-testid="match-score-value"
        >
          {score}%
        </div>
        <Progress
          value={score}
          className={cn("flex-1 h-2", getProgressColor(score))}
          data-testid="match-score-progress"
        />
      </div>
    </div>
  );
}
