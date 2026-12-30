# Amaro Index

A comprehensive web application for cataloging and managing amaro varieties, tasting notes, and flavor profiles. Built with a fully normalized database and RESTful API with complete CRUD functionality.

**Live demo: [amaro-index.com](https://amaro-index.com)** (read-only: browse, search and explore the catalog; accounts and edits are available when you run it locally).

## Project Overview

The Amaro Index transforms three spreadsheets containing amaro data into a normalized, queryable database with a full-featured API. The system includes:

- **514 Amaros** with detailed information
- **295 Manufacturers**
- **187 Locations** across 12+ countries
- **16 Style Categories** with flavor profiles
- **251 Reviewers** and tasting notes
- **30 Flavor Descriptors** with intensity mappings

## Technology Stack

### Backend
- **Node.js + TypeScript** - Type-safe server-side development
- **Express** - RESTful API framework
- **Prisma ORM** - Database modeling and migrations
- **SQLite** - Relational database, committed at `backend/prisma/dev.db` with the seeded catalog
- **csv-parse** - CSV data transformation

## Project Structure

```
amaro-index/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Request handlers for each entity
│   │   ├── routes/            # API route definitions
│   │   ├── scripts/           # Data transformation & seeding
│   │   │   ├── parseTastingNotes.ts
│   │   │   ├── parseVarieties.ts
│   │   │   ├── parseMapAlignment.ts
│   │   │   └── seed.ts
│   │   └── index.ts           # Express server entry point
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── migrations/        # Database migrations
│   └── package.json
├── seeds/                      # Original CSV data files
└── README.md
```

## Database Schema

### Core Entities

**Amaro**
- Primary entity containing name, ABV, style, description
- Relations to manufacturers, locations, flavor profiles, and tasting notes

**Manufacturer**
- Company information for amaro producers

**Location**
- Geographic data (city, region, country)

**StyleCategory**
- Amaro style classifications (aperitivo, fernet, alpine, etc.)
- Linked to flavor intensity matrix

**FlavorProfile**
- Numeric ratings (0-4) for flavor dimensions
- Includes: bitterness, sweetness, citrus, dark fruit, spices, mint, herbs, wood, floral, vegetal, nutty, vanilla, cocoa, smoky

**TastingNote**
- Descriptive tasting information
- Color, nose, taste, aftertaste, opinion
- Linked to reviewers

**Reviewer**
- People and sources who provided tasting notes

**FlavorDescriptor & StyleFlavorIntensity**
- Normalized flavor matrix from the varieties spreadsheet
- Maps flavor descriptors to style categories with intensity levels (strong/moderate/low)

## API Endpoints

### Amaros
- `GET /api/amaros` - List all amaros (with pagination, search, and filtering)
  - Query params: `page`, `limit`, `search`, `style`, `country`, `manufacturer`
- `GET /api/amaros/:id` - Get single amaro with all relations
- `POST /api/amaros` - Create new amaro
- `PUT /api/amaros/:id` - Update amaro
- `DELETE /api/amaros/:id` - Delete amaro
- `PUT /api/amaros/:id/flavor-profile` - Add/update flavor profile
- `POST /api/amaros/:id/tasting-notes` - Add tasting note

### Manufacturers
- `GET /api/manufacturers` - List all manufacturers
- `GET /api/manufacturers/:id` - Get manufacturer with amaros
- `POST /api/manufacturers` - Create manufacturer
- `PUT /api/manufacturers/:id` - Update manufacturer
- `DELETE /api/manufacturers/:id` - Delete manufacturer

### Locations
- `GET /api/locations` - List all locations
- `GET /api/locations/:id` - Get location with amaros
- `POST /api/locations` - Create location
- `PUT /api/locations/:id` - Update location
- `DELETE /api/locations/:id` - Delete location

### Style Categories
- `GET /api/style-categories` - List all styles with flavor intensities
- `GET /api/style-categories/:id` - Get style with amaros

### Reviewers
- `GET /api/reviewers` - List all reviewers
- `GET /api/reviewers/:id` - Get reviewer with tasting notes

### Health Check
- `GET /api/health` - API health status

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd amaro-index/backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Point Prisma at the database**

Create `backend/.env` with:
```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="<a long random string>"
```
The seeded SQLite database is already in the repository at `backend/prisma/dev.db`.

4. **Run migrations**
```bash
npx prisma migrate dev
```

5. **Seed the database**
```bash
npm run seed
```
This will parse all CSV files and populate the database with normalized data.

6. **Start the development server**
```bash
npm run dev
```

The API will be available at `http://localhost:3001/api`

### Prisma Studio

To explore and edit data visually:
```bash
npx prisma studio
```

## Data Transformation

The project includes sophisticated CSV parsers that normalize the data:

### Tasting Notes Parser
- Extracts 514 amaro entries with full details
- Parses flavor profiles (0-4 scale ratings)
- Extracts tasting notes and reviewer information
- Handles location data (city, region, country)

### Varieties Parser
- Transforms the flavor matrix from wide to normalized format
- Creates 16 style categories with descriptions and examples
- Maps 30 flavor descriptors to styles with intensity levels
- Handles strong/moderate/low intensity classifications

### Map Alignment Parser
- Reconciles manufacturer and location data
- Provides fallback data for missing information
- Maps 384 entries for data enrichment

## Development Scripts

```bash
npm run dev          # Start dev server with hot reload
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production build
npm run seed         # Seed database from CSV files
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio
```

## Example API Usage

### Get amaros with filtering
```bash
curl "http://localhost:3001/api/amaros?search=campari&limit=10"
```

### Get specific amaro
```bash
curl "http://localhost:3001/api/amaros/:id"
```

### Create new amaro
```bash
curl -X POST http://localhost:3001/api/amaros \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Custom Amaro",
    "abv": 30,
    "styleId": "..."
  }'
```

### Add flavor profile
```bash
curl -X PUT http://localhost:3001/api/amaros/:id/flavor-profile \
  -H "Content-Type: application/json" \
  -d '{
    "bitterness": 3,
    "sweetness": 2,
    "citrus": 4
  }'
```

## Data Sources

The application is seeded from three CSV files in the `seeds/` directory:
- `Amaro General Flavor Profiles (from Reddit wiki) - Tasting Notes.csv`
- `Amaro General Flavor Profiles (from Reddit wiki) - Amaro Varieties.csv`
- `Amaro General Flavor Profiles (from Reddit wiki) - Map alignment.csv`

Map boundaries: countries from Natural Earth (`world-atlas`), US states from the Census Bureau (`us-atlas`), and Italian regions from ISTAT via [openpolis/geojson-italy](https://github.com/openpolis/geojson-italy), CC-BY 4.0.

## Recipes

Visitors can submit a drink recipe for one or more bottles at `/recipes`. There are no accounts: a submission is stored as `pending` and is not listed until it is approved at `/review`, which needs the `ADMIN_KEY` set in the backend environment. A hidden form field and a per-address limit (5 an hour) slow down spam. 

## Bottle proposals

`/propose` takes a new bottle: name, producer, country and a link where it can be checked, plus optional region, town, style, strength and description. Proposals are stored in `BottleSubmission` and do not touch the catalog. Approving one on `/review` creates the bottle and links it to the matching producer, place and style, creating the producer or place if the catalog does not have it. The form refuses a name the catalog already has.

## Tasting note submissions

Each bottle page has an "Add a tasting note" form with the same five parts as the existing notes: color, nose, taste, aftertaste and opinion. Submissions are stored in `TastingNoteSubmission`. Approving one on `/review` copies it to the bottle's notes, credited to the name given, if any.

## MotherDuck export

`scripts/export_motherduck.py` copies the public catalog from Postgres into a MotherDuck database (`amaro_index` by default) for analysis. The app itself does not read from MotherDuck.

```bash
pip install duckdb
MOTHERDUCK_TOKEN=... npm run export:motherduck
```

- **Source:** `DATABASE_URL_UNPOOLED`, then `DATABASE_URL`, then the local dev database. To export production, pass the Neon connection string from the Neon dashboard as `DATABASE_URL_UNPOOLED`.
- **Target:** set `MOTHERDUCK_DATABASE` to use another database name. `--dry-run [file]` writes a local DuckDB file and needs no token.
- **What is copied:** bottles, producers, locations, styles, flavor profiles, tasting notes, reviewers, approved recipes, plus `bottle_histories` and `bars` from the JSON files in `frontend/src/data`. Accounts and pending or rejected submissions are not exported.
- Each run replaces every table in one transaction.

## Bottle histories

`frontend/src/data/histories.json` holds a short history for a bottle, keyed by its catalog name: a summary of the bottle, its producer and its known ingredients, a few curiosities, and the pages it was written from. A bottle page shows a History section when its name has an entry. The summaries are written from the listed sources; add an entry by hand in the same shape.

## Bottle images

`scripts/bottle_images.py` reads `scripts/bottle-sources.json` (bottle name, the producer's product page, and optionally a direct image URL), removes the background, centres the bottle on a transparent 800px square, saves it to `frontend/public/bottles/` and records the path and source page on the bottle. A cutout that is not bottle-shaped is rejected, so a lifestyle photo or a cropped shot fails loudly. Needs `pip install "rembg[cpu]" pillow requests`. Images belong to their producers; each is credited with a link to its source page.

## Frontend Application

A React-based web application with user authentication and personal tasting tracking.

### Features

- User Registration and Authentication (JWT-based)
- Browse all amaros in a sortable/filterable table
- View detailed information for each amaro including:
  - Basic details (ABV, style, origin, manufacturer)
  - Flavor profiles with numeric ratings
  - Tasting notes from reviewers
- Personal Tasting History
  - Mark amaros as tasted
  - Add personal notes and ratings (1-5)
  - Track your tasting journey
- Exploration Pages
  - View all manufacturers in a table
  - Browse locations by country/region/city
  - Explore style categories with descriptions and examples

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (or another port if 5173 is in use).

### Frontend Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for client-side routing
- **Axios** for API requests
- **Context API** for authentication state management

### Pages

- `/` - Catalog: search, filter by style, country and strength, sort, and a random pick
- `/amaros/:id` - Bottle page: flavor wheel, flavor bars, tasting notes, similar bottles, and your tasting log
- `/explore/flavors` - Rank the catalog by any mix of flavors
- `/explore/styles` - Each style, its typical flavors and its bottles
- `/explore/regions` - Countries and regions, with each one's style mix
- `/explore/tasting-notes` - Search every tasting note
- `/explore/producers` - Producers and what each one bottles
- `/dashboard` - Personal tasting history (requires login)
- `/login` - User login
- `/signup` - User registration

### Running the Complete Application

1. Terminal 1 - Backend API:
```bash
cd backend
npm run dev
```

2. Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

Then open your browser to the frontend URL (usually `http://localhost:5173`).

## Next Steps

Potential enhancements:
- [ ] Image upload for amaros
- [ ] Advanced search with flavor profile matching
- [ ] Export functionality (CSV, JSON)
- [ ] API rate limiting and caching
- [ ] GraphQL API layer
- [ ] Mobile app
- [ ] Social features (share tastings, follow users)
- [ ] Recommendations based on tasting history

## License

ISC

## Deployment

Hosted on Vercel as one project: the Vite frontend is served as static files and the Express API runs as a single serverless function (`api/index.ts`). The database is Postgres on Neon, connected through Vercel Storage, which sets `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) on the project.

Environment variables: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `ADMIN_KEY` (the key for the `/review` page). Set `READ_ONLY=true` to refuse all writes.

First-time database setup, with both URLs exported:

```bash
npm run db:setup
```

This creates the tables and loads `backend/prisma/seed.sql`, the catalog as plain inserts that skip rows already present. Vercel keeps the database URLs as sensitive values that cannot be pulled to a laptop, so on Vercel the same step runs inside a build: `vercel deploy --prod --build-env SEED_DB=1`. After a schema change, apply it without reloading the seed: `vercel deploy --prod --build-env PUSH_DB=1`. `scripts/sqlite_to_postgres.py` is how the seed was first produced from the SQLite file.

`backend/prisma/dev.db` is the original SQLite catalog and is kept only as the source for that copy. Deploy with `vercel deploy --prod` from the repo root. ## Local database

Local development uses its own Postgres cluster in `backend/.pgdata` (not committed), on `127.0.0.1:54329`. `npm run dev:api`, or `npm run dev` inside `backend/`, starts it first; the first run creates it and loads the catalog from `backend/prisma/seed.sql`. Copy `backend/.env.example` to `backend/.env` for the matching URLs.

- `npm run db:local` starts it on its own, `npm run db:local:stop` stops it.
- After a schema change, with the URLs from `backend/.env` exported: `npm run db:push`.
- To start over, stop it and delete `backend/.pgdata`.

It needs Postgres installed (`brew install postgresql@14`).
