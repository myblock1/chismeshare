// Content moderation utilities for La Chusma
// Intelligent moderation that avoids false positives while catching real threats

// Calles comunes en Argentina que NO deben bloquearse
const WHITELIST_CALLES = [
  "San Martín",
  "Belgrano",
  "Mitre",
  "Castelli",
  "Rivadavia",
  "Acoyte",
  "Corrientes",
  "Reconquista",
  "Uruguay",
  "Perú",
  "Viamonte",
  "Anchorena",
  "Lavalle",
  "Arcos",
  "Canning",
  "Alsino",
  "Alvarez",
  "Arenales",
  "Arturo Toscanini",
  "Av. Corrientes",
  "Av. de Mayo",
  "Av. 9 de Julio",
  "Av. Rivadavia",
  "Av. Entre Ríos",
  "Av. Paseo Colón",
  "Av. Independencia",
  "Av. Acoyte",
];

// Marcas de autos que NO deben bloquearse
const WHITELIST_MARCAS_AUTOS = [
  "Ford",
  "Chevrolet",
  "Fiat",
  "Toyota",
  "Honda",
  "Volkswagen",
  "Renault",
  "Peugeot",
  "Citroën",
  "Suzuki",
  "BMW",
  "Audi",
  "Mercedes",
  "Hyundai",
  "Kia",
  "Mazda",
  "Nissan",
  "Mitsubishi",
  "Jeep",
  "Subaru",
  "Volvo",
  "Dodge",
  "Isuzu",
  "JAC",
  "Haval",
  "Chery",
  "BYD",
  "Lifan",
  "Great Wall",
];

// Sustantivos COMUNES (no nombres) que pueden aparecer naturalmente
// No incluimos apellidos aquí - eso es diferente
const WHITELIST_SUSTANTIVOS = [
  "Comercio",
  "Problema",
  "Ruido",
  "Basura",
  "Seguridad",
  "Vecino",  // sustantivo, no nombre/apellido
  "Zona",
  "Cuadra",
  "Barrio",
  "Avenida",
  "Plaza",
  "Parque",
  "Tienda",
  "Farmacia",
  "Escuela",
  "Hospital",
  "Policía",
  "Bomberos",
];

// Primeros nombres comunes en Argentina (para detectar realmente nombre+apellido)
const COMMON_FIRST_NAMES = [
  "Juan",
  "María",
  "Pedro",
  "José",
  "Carlos",
  "Ana",
  "Luis",
  "Francisco",
  "Antonio",
  "Jorge",
  "Manuel",
  "Miguel",
  "Javier",
  "Diego",
  "Roberto",
  "Fernando",
  "Ricardo",
  "Sergio",
  "Rubén",
  "Andrés",
  "Felipe",
  "Gustavo",
  "Julio",
  "Víctor",
  "Ramón",
  "Alfonso",
  "Ignacio",
  "Enrique",
  "Alfredo",
  "Pablo",
  "Rosa",
  "Carmen",
  "Dolores",
  "Elena",
  "Francisca",
  "Graciela",
  "Inés",
  "Josefina",
  "Luz",
  "Margarita",
  "Marta",
  "Matilde",
  "Norma",
  "Raquel",
  "Rosario",
  "Ruth",
  "Sandra",
  "Silvia",
  "Teresa",
  "Valentina",
  "Verónica",
  "Ximena",
  "Yolanda",
  "Zenaida",
];

// Palabras explícitamente prohibidas (insultos graves, amenazas, datos personales)
const PROHIBITED_WORDS = [
  // Insultos muy graves
  "puto",
  "puta",
  "hdp",
  "hijo de puta",
  "concha de tu madre",
  "la concha",
  "pelotudo",
  "idiota",
  "imbecil",
  "tarado",
  "retrasado",
  "mogolico",
  "boludo",
  // Amenazas directas
  "te voy a matar",
  "voy a matarte",
  "te voy a romper",
  "te voy a cagar a palos",
  "te voy a golpear",
  "voy a golpearte",
  "amenaza",
  "te voy a encontrar",
  "sé dónde vives",
  "sé donde vives",
  // Datos personales - referencias explícitas
  " dni ",
  " cuil ",
  " cuit ",
  "número de documento",
  "número de teléfono",
  "número de celular",
  "número de whatsapp",
];

