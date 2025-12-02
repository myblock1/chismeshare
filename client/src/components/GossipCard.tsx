import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronUp, 
  ChevronDown, 
  MessageCircle, 
  MapPin,
  AlertTriangle,
  ChevronRight
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import type { ChismeWithRespuestas } from "@shared/schema";

interface GossipCardProps {
  chisme: ChismeWithRespuestas;
  onVote: (chismeId: string, voteType: "up" | "down") => void;
  onExpand: (chismeId: string) => void;
  onReport: (chismeId: string) => void;
  isExpanded?: boolean;
}

export function GossipCard({ 
  chisme, 
  onVote, 
  onExpand, 
  onReport,
  isExpanded = false 
}: GossipCardProps) {
  const [showFullContent, setShowFullContent] = useState(false);
  
  const locationParts = [
    chisme.provincia,
    chisme.ciudad,
    chisme.calle,
    chisme.numeroDesde && chisme.numeroHasta 
      ? `${chisme.numeroDesde}-${chisme.numeroHasta}`
      : null
  ].filter(Boolean);

  const locationString = locationParts.join(" > ");
  const shouldTruncate = chisme.contenido.length > 200;
  const displayContent = showFullContent || !shouldTruncate 
    ? chisme.contenido 
    : chisme.contenido.slice(0, 200) + "...";

  const timeAgo = formatDistanceToNow(new Date(chisme.createdAt), {
    addSuffix: true,
    locale: es,
  });

  return (
    <Card className="hover-elevate" data-testid={`card-gossip-${chisme.id}`}>
      <CardHeader className="pb-3 space-y-2">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          {chisme.categoria && (
            <Badge variant="secondary" className="text-xs">
              {chisme.categoria}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground ml-auto">
            {timeAgo}
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-tight">
          {chisme.titulo}
        </h3>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="truncate">{locationString}</span>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {displayContent}
        </p>
        {shouldTruncate && !showFullContent && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFullContent(true)}
            className="mt-2 h-auto p-0 text-primary hover:text-primary/80"
            data-testid="button-show-more"
          >
            Ver más <ChevronRight className="ml-1 h-3 w-3" />
          </Button>
        )}
      </CardContent>

      <CardFooter className="pt-0 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onVote(chisme.id, "up")}
            className="h-8 px-2"
            data-testid={`button-upvote-${chisme.id}`}
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <span 
            className="min-w-[2rem] text-center text-sm font-semibold"
            data-testid={`text-score-${chisme.id}`}
          >
            {chisme.score}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onVote(chisme.id, "down")}
            className="h-8 px-2"
            data-testid={`button-downvote-${chisme.id}`}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onExpand(chisme.id)}
            className="h-8 gap-1.5"
            data-testid={`button-responses-${chisme.id}`}
          >
            <MessageCircle className="h-4 w-4" />
            <span className="text-sm">{chisme.respuestas?.length || 0}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onReport(chisme.id)}
            className="h-8 px-2 text-muted-foreground hover:text-destructive"
            data-testid={`button-report-${chisme.id}`}
          >
            <AlertTriangle className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
