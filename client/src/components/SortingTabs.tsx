import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Clock } from "lucide-react";

export type SortOption = "popular" | "recent";

interface SortingTabsProps {
  value: SortOption;
  onValueChange: (value: SortOption) => void;
}

export function SortingTabs({ value, onValueChange }: SortingTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as SortOption)}>
      <TabsList className="grid w-full max-w-md grid-cols-2">
        <TabsTrigger 
          value="popular" 
          className="gap-2"
          data-testid="tab-popular"
        >
          <TrendingUp className="h-4 w-4" />
          Más Populares
        </TabsTrigger>
        <TabsTrigger 
          value="recent" 
          className="gap-2"
          data-testid="tab-recent"
        >
          <Clock className="h-4 w-4" />
          Más Recientes
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
