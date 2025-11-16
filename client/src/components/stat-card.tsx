import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  className?: string;
  variant?: "primary" | "secondary" | "accent";
}

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  className,
  variant = "primary",
}: StatCardProps) {
  const testId = title.toLowerCase().replace(/\s+/g, '-');
  
  const colorClasses = {
    primary: "border-l-4 border-l-primary bg-gradient-to-br from-primary/5 to-transparent",
    secondary: "border-l-4 border-l-secondary bg-gradient-to-br from-secondary/5 to-transparent",
    accent: "border-l-4 border-l-accent bg-gradient-to-br from-accent/5 to-transparent",
  };

  const iconClasses = {
    primary: "bg-primary text-white",
    secondary: "bg-secondary text-white",
    accent: "bg-accent text-accent-foreground",
  };
  
  return (
    <Card className={cn("hover-elevate", colorClasses[variant], className)} data-testid={`stat-card-${testId}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wide" data-testid={`stat-title-${testId}`}>
              {title}
            </p>
            <p className="text-4xl font-bold" data-testid={`stat-value-${testId}`}>
              {value}
            </p>
            {description && (
              <p className="text-sm text-muted-foreground" data-testid={`stat-description-${testId}`}>
                {description}
              </p>
            )}
          </div>
          <div className={cn("p-3 rounded-xl shadow-sm", iconClasses[variant])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
