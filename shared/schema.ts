import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Chismes (Gossip) table
export const chismes = pgTable("chismes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  titulo: text("titulo").notNull(),
  contenido: text("contenido").notNull(),
  provincia: text("provincia").notNull(),
  ciudad: text("ciudad").notNull(),
  calle: text("calle"),
  numeroDesde: integer("numero_desde"),
  numeroHasta: integer("numero_hasta"),
  categoria: text("categoria"),
  score: integer("score").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Respuestas (Responses) table
export const respuestas = pgTable("respuestas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chismeId: varchar("chisme_id").notNull().references(() => chismes.id, { onDelete: "cascade" }),
  texto: text("texto").notNull(),
  aliasAnonimo: text("alias_anonimo").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const chismesRelations = relations(chismes, ({ many }) => ({
  respuestas: many(respuestas),
}));

export const respuestasRelations = relations(respuestas, ({ one }) => ({
  chisme: one(chismes, {
    fields: [respuestas.chismeId],
    references: [chismes.id],
  }),
}));

// Insert schemas with validation
export const insertChismeSchema = createInsertSchema(chismes).omit({
  id: true,
  score: true,
  createdAt: true,
}).extend({
  titulo: z.string().min(1, "El título es requerido").max(60, "El título no puede superar los 60 caracteres"),
  contenido: z.string().min(1, "El contenido es requerido").max(500, "El contenido no puede superar los 500 caracteres"),
  provincia: z.string().min(1, "La provincia es requerida"),
  ciudad: z.string().min(1, "La ciudad es requerida"),
  calle: z.string().optional(),
  numeroDesde: z.number().multipleOf(100, "Debe ser múltiplo de 100").optional(),
  numeroHasta: z.number().multipleOf(100, "Debe ser múltiplo de 100").optional(),
  categoria: z.string().optional(),
}).refine(
  (data) => {
    // If both numbers are provided, numeroHasta must be greater than numeroDesde
    if (data.numeroDesde !== undefined && data.numeroHasta !== undefined) {
      return data.numeroHasta > data.numeroDesde;
    }
    // If only one is provided, both should be provided
    if ((data.numeroDesde !== undefined && data.numeroHasta === undefined) ||
        (data.numeroDesde === undefined && data.numeroHasta !== undefined)) {
      return false;
    }
    return true;
  },
  {
    message: "Si proporcionas numeración, debes indicar tanto 'desde' como 'hasta', y 'hasta' debe ser mayor que 'desde'",
    path: ["numeroHasta"],
  }
);

export const insertRespuestaSchema = createInsertSchema(respuestas).omit({
  id: true,
  aliasAnonimo: true,
  createdAt: true,
}).extend({
  texto: z.string().min(1, "La respuesta no puede estar vacía").max(200, "La respuesta no puede superar los 200 caracteres"),
  chismeId: z.string().min(1, "ID de chisme requerido"),
});

// Types
export type Chisme = typeof chismes.$inferSelect;
export type InsertChisme = z.infer<typeof insertChismeSchema>;
export type Respuesta = typeof respuestas.$inferSelect;
export type InsertRespuesta = z.infer<typeof insertRespuestaSchema>;

// Extended type for Chisme with responses
export type ChismeWithRespuestas = Chisme & {
  respuestas: Respuesta[];
};
