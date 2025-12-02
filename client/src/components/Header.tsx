import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onNewGossip: () => void;
}

export function Header({ onNewGossip }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 gap-4">
        <div className="flex items-center gap-3">
          <MessageCircle className="h-7 w-7 text-primary" />
          <h1 className="font-display text-2xl font-bold tracking-tight">
            La Chusma
          </h1>
        </div>
        <Button 
          onClick={onNewGossip}
          size="default"
          data-testid="button-new-gossip"
          className="font-semibold"
        >
          Compartir un Chisme
        </Button>
      </div>
    </header>
  );
}