/**
 * Detecta si el texto contiene un patrón real de nombre + apellido
 * La clave es detectar: [NombreComún] [OtraPalabra]
 * Si el primero es un nombre común, es muy probable que el segundo sea un apellido real
 * EXCLUYE:
 * - Calles (San Martín, Belgrano, etc.)
 * - Marcas (Ford, Chevrolet, etc.)
 * - Sustantivos comunes (Comercio, Zona, etc.)
 */
export function containsFullName(text: string): boolean {
  // Buscar patrón de dos palabras capitalizadas
  const namePattern = /\b([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)\b/g;
  let match;

  while ((match = namePattern.exec(text)) !== null) {
    const [, firstWord, secondWord] = match;

    // Si el primero es un nombre común, es muy probable que sea nombre+apellido
    // BLOQUEAR SOLO SI el primero es un nombre común
    if (COMMON_FIRST_NAMES.some(name =>
      name.toLowerCase() === firstWord.toLowerCase()
    )) {
      // Ahora verificar que no es un falso positivo
      // Excluir si es una calle o marca
      if (WHITELIST_CALLES.some(calle => 
        calle.toLowerCase() === secondWord.toLowerCase()
      )) {
        continue;
      }

      if (WHITELIST_MARCAS_AUTOS.some(marca =>
        marca.toLowerCase() === secondWord.toLowerCase()
      )) {
        continue;
      }

      // Si llegó aquí, es muy probable que sea nombre+apellido
      return true;
    }

    // También chequear si es CALLE + NÚMERO
    // Ambas palabras capitalizadas podrían ser parte de un nombre de calle
    if (WHITELIST_CALLES.some(calle => 
      calle.toLowerCase().includes(firstWord.toLowerCase()) ||
      calle.toLowerCase().includes(secondWord.toLowerCase())
    )) {
      continue;
    }

    // O calle + marca
    if (WHITELIST_MARCAS_AUTOS.some(marca =>
      marca.toLowerCase() === firstWord.toLowerCase() ||
      marca.toLowerCase() === secondWord.toLowerCase()
    )) {
      continue;
    }
  }

  return false;
}

/**
 * Detecta direcciones explícitas con números
 * Ejemplo: "San Martín 3528", "Corrientes 1234"
 */
export function containsExactAddress(text: string): boolean {
  // Patrón: [Calle] [número con 3+ dígitos]
  // Ej: "San Martín 3528", "Belgrano 1234", "Avenida Rivadavia 2500"
  const addressPattern = /\b([A-ZÁÉÍÓÚÑ][a-záéíóúñ\s\.]+)\s+([0-9]{3,5})\b/;
  return addressPattern.test(text);
}

/**
 * Detecta números de teléfono
 * Argentina tiene teléfonos de 10-11 dígitos
 */
export function containsPhoneNumber(text: string): boolean {
  // Teléfono: 10-11 dígitos, posiblemente con guiones, espacios o paréntesis
  // Ej: "1234567890", "11 2345-6789", "(011) 1234-5678", "+541112345678"
  const phonePattern = /(\+?54\s?)?(\(0?11\)|011|0?11|02\d{1,3})?\s?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
  return phonePattern.test(text);
}

/**
 * Check if text contains prohibited words
 */
export function containsProhibitedWords(text: string): boolean {
  const lowerText = text.toLowerCase();
  return PROHIBITED_WORDS.some(word => lowerText.includes(word));
}

/**
 * Validate content for moderation rules
 * Returns error message if content violates rules, null if valid
 */
export function validateContent(text: string): string | null {
  // Detectar nombre + apellido (identificables)
  if (containsFullName(text)) {
    return "No se permiten nombres y apellidos completos para proteger la privacidad";
  }

  // Detectar direcciones exactas con números
  if (containsExactAddress(text)) {
    return "No se permiten direcciones exactas con números";
  }

  // Detectar teléfonos
  if (containsPhoneNumber(text)) {
    return "No se permiten números de teléfono";
  }

  // Detectar palabras prohibidas (insultos, amenazas)
  if (containsProhibitedWords(text)) {
    return "El contenido contiene palabras prohibidas, insultos o amenazas";
  }

  return null;
}
