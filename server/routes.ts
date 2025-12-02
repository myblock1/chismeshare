import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChismeSchema, insertRespuestaSchema } from "@shared/schema";
import { validateContent } from "./utils/moderation";
import { generateAnonymousAlias } from "./utils/aliases";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/chismes - Search and filter gossip
  // Query params: provincia, ciudad, calle (optional), numeroDesde (optional), numeroHasta (optional), sortBy (popular|recent)
  app.get("/api/chismes", async (req, res) => {
    try {
      const { provincia, ciudad, calle, numeroDesde, numeroHasta, sortBy } = req.query;

      // Validate required parameters
      if (!provincia || !ciudad) {
        return res.status(400).json({ 
          error: "Provincia y ciudad son requeridos" 
        });
      }

      const filters = {
        provincia: provincia as string,
        ciudad: ciudad as string,
        calle: calle ? (calle as string) : undefined,
        numeroDesde: numeroDesde ? parseInt(numeroDesde as string) : undefined,
        numeroHasta: numeroHasta ? parseInt(numeroHasta as string) : undefined,
        sortBy: (sortBy as "popular" | "recent") || "popular",
      };

      const chismes = await storage.getChismes(filters);
      res.json(chismes);
    } catch (error) {
      console.error("Error fetching chismes:", error);
      res.status(500).json({ error: "Error al obtener los chismes" });
    }
  });

  // POST /api/chismes - Create new gossip with moderation
  app.post("/api/chismes", async (req, res) => {
    try {
      // Validate request body
      const validation = insertChismeSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: validation.error.errors[0].message 
        });
      }

      const chismeData = validation.data;

      // Content moderation - check title
      const titleError = validateContent(chismeData.titulo);
      if (titleError) {
        return res.status(400).json({ error: titleError });
      }

      // Content moderation - check content
      const contentError = validateContent(chismeData.contenido);
      if (contentError) {
        return res.status(400).json({ error: contentError });
      }

      const newChisme = await storage.createChisme(chismeData);
      
      // Return with empty respuestas array
      const chismeWithRespuestas = {
        ...newChisme,
        respuestas: [],
      };

      res.status(201).json(chismeWithRespuestas);
    } catch (error) {
      console.error("Error creating chisme:", error);
      res.status(500).json({ error: "Error al crear el chisme" });
    }
  });

  // POST /api/chismes/:id/vote - Vote on gossip
  app.post("/api/chismes/:id/vote", async (req, res) => {
    try {
      const { id } = req.params;
      const { voteType } = req.body;

      if (!["up", "down"].includes(voteType)) {
        return res.status(400).json({ 
          error: "Tipo de voto inválido. Debe ser 'up' o 'down'" 
        });
      }

      await storage.voteChisme(id, voteType);
      res.json({ success: true });
    } catch (error) {
      console.error("Error voting on chisme:", error);
      res.status(500).json({ error: "Error al registrar el voto" });
    }
  });

  // POST /api/chismes/:id/respuestas - Add anonymous response to gossip
  app.post("/api/chismes/:id/respuestas", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Validate chisme exists
      const chisme = await storage.getChismeById(id);
      if (!chisme) {
        return res.status(404).json({ error: "Chisme no encontrado" });
      }

      // Validate request body
      const validation = insertRespuestaSchema.safeParse({
        chismeId: id,
        texto: req.body.texto,
      });

      if (!validation.success) {
        return res.status(400).json({ 
          error: validation.error.errors[0].message 
        });
      }

      const respuestaData = validation.data;

      // Content moderation
      const contentError = validateContent(respuestaData.texto);
      if (contentError) {
        return res.status(400).json({ error: contentError });
      }

      // Generate anonymous alias
      const aliasAnonimo = generateAnonymousAlias();

      const newRespuesta = await storage.createRespuesta({
        ...respuestaData,
        aliasAnonimo,
      });

      res.status(201).json(newRespuesta);
    } catch (error) {
      console.error("Error creating respuesta:", error);
      res.status(500).json({ error: "Error al crear la respuesta" });
    }
  });

  // POST /api/chismes/:id/report - Report gossip
  app.post("/api/chismes/:id/report", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Validate chisme exists
      const chisme = await storage.getChismeById(id);
      if (!chisme) {
        return res.status(404).json({ error: "Chisme no encontrado" });
      }

      await storage.reportChisme(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error reporting chisme:", error);
      res.status(500).json({ error: "Error al reportar el chisme" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
