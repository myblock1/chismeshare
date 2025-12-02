// Argentine provinces and cities data for location filtering

export interface LocationData {
  [provincia: string]: string[];
}

export const LOCATION_DATA: LocationData = {
  "Buenos Aires": [
    "La Plata",
    "Mar del Plata",
    "Bahía Blanca",
    "San Isidro",
    "Vicente López",
    "Quilmes",
    "Lomas de Zamora",
    "Lanús",
    "Avellaneda",
    "Morón",
    "San Martín",
    "Tigre",
    "Pilar",
    "Escobar",
    "Ramos Mejía",
    "Banfield",
    "Bernal",
  ],
  "CABA": [
    "Palermo",
    "Recoleta",
    "Belgrano",
    "Caballito",
    "Villa Urquiza",
    "Flores",
    "Almagro",
    "Villa Crespo",
    "Núñez",
    "Colegiales",
    "San Telmo",
    "Puerto Madero",
    "Retiro",
  ],
  "Córdoba": [
    "Córdoba Capital",
    "Villa Carlos Paz",
    "Río Cuarto",
    "Villa María",
    "San Francisco",
    "Alta Gracia",
    "Bell Ville",
  ],
  "Santa Fe": [
    "Rosario",
    "Santa Fe Capital",
    "Rafaela",
    "Venado Tuerto",
    "Reconquista",
    "Villa Gobernador Gálvez",
  ],
  "Mendoza": [
    "Mendoza Capital",
    "Godoy Cruz",
    "Guaymallén",
    "San Rafael",
    "Maipú",
    "Luján de Cuyo",
  ],
  "Tucumán": [
    "San Miguel de Tucumán",
    "Yerba Buena",
    "Tafí Viejo",
    "Concepción",
    "Banda del Río Salí",
  ],
  "Entre Ríos": [
    "Paraná",
    "Concordia",
    "Gualeguaychú",
    "Concepción del Uruguay",
  ],
  "Salta": [
    "Salta Capital",
    "San Ramón de la Nueva Orán",
    "Tartagal",
    "Metán",
  ],
  "Chaco": [
    "Resistencia",
    "Presidencia Roque Sáenz Peña",
    "Barranqueras",
  ],
  "Corrientes": [
    "Corrientes Capital",
    "Goya",
    "Paso de los Libres",
    "Curuzú Cuatiá",
  ],
};

export const PROVINCIAS = Object.keys(LOCATION_DATA).sort();

export const CATEGORIAS = [
  "Vecinos",
  "Comercios",
  "Mascotas",
  "Ruidos",
  "Seguridad",
  "Obras",
  "Basura",
  "Eventos",
  "Otros",
];
