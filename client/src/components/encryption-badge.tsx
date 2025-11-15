import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface EncryptionBadgeProps {
  className?: string;
}

export function EncryptionBadge({ className }: EncryptionBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn("gap-1 text-xs", className)}
      data-testid="badge-encrypted"
    >
      <Lock className="h-3 w-3" />
      Encrypted
    </Badge>
  );
}
