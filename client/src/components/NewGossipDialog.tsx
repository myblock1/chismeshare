import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LOCATION_DATA, PROVINCIAS, CATEGORIAS } from "@shared/locations";
import type { InsertChisme } from "@shared/schema";

interface NewGossipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (gossip: InsertChisme) => void;
  isSubmitting?: boolean;
}

export function NewGossipDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: NewGossipDialogProps) {
  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [provincia, setProvincia] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [calle, setCalle] = useState("");
  const [numeroDesde, setNumeroDesde] = useState("");
  const [numeroHasta, setNumeroHasta] = useState("");
  const [categoria, setCategoria] = useState("");
  const [ciudades, setCiudades] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (provincia && LOCATION_DATA[provincia]) {
      setCiudades(LOCATION_DATA[provincia]);
      setCiudad("");
    } else {
      setCiudades([]);
      setCiudad("");
    }
  }, [provincia]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!titulo.trim()) {
      newErrors.titulo = "El título es requerido";
    } else if (titulo.length > 60) {
      newErrors.titulo = "El título no puede superar los 60 caracteres";
    }

    if (!contenido.trim()) {
      newErrors.contenido = "El contenido es requerido";
    } else if (contenido.length > 500) {
      newErrors.contenido = "El contenido no puede superar los 500 caracteres";
    }

    if (!provincia) {
      newErrors.provincia = "La provincia es requerida";
    }

    if (!ciudad) {
      newErrors.ciudad = "La ciudad es requerida";
    }

    if (numeroDesde) {
      const num = parseInt(numeroDesde);
      if (isNaN(num) || num % 100 !== 0) {
        newErrors.numeroDesde = "Debe ser múltiplo de 100";
      }
    }

    if (numeroHasta) {
      const num = parseInt(numeroHasta);
      if (isNaN(num) || num % 100 !== 0) {
        newErrors.numeroHasta = "Debe ser múltiplo de 100";
      }
      if (numeroDesde && parseInt(numeroHasta) <= parseInt(numeroDesde)) {
        newErrors.numeroHasta = "Debe ser mayor que 'Numeración desde'";
      }
    }

    // Validate that if one block number is provided, both must be provided
    if ((numeroDesde && !numeroHasta) || (!numeroDesde && numeroHasta)) {
      const field = numeroDesde ? "numeroHasta" : "numeroDesde";
      newErrors[field] = "Si proporcionas numeración, debes indicar tanto 'desde' como 'hasta'";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const gossip: InsertChisme = {
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      provincia,
      ciudad,
      calle: calle.trim() || undefined,
      numeroDesde: numeroDesde ? parseInt(numeroDesde) : undefined,
      numeroHasta: numeroHasta ? parseInt(numeroHasta) : undefined,
      categoria: categoria || undefined,
    };

    onSubmit(gossip);
  };

  const resetForm = () => {
    setTitulo("");
    setContenido("");
    setProvincia("");
    setCiudad("");
    setCalle("");
    setNumeroDesde("");
    setNumeroHasta("");
    setCategoria("");
    setErrors({});
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">
            Compartir un Chisme
          </DialogTitle>
          <DialogDescription>
            Comparte algo interesante de tu barrio de forma anónima.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              data-testid="input-dialog-titulo"
              placeholder="Escribe un título llamativo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={60}
            />
            <div className="flex justify-between text-xs">
              <span className="text-destructive">{errors.titulo}</span>
              <span className="text-muted-foreground">
                {titulo.length}/60
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contenido">Contenido *</Label>
            <Textarea
              id="contenido"
              data-testid="input-dialog-contenido"
              placeholder="Cuenta tu chisme aquí..."
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              rows={6}
              maxLength={500}
            />
            <div className="flex justify-between text-xs">
              <span className="text-destructive">{errors.contenido}</span>
              <span className="text-muted-foreground">
                {contenido.length}/500
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dialog-provincia">Provincia *</Label>
              <Select value={provincia} onValueChange={setProvincia}>
                <SelectTrigger id="dialog-provincia" data-testid="select-dialog-provincia">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {PROVINCIAS.map((prov) => (
                    <SelectItem key={prov} value={prov}>
                      {prov}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.provincia && (
                <p className="text-xs text-destructive">{errors.provincia}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dialog-ciudad">Ciudad *</Label>
              <Select 
                value={ciudad} 
                onValueChange={setCiudad}
                disabled={!provincia}
              >
                <SelectTrigger id="dialog-ciudad" data-testid="select-dialog-ciudad">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {ciudades.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.ciudad && (
                <p className="text-xs text-destructive">{errors.ciudad}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dialog-calle">Calle (opcional)</Label>
            <Input
              id="dialog-calle"
              data-testid="input-dialog-calle"
              placeholder="Ej: Av. Corrientes"
              value={calle}
              onChange={(e) => setCalle(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dialog-numero-desde">Numeración desde</Label>
              <Input
                id="dialog-numero-desde"
                data-testid="input-dialog-numero-desde"
                type="number"
                step="100"
                placeholder="Ej: 800"
                value={numeroDesde}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || (parseInt(val) % 100 === 0)) {
                    setNumeroDesde(val);
                  }
                }}
              />
              {errors.numeroDesde && (
                <p className="text-xs text-destructive">{errors.numeroDesde}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dialog-numero-hasta">Numeración hasta</Label>
              <Input
                id="dialog-numero-hasta"
                data-testid="input-dialog-numero-hasta"
                type="number"
                step="100"
                placeholder="Ej: 900"
                value={numeroHasta}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || (parseInt(val) % 100 === 0)) {
                    setNumeroHasta(val);
                  }
                }}
              />
              {errors.numeroHasta && (
                <p className="text-xs text-destructive">{errors.numeroHasta}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dialog-categoria">Categoría (opcional)</Label>
            <Select value={categoria} onValueChange={setCategoria}>
              <SelectTrigger id="dialog-categoria" data-testid="select-dialog-categoria">
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIAS.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              data-testid="button-cancel-gossip"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              data-testid="button-submit-gossip"
            >
              {isSubmitting ? "Publicando..." : "Publicar Chisme"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
