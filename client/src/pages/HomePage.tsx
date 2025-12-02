import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { SearchFilters, type SearchParams } from "@/components/SearchFilters";
import { GossipCard } from "@/components/GossipCard";
import { NewGossipDialog } from "@/components/NewGossipDialog";
import { ResponseThread } from "@/components/ResponseThread";
import { SortingTabs, type SortOption } from "@/components/SortingTabs";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ChismeWithRespuestas, InsertChisme } from "@shared/schema";

export default function HomePage() {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [expandedChismeId, setExpandedChismeId] = useState<string | null>(null);
  const { toast } = useToast();

  // Build API URL with search params
  const buildSearchUrl = () => {
    if (!searchParams) return "";
    const params = new URLSearchParams();
    params.append("provincia", searchParams.provincia);
    params.append("ciudad", searchParams.ciudad);
    if (searchParams.calle) params.append("calle", searchParams.calle);
    if (searchParams.numeroDesde) params.append("numeroDesde", searchParams.numeroDesde);
    if (searchParams.numeroHasta) params.append("numeroHasta", searchParams.numeroHasta);
    params.append("sortBy", sortBy);
    return `/api/chismes?${params.toString()}`;
  };

  // Fetch chismes based on search params
  const searchUrl = buildSearchUrl();
  const { data: chismes, isLoading } = useQuery<ChismeWithRespuestas[]>({
    queryKey: [searchUrl],
    enabled: !!searchParams,
  });

  // Create new gossip mutation
  const createChismeMutation = useMutation({
    mutationFn: async (newChisme: InsertChisme) => {
      return await apiRequest<ChismeWithRespuestas>("POST", "/api/chismes", newChisme);
    },
    onMutate: () => {
      setIsDialogOpen(false);
    },
    onSuccess: () => {
      if (searchParams) {
        queryClient.invalidateQueries({
          queryKey: ["/api/chismes", searchParams, sortBy],
          exact: true,
        });
      }
      toast({
        title: "Chisme publicado",
        description: "Tu chisme ha sido compartido exitosamente",
      });
    },
    onError: (error: Error) => {
      setIsDialogOpen(true);
      toast({
        title: "Error",
        description: error.message || "No se pudo publicar el chisme",
        variant: "destructive",
      });
    },
  });

  // Vote mutation with optimistic updates
  const voteMutation = useMutation({
    mutationFn: async ({ chismeId, voteType }: { chismeId: string; voteType: "up" | "down" }) => {
      return await apiRequest("POST", `/api/chismes/${chismeId}/vote`, { voteType });
    },
    onMutate: async ({ chismeId, voteType }) => {
      await queryClient.cancelQueries({ queryKey: [searchUrl] });

      const previousChismes = queryClient.getQueryData<ChismeWithRespuestas[]>([searchUrl]);

      if (previousChismes) {
        queryClient.setQueryData<ChismeWithRespuestas[]>(
          [searchUrl],
          previousChismes.map((c) =>
            c.id === chismeId
              ? { ...c, score: c.score + (voteType === "up" ? 1 : -1) }
              : c
          )
        );
      }

      return { previousChismes };
    },
    onError: (err, variables, context) => {
      if (context?.previousChismes) {
        queryClient.setQueryData([searchUrl], context.previousChismes);
      }
      toast({
        title: "Error",
        description: "No se pudo registrar el voto",
        variant: "destructive",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [searchUrl],
        exact: true,
      });
    },
  });

  // Response mutation
  const responseMutation = useMutation({
    mutationFn: async ({ chismeId, texto }: { chismeId: string; texto: string }) => {
      return await apiRequest("POST", `/api/chismes/${chismeId}/respuestas`, { texto });
    },
    onSuccess: () => {
      if (searchUrl) {
        queryClient.invalidateQueries({
          queryKey: [searchUrl],
          exact: true,
        });
      }
      toast({
        title: "Respuesta publicada",
        description: "Tu respuesta ha sido añadida",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo publicar la respuesta",
        variant: "destructive",
      });
    },
  });

  // Report mutation
  const reportMutation = useMutation({
    mutationFn: async (chismeId: string) => {
      return await apiRequest("POST", `/api/chismes/${chismeId}/report`, {});
    },
    onSuccess: () => {
      toast({
        title: "Chisme reportado",
        description: "Gracias por ayudarnos a mantener la comunidad segura",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo reportar el chisme",
        variant: "destructive",
      });
    },
  });

  const handleSearch = (params: SearchParams) => {
    setSearchParams(params);
    setExpandedChismeId(null);
  };

  const handleVote = (chismeId: string, voteType: "up" | "down") => {
    voteMutation.mutate({ chismeId, voteType });
  };

  const handleExpand = (chismeId: string) => {
    setExpandedChismeId(expandedChismeId === chismeId ? null : chismeId);
  };

  const handleReport = (chismeId: string) => {
    reportMutation.mutate(chismeId);
  };

  const handleSubmitResponse = (chismeId: string, texto: string) => {
    responseMutation.mutate({ chismeId, texto });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onNewGossip={() => setIsDialogOpen(true)} />

      <main className="container max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Hero de bienvenida */}
        <section className="rounded-2xl border bg-gradient-to-br from-amber-50 via-background to-rose-50 dark:from-zinc-900 dark:via-background dark:to-rose-900/20 px-6 py-6 sm:py-8 flex flex-col sm:flex-row gap-5 sm:gap-8 items-center">
          <div className="flex-1 space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-amber-600 dark:text-amber-400">
              Bienvenido a La Chusma
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Los chismes de tu barrio, sin filtros… pero con cuidado 😏
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              ¿Querés enterarte de los chismes de tu barrio? ¿De tu cuadra? 👀{" "}
              Cuidado… puede haber alguno sobre vos 😱
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Buscá por provincia y ciudad, afiná por calle y numeración en tramos de 100,
              leé lo que se cuenta en tu zona y sumá tu versión. Todo de forma anónima.
            </p>
          </div>

          <div className="shrink-0">
            <div className="relative">
              <div className="absolute -top-2 -right-1 bg-rose-600 text-[10px] sm:text-xs text-white px-2 py-1 rounded-full shadow-sm">
                “¡Te cuento algo…!”
              </div>
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-rose-100 dark:bg-rose-900/40 border-4 border-background shadow-lg flex items-center justify-center overflow-hidden">
                {/* Caricatura simple estilo emoji como placeholder de "la chusma" */}
                <span className="text-4xl sm:text-5xl" aria-hidden="true">
                  🤫
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Bloque de búsqueda */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Buscar chismes por zona</h2>
          <SearchFilters onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {/* Resultados */}
        {searchParams && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h2 className="text-xl font-semibold">
                Chismes en {searchParams.ciudad}, {searchParams.provincia}
              </h2>
              <SortingTabs value={sortBy} onValueChange={setSortBy} />
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-3 p-6 border rounded-lg">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-8 w-32" />
                  </div>
                ))}
              </div>
            ) : chismes && chismes.length > 0 ? (
              <div className="space-y-4">
                {chismes.map((chisme) => (
                  <div key={chisme.id}>
                    <GossipCard
                      chisme={chisme}
                      onVote={handleVote}
                      onExpand={handleExpand}
                      onReport={handleReport}
                      isExpanded={expandedChismeId === chisme.id}
                    />
                    {expandedChismeId === chisme.id && (
                      <ResponseThread
                        chismeId={chisme.id}
                        respuestas={chisme.respuestas || []}
                        onSubmitResponse={handleSubmitResponse}
                        isSubmitting={responseMutation.isPending}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState />
            )}
          </div>
        )}
      </main>

      <NewGossipDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={(gossip) => createChismeMutation.mutate(gossip)}
        isSubmitting={createChismeMutation.isPending}
      />
    </div>
  );
}