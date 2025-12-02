import { 
  chismes, 
  respuestas,
  type Chisme, 
  type InsertChisme,
  type Respuesta,
  type InsertRespuesta,
  type ChismeWithRespuestas 
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Chismes operations
  getChismes(filters: {
    provincia: string;
    ciudad: string;
    calle?: string;
    numeroDesde?: number;
    numeroHasta?: number;
    sortBy?: "popular" | "recent";
  }): Promise<ChismeWithRespuestas[]>;
  
  getChismeById(id: string): Promise<ChismeWithRespuestas | undefined>;
  createChisme(chisme: InsertChisme): Promise<Chisme>;
  voteChisme(id: string, voteType: "up" | "down"): Promise<void>;
  reportChisme(id: string): Promise<void>;

  // Respuestas operations
  createRespuesta(respuesta: InsertRespuesta & { aliasAnonimo: string }): Promise<Respuesta>;
}

export class DatabaseStorage implements IStorage {
  async getChismes(filters: {
    provincia: string;
    ciudad: string;
    calle?: string;
    numeroDesde?: number;
    numeroHasta?: number;
    sortBy?: "popular" | "recent";
  }): Promise<ChismeWithRespuestas[]> {
    const conditions = [
      eq(chismes.provincia, filters.provincia),
      eq(chismes.ciudad, filters.ciudad),
    ];

    // Add optional filters
    if (filters.calle) {
      conditions.push(eq(chismes.calle, filters.calle));
    }

    // Filter by block number range if both are provided
    // Matches gossip where the gossip's block range overlaps with the search range
    if (filters.numeroDesde !== undefined && filters.numeroHasta !== undefined) {
      conditions.push(
        sql`(${chismes.numeroDesde} IS NULL OR ${chismes.numeroDesde} <= ${filters.numeroHasta})`,
        sql`(${chismes.numeroHasta} IS NULL OR ${chismes.numeroHasta} >= ${filters.numeroDesde})`
      );
    }

    // Determine order by
    const orderBy = filters.sortBy === "recent" 
      ? desc(chismes.createdAt)
      : desc(chismes.score);

    const results = await db.query.chismes.findMany({
      where: and(...conditions),
      orderBy: [orderBy, desc(chismes.createdAt)],
      with: {
        respuestas: {
          orderBy: desc(respuestas.createdAt),
        },
      },
    });

    return results as ChismeWithRespuestas[];
  }

  async getChismeById(id: string): Promise<ChismeWithRespuestas | undefined> {
    const result = await db.query.chismes.findFirst({
      where: eq(chismes.id, id),
      with: {
        respuestas: {
          orderBy: desc(respuestas.createdAt),
        },
      },
    });

    return result as ChismeWithRespuestas | undefined;
  }

  async createChisme(chisme: InsertChisme): Promise<Chisme> {
    const [newChisme] = await db
      .insert(chismes)
      .values(chisme)
      .returning();
    return newChisme;
  }

  async voteChisme(id: string, voteType: "up" | "down"): Promise<void> {
    const increment = voteType === "up" ? 1 : -1;
    
    await db
      .update(chismes)
      .set({ score: sql`${chismes.score} + ${increment}` })
      .where(eq(chismes.id, id));
  }

  async reportChisme(id: string): Promise<void> {
    // For now, just log the report
    // In a real app, this would increment a report counter or flag the content
    console.log(`Chisme ${id} reported`);
  }

  async createRespuesta(respuesta: InsertRespuesta & { aliasAnonimo: string }): Promise<Respuesta> {
    const [newRespuesta] = await db
      .insert(respuestas)
      .values(respuesta)
      .returning();
    return newRespuesta;
  }
}

export const storage = new DatabaseStorage();
