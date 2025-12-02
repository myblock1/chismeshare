import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { LOCATION_DATA, PROVINCIAS } from "@shared/locations";

export interface SearchParams {
  provincia: string;
  ciudad: string;
  calle: string;
  numeroDesde: string;
  numeroHasta: string;
}

interface SearchFiltersProps {
  onSearch: (params: SearchParams) => void;
  isLoading?: boolean;
}

export function SearchFilters({ onSearch, isLoading }: SearchFiltersProps) {
  const [provincia, setProvincia] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [calle, setCalle] = useState("");
  const [numeroDesde, setNumeroDesde] = useState("");
  const [numeroHasta, setNumeroHasta] = useState("");
  const [ciudades, setCiudades] = useState<string[]>([]);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (provincia && LOCATION_DATA[provincia]) {
      setCiudades(LOCATION_DATA[provincia]);
      setCiudad("");
    } else {
      setCiudades([]);
      setCiudad("");
    }
  }, [provincia]);

  const handleSearch = () => {
    setValidationError("");

    if (!provincia || !ciudad) {
      setValidationError("Provincia y ciudad son requeridos");
      return;
    }

    // Validación nueva: dejar escribir libremente pero validar al final
    if ((numeroDesde && !numeroHasta) || (!numeroDesde && numeroHasta)) {
      setValidationError("Si proporcionas numeración, debes indicar tanto 'desde' como 'hasta'");
      return;
    }

    if (numeroDesde && numeroHasta) {
      const desde = parseInt(numeroDesde);
      const hasta = parseInt(numeroHasta);

      if (isNaN(desde)) {
        setValidationError("'Numeración desde' debe ser un número válido");
        return;
      }

      if (isNaN(hasta)) {
        setValidationError("'Numeración hasta' debe ser un número válido");
        return;
      }

      if (desde % 100 !== 0) {
        setValidationError("'Numeración desde' debe ser múltiplo de 100");
        return;
      }

      if (hasta % 100 !== 0) {
        setValidationError("'Numeración hasta' debe ser múltiplo de 100");
        return;
      }

      if (hasta <= desde) {
        setValidationError("'Numeración hasta' debe ser mayor que 'Numeración desde'");
        return;
      }
    }

    onSearch({
      provincia,
      ciudad,
      calle,
      numeroDesde,
      numeroHasta,
    });
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="provincia">Provincia *</Label>
            <Select value={provincia} onValueChange={setProvincia}>
              <SelectTrigger id="provincia" data-testid="select-provincia">
                <SelectValue placeholder="Seleccionar provincia" />
              </SelectTrigger>
              <SelectContent>
                {PROVINCIAS.map((prov) => (
                  <SelectItem key={prov} value={prov}>
                    {prov}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ciudad">Ciudad / Localidad *</Label>
            <Select
              value={ciudad}
              onValueChange={setCiudad}
              disabled={!provincia}
            >
              <SelectTrigger id="ciudad" data-testid="select-ciudad">
                <SelectValue placeholder="Seleccionar ciudad" />
              </SelectTrigger>
              <SelectContent>
                {ciudades.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="calle">Calle (opcional)</Label>
          <Input
            id="calle"
            data-testid="input-calle"
            placeholder="Ej: Av. Corrientes"
            value={calle}
            onChange={(e) => setCalle(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="numero-desde">Numeración desde (opcional)</Label>
            <Input
              id="numero-desde"
              data-testid="input-numero-desde"
              type="number"
              placeholder="Ej: 800"
              value={numeroDesde}
              onChange={(e) => setNumeroDesde(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Múltiplos de 100</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="numero-hasta">Numeración hasta (opcional)</Label>
            <Input
              id="numero-hasta"
              data-testid="input-numero-hasta"
              type="number"
              placeholder="Ej: 900"
              value={numeroHasta}
              onChange={(e) => setNumeroHasta(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Múltiplos de 100</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {validationError && (
            <p className="text-sm text-destructive">{validationError}</p>
          )}
          <Button
            onClick={handleSearch}
            disabled={!provincia || !ciudad || isLoading}
            className="w-full sm:w-auto font-semibold"
            data-testid="button-search"
          >
            <Search className="mr-2 h-4 w-4" />
            Buscar Chismes
          </Button>
        </div>
      </div>
    </Card>
  );
}