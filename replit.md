# La Chusma - Anonymous Neighborhood Gossip Platform

## Overview

La Chusma is a full-stack web application for sharing and reading anonymous neighborhood gossip. The platform allows users to post and browse location-based gossip without any authentication system, ensuring complete anonymity. Users can search for gossip by geographic location (province, city, street, and address range), vote on posts, and respond anonymously to discussions.

The application combines a card-based feed interface similar to Reddit with location-centric organization inspired by Nextdoor, creating a playful and engaging experience for community-based anonymous sharing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and caching
- shadcn/ui component library built on Radix UI primitives
- TailwindCSS for styling with custom design system

**Design System:**
- Custom Tailwind configuration with HSL-based color system supporting light/dark modes
- Typography: Inter for UI text, Space Grotesk for branding
- Mobile-first responsive design approach
- Component-based architecture with reusable UI primitives

**State Management:**
- React Query handles all server state with optimistic updates
- Local component state managed with React hooks
- No global state management library (Redux/Zustand) needed due to server-centric architecture

**Key Components:**
- `HomePage`: Main feed with search filters, gossip cards, and sorting
- `GossipCard`: Individual gossip post display with voting and expansion
- `SearchFilters`: Location-based search with province/city/street filters
- `NewGossipDialog`: Form for creating new anonymous posts
- `ResponseThread`: Threaded responses with anonymous aliases

### Backend Architecture

**Technology Stack:**
- Node.js with Express for HTTP server
- TypeScript for type safety across the stack
- Drizzle ORM for database operations
- Neon Serverless PostgreSQL as the database provider
- WebSocket support via ws package for Neon connection

**API Design:**
- RESTful API with `/api` prefix
- JSON request/response format
- No authentication or session management (fully anonymous)
- Content moderation utilities for filtering prohibited words and personal information

**Key Routes:**
- `GET /api/chismes` - Search and filter gossip with query parameters (provincia, ciudad, calle, numeroDesde, numeroHasta, sortBy)
- `POST /api/chismes` - Create new gossip with validation and moderation
- `POST /api/chismes/:id/vote` - Vote on gossip (up/down)
- `POST /api/chismes/:id/respuestas` - Add anonymous response to gossip
- `POST /api/chismes/:id/report` - Report inappropriate content

**Content Moderation:**
- Server-side validation using Zod schemas
- Prohibited word filtering (insults, threats, personal data)
- Name pattern detection to prevent doxxing
- Character limits: 60 for titles, 500 for content

**Anonymous Alias Generation:**
- Random adjective + noun combinations (e.g., "Gato Amarillo", "Vecino Misterioso")
- Generated server-side for each response to maintain consistency within threads

### Database Schema

**Technology:**
- PostgreSQL via Neon Serverless
- Drizzle ORM for type-safe database queries
- Schema-first approach with TypeScript type generation

**Tables:**

1. **chismes** (Gossip Posts)
   - `id`: UUID primary key (auto-generated)
   - `titulo`: Text, required, max 60 characters
   - `contenido`: Text, required, max 500 characters
   - `provincia`: Text, required
   - `ciudad`: Text, required
   - `calle`: Text, optional
   - `numeroDesde`: Integer, optional (address range start)
   - `numeroHasta`: Integer, optional (address range end)
   - `categoria`: Text, optional
   - `score`: Integer, default 0 (voting score)
   - `createdAt`: Timestamp, auto-generated

2. **respuestas** (Responses)
   - `id`: UUID primary key (auto-generated)
   - `chismeId`: Foreign key to chismes (cascade delete)
   - `texto`: Text, required
   - `aliasAnonimo`: Text, required (server-generated)
   - `createdAt`: Timestamp, auto-generated

**Relations:**
- One-to-many: chismes → respuestas
- Cascade delete: deleting a chisme removes all its respuestas

**Indexing Strategy:**
- Primary focus on location-based queries (provincia, ciudad, calle)
- Sorting by score (popular) and createdAt (recent)

### Build and Deployment

**Development Mode:**
- Vite dev server with HMR (Hot Module Replacement)
- Express server proxy for API requests
- TypeScript compilation on-the-fly
- Replit-specific plugins for debugging and cartographer

**Production Build:**
- `vite build` compiles frontend to `dist/public`
- `esbuild` bundles backend to `dist/index.js`
- Static file serving from Express in production
- Environment variable required: `DATABASE_URL`

**Scripts:**
- `npm run dev` - Development server with hot reload
- `npm run build` - Production build
- `npm run start` - Production server
- `npm run db:push` - Push Drizzle schema to database

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Cloud-native PostgreSQL database
- Connection via `@neondatabase/serverless` package
- Requires `DATABASE_URL` environment variable
- WebSocket-based connection pooling

### UI Component Library
- **shadcn/ui**: Unstyled, accessible component primitives
- Built on Radix UI for accessibility compliance
- Customizable via Tailwind CSS
- Components include: Dialog, Card, Button, Select, Toast, Tabs, etc.

### Form Management
- **React Hook Form**: Form state and validation
- **Zod**: Schema validation for runtime type checking
- **@hookform/resolvers**: Zod integration with React Hook Form

### Date Handling
- **date-fns**: Modern date utility library
- Used for formatting relative timestamps ("hace 2 horas")
- Spanish locale support (`date-fns/locale/es`)

### Development Tools
- **Replit Plugins**: Development banner, cartographer, error overlay
- **TypeScript**: Type checking across frontend and backend
- **Drizzle Kit**: Database migration and schema management

### Location Data
- Hardcoded Argentine provinces and cities in `shared/locations.ts`
- No external geocoding API required
- Pre-defined list of major cities per province