import { MessageCircleOff } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export function EmptyState({ 
  title = "No hay chismes aquí",
  description = "Sé el primero en compartir un chisme en esta zona"
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-muted p-6 mb-4">
        <MessageCircleOff className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">
        {title}
      </h3>
      <p className="text-muted-foreground max-w-md">
        {description}
      </p>
    </div>
  );
}
