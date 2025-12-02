import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import type { Respuesta } from "@shared/schema";

interface ResponseThreadProps {
  chismeId: string;
  respuestas: Respuesta[];
  onSubmitResponse: (chismeId: string, texto: string) => void;
  isSubmitting?: boolean;
}

function getAvatarColor(alias: string): string {
  const colors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-orange-500",
  ];
  const index = alias.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[index % colors.length];
}

function getInitials(alias: string): string {
  const words = alias.split(" ");
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return alias.slice(0, 2).toUpperCase();
}

export function ResponseThread({ 
  chismeId, 
  respuestas, 
  onSubmitResponse,
  isSubmitting 
}: ResponseThreadProps) {
  const [newResponse, setNewResponse] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newResponse.trim()) {
      setError("La respuesta no puede estar vacía");
      return;
    }
    
    if (newResponse.length > 200) {
      setError("La respuesta no puede superar los 200 caracteres");
      return;
    }

    onSubmitResponse(chismeId, newResponse.trim());
    setNewResponse("");
    setError("");
  };

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-lg">
          Respuestas ({respuestas.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {respuestas.length > 0 && (
          <div className="space-y-3">
            {respuestas.map((respuesta) => (
              <div 
                key={respuesta.id} 
                className="flex gap-3 p-3 rounded-md border-l-2 border-primary/20 bg-muted/30"
                data-testid={`response-${respuesta.id}`}
              >
                <Avatar className="h-8 w-8 flex-shrink-0">
                  <AvatarFallback className={getAvatarColor(respuesta.aliasAnonimo)}>
                    {getInitials(respuesta.aliasAnonimo)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-semibold text-sm">
                      {respuesta.aliasAnonimo}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(respuesta.createdAt), {
                        addSuffix: true,
                        locale: es,
                      })}
                    </span>
                  </div>
                  <p className="text-sm mt-1 whitespace-pre-wrap">
                    {respuesta.texto}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-2">
          <Textarea
            placeholder="Escribe tu respuesta anónima..."
            value={newResponse}
            onChange={(e) => setNewResponse(e.target.value)}
            maxLength={200}
            rows={3}
            data-testid={`input-response-${chismeId}`}
          />
          <div className="flex justify-between items-center">
            <div className="text-xs">
              {error && <span className="text-destructive">{error}</span>}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">
                {newResponse.length}/200
              </span>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting || !newResponse.trim()}
                data-testid={`button-submit-response-${chismeId}`}
              >
                {isSubmitting ? "Enviando..." : "Responder"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
