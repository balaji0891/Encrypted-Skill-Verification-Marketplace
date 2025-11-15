import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  className,
}: StatCardProps) {
  const testId = title.toLowerCase().replace(/\s+/g, '-');
  
  return (
    <Card className={cn("", className)} data-testid={`stat-card-${testId}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium" data-testid={`stat-title-${testId}`}>
              {title}
            </p>
            <p className="text-3xl font-semibold" data-testid={`stat-value-${testId}`}>
              {value}
            </p>
            {description && (
              <p className="text-xs text-muted-foreground" data-testid={`stat-description-${testId}`}>
                {description}
              </p>
            )}
          </div>
          <div className="p-2 bg-primary/10 rounded-lg">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
