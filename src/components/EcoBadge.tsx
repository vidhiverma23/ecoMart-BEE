import { Badge } from "@/components/ui/badge";
import { Leaf, Recycle, TreePine, Droplet } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface EcoBadgeProps {
  badge: string;
}

const badgeConfig: Record<
  string,
  { icon: LucideIcon; color: string; label: string }
> = {
  organic: {
    icon: Leaf,
    color: "bg-accent/20 text-accent-foreground hover:bg-accent/30",
    label: "Organic",
  },
  recycled: {
    icon: Recycle,
    color: "bg-primary/20 text-primary hover:bg-primary/30",
    label: "Recycled",
  },
  local: {
    icon: TreePine,
    color:
      "bg-secondary/60 text-secondary-foreground hover:bg-secondary/70",
    label: "Local",
  },
  "water-efficient": {
    icon: Droplet,
    color: "bg-muted text-muted-foreground hover:bg-muted/80",
    label: "Water Efficient",
  },
};

const EcoBadge = ({ badge }: EcoBadgeProps) => {
  const config = badgeConfig[badge.toLowerCase()] || badgeConfig.organic;
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} border-0 gap-1`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
};

export default EcoBadge;
