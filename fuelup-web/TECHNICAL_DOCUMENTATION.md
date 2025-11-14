# FuelUp - Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Database Schema](#database-schema)
5. [Authentication & Authorization](#authentication--authorization)
6. [API Endpoints](#api-endpoints)
7. [User Roles & Workflows](#user-roles--workflows)
8. [Development Setup](#development-setup)
9. [Deployment](#deployment)
10. [Code Structure](#code-structure)

---

## Project Overview

FuelUp is a web-based nutrition management platform designed for MLB players, nutritionists, and chefs. The platform streamlines meal planning, recipe submission, approval workflows, and nutrition compliance tracking.

### Key Features

- Player meal request submission with automatic nutrition data fetching
- Parent recipe submission and approval workflow
- Nutritionist review and approval system
- Chef meal preparation tracking
- Role-based access control
- Meal plan management
- Parent-player linking system

---

## Technology Stack

### Frontend Framework

- **Next.js 16.0.1** - React framework with App Router
- **React 19.2.0** - UI library
- **TypeScript 5** - Type-safe JavaScript

### Styling

- **Tailwind CSS 4** - Utility-first CSS framework
- **PostCSS** - CSS processing
- **Radix UI** - Accessible component primitives
- **shadcn/ui** - Component design patterns

### Database & ORM

- **Prisma 5.19.0** - Type-safe ORM
- **SQLite** - Database (development)
- **PostgreSQL** - Recommended for production

### Authentication

- **NextAuth.js 4.24.7** - Authentication framework
- **bcryptjs 2.4.3** - Password hashing
- **JWT** - Session management

### Data Management

- **TanStack Query 5.56.2** - Server state management
- **React Hook Form 7.53.0** - Form state management
- **Zod 3.23.8** - Schema validation

### External Services

- **Edamam Nutrition API** - Nutrition data fetching

### Development Tools

- **ESLint 9** - Code linting
- **TypeScript** - Type checking
- **tsx 4.7.0** - TypeScript execution

---

## Architecture

### Application Structure

The application follows Next.js 16 App Router conventions with a clear separation of concerns:

```
src/
├── app/                    # Next.js App Router
│   ├── api/                # API route handlers
│   ├── dashboard/          # Protected dashboard pages
│   ├── login/              # Authentication pages
│   └── register/           # Registration pages
├── components/             # Reusable React components
│   ├── ui/                 # Base UI components
│   └── dashboard-layout.tsx
├── lib/                    # Utility functions and services
│   ├── auth.ts             # NextAuth configuration
│   ├── db.ts               # Prisma client
│   ├── nutrition-api.ts    # External API integration
│   └── utils.ts            # Helper functions
├── types/                  # TypeScript type definitions
└── middleware.ts           # Route protection middleware
```

### Design Patterns

1. **Server Components**: Default in Next.js App Router for optimal performance
2. **API Routes**: RESTful endpoints for backend operations
3. **Client Components**: Marked with "use client" for interactivity
4. **Middleware**: Route protection and authentication checks
5. **Type Safety**: Full TypeScript coverage with Prisma-generated types

### Data Flow

1. User interactions trigger client-side mutations
2. API routes handle business logic and database operations
3. Prisma ORM provides type-safe database access
4. TanStack Query manages server state and caching
5. React components render UI based on state

---

## Database Schema

### Models

#### User
- Primary user account model
- Fields: id, username, email, password, name, role, createdAt, updatedAt
- Roles: PLAYER, PARENT, NUTRITIONIST, CHEF, ADMIN
- Relationships: PlayerProfile, ParentLink, MealSubmission, Plan, ApprovalLog

#### PlayerProfile
- Extended profile for players
- Fields: allergies, dietaryGoals, currentPhase, targetCalories, targetProtein, targetCarbs, targetFat
- Training phases: OFF_SEASON, PRE_SEASON, IN_SEASON, POST_SEASON, INJURY_RECOVERY

#### ParentLink
- Links players to parent accounts
- Fields: playerId, parentId, status (PENDING, ACCEPTED, REJECTED)
- Unique constraint on playerId and parentId combination

#### MealSubmission
- Core meal/recipe submission model
- Fields: mealName, description, ingredients, recipe, cookingInstructions
- Nutrition data: calories, protein, carbs, fat, fiber, sugar, sodium, allergens
- Status: PENDING, APPROVED, REJECTED, MODIFIED, COMPLETED
- API metadata: apiProvider, apiData

#### Plan
- Meal plan for players
- Fields: name, description, startDate, endDate, trainingPhase
- Relationships: Player, Nutritionist, PlanItems

#### PlanItem
- Individual meal items within a plan
- Fields: mealName, mealDate, mealType, notes
- Optional relationship to MealSubmission

#### ApprovalLog
- Audit trail for meal approvals
- Fields: action (APPROVED, REJECTED, MODIFIED), notes, createdAt
- Relationships: MealSubmission, Nutritionist

### Database Constraints

- Unique constraints on email and username
- Foreign key relationships with cascade deletes where appropriate
- Indexes on frequently queried fields (status, submittedById, playerId, parentId)

---

## Authentication & Authorization

### Authentication Flow

1. User submits credentials via login form
2. NextAuth credentials provider validates against database
3. Password verification using bcryptjs
4. JWT token generated with user ID and role
5. Session stored in HTTP-only cookie

### Authorization

- Middleware protects all routes except public paths (/login, /register, /)
- Role-based access control enforced at:
  - Route level (middleware)
  - API route level (session checks)
  - Component level (conditional rendering)

### User Roles

- **PLAYER**: Submit meal requests, view approved recipes from parents, manage parent links
- **PARENT**: Submit recipes, view linked players, manage recipes
- **NUTRITIONIST**: Review and approve/reject meal submissions, create meal plans
- **CHEF**: View approved meals, mark meals as completed
- **ADMIN**: Full system access (future implementation)

### Session Management

- JWT tokens stored in HTTP-only cookies
- Session includes: user id, email, name, role
- Automatic token refresh on activity
- Secure logout clears session

---

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/demo` - Demo account creation
- `POST /api/auth/[...nextauth]` - NextAuth handler

### Meals

- `POST /api/meals/submit` - Submit meal request or recipe
- `DELETE /api/meals/[id]` - Delete meal submission (owner only)

### Player

- `GET /api/player/meals` - Get player's meal submissions
- `GET /api/player/parent-recipes` - Get approved recipes from linked parents
- `GET /api/player/parents` - Get parent links
- `POST /api/player/parents` - Add parent by username
- `DELETE /api/player/parents/[id]` - Remove parent link

### Parent

- `GET /api/parent/recipes` - Get parent's recipe submissions
- `GET /api/parent/data` - Get parent dashboard data

### Nutritionist

- `GET /api/nutritionist/submissions` - Get all meal submissions
- `GET /api/nutritionist/submissions/[id]` - Get specific submission
- `PATCH /api/nutritionist/submissions/[id]` - Approve/reject/modify submission

### Chef

- `GET /api/chef/approved-meals` - Get all player meal requests
- `PATCH /api/chef/meals/[id]/complete` - Mark meal as completed

---

## User Roles & Workflows

### Player Workflow

1. Register account with PLAYER role
2. Link parent accounts by username
3. View approved recipes from linked parents
4. Submit meal requests (manual or from approved parent recipes)
5. View meal status and nutrition information
6. Delete own meal submissions

### Parent Workflow

1. Register account with PARENT role
2. Get linked to player account (by player)
3. Submit recipes for nutritionist review
4. View recipe approval status
5. Delete own recipe submissions

### Nutritionist Workflow

1. View all pending meal submissions (from players and parents)
2. Review submission details including nutrition data
3. Approve, reject, or modify submissions
4. Add notes/comments to submissions
5. Approved parent recipes appear in linked player's approved recipes list

### Chef Workflow

1. View all player meal requests (PENDING, APPROVED, MODIFIED)
2. View detailed nutrition breakdowns and cooking instructions
3. Mark meals as completed when prepared
4. Completed meals filtered from active list

### Auto-Approval Logic

When a player submits a meal request that matches an approved recipe from a linked parent:
1. System compares meal name and ingredients
2. If match found, meal is auto-approved
3. Approval log entry created referencing parent recipe approval
4. Meal sent directly to chef dashboard

---

## Development Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn
- SQLite (for local development)

### Installation

1. Clone repository
2. Install dependencies: `npm install`
3. Set up environment variables (see .env.local.example)
4. Generate Prisma client: `npm run db:generate`
5. Push database schema: `npm run db:push`
6. Seed database (optional): `npm run db:seed`
7. Start development server: `npm run dev`

### Environment Variables

```
DATABASE_URL="file:./prisma/dev.db"
NEXTAUTH_URL="http://localhost:3001"
NEXTAUTH_SECRET="your-secret-key"
NUTRITION_API_ID="your-edamam-app-id"
NUTRITION_API_KEY="your-edamam-app-key"
NUTRITION_API_URL="https://api.edamam.com/api/nutrition-details"
```

### Database Commands

- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create migration
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with test data
- `npm run db:clear-all-meals` - Clear all meal submissions

### Development Server

- Runs on port 3001 (configurable in package.json)
- Hot module replacement enabled
- TypeScript type checking
- ESLint code linting

---

## Deployment

### Production Considerations

1. **Database**: Switch from SQLite to PostgreSQL
   - Update DATABASE_URL in production environment
   - Run migrations: `npm run db:migrate`

2. **Environment Variables**: Set all required variables in production environment

3. **NextAuth Secret**: Generate secure random string for NEXTAUTH_SECRET

4. **API Keys**: Configure Edamam API credentials

5. **Build**: Run `npm run build` to create production build

6. **Start**: Run `npm start` to start production server

### Recommended Hosting

- **Vercel**: Optimized for Next.js deployments
- **Railway**: Easy PostgreSQL integration
- **Supabase**: PostgreSQL with additional features
- **AWS/GCP/Azure**: Enterprise deployments

### Security Checklist

- Use HTTPS in production
- Secure NEXTAUTH_SECRET
- Validate all user inputs
- Implement rate limiting
- Use environment variables for secrets
- Enable CORS restrictions
- Regular dependency updates

---

## Code Structure

### Component Organization

Components are organized by functionality:

- `components/ui/` - Base UI components (Button, Card, Input, etc.)
- `components/dashboard-layout.tsx` - Shared dashboard layout
- `components/providers.tsx` - React context providers

### Utility Functions

- `lib/auth.ts` - NextAuth configuration
- `lib/db.ts` - Prisma client singleton
- `lib/nutrition-api.ts` - Edamam API integration
- `lib/meal-utils.ts` - Meal-related utilities
- `lib/utils.ts` - General utility functions

### Type Definitions

- `types/next-auth.d.ts` - NextAuth type extensions
- Prisma-generated types from schema

### API Route Structure

API routes follow RESTful conventions:
- GET for data retrieval
- POST for creation
- PATCH for updates
- DELETE for removal

All API routes include:
- Authentication checks
- Role-based authorization
- Error handling
- Type-safe request/response handling

### State Management

- Server state: TanStack Query
- Form state: React Hook Form
- UI state: React useState/useReducer
- Global state: React Context (SessionProvider)

### Styling Approach

- Utility-first with Tailwind CSS
- Component variants using class-variance-authority
- Consistent design system with shadcn/ui patterns
- Responsive design with Tailwind breakpoints
- Dark text colors for accessibility (text-gray-900)

---

## Additional Notes

### Meal Reference IDs

Meals are assigned readable reference IDs (e.g., MEAL-YBIS) for easy tracking. Generated from the last 4 characters of the database ID.

### Nutrition API Integration

The platform integrates with Edamam Nutrition API to automatically fetch nutrition data based on ingredients. API responses are cached in the database for performance.

### Data Integrity

- Cascade deletes maintain referential integrity
- Foreign key constraints prevent orphaned records
- Unique constraints prevent duplicate data
- Validation at both client and server levels

### Performance Considerations

- Prisma connection pooling
- TanStack Query caching
- Server-side rendering for initial load
- Client-side navigation for subsequent pages
- Optimized database queries with indexes

---

## Support & Maintenance

### Logging

- Console logging for development
- Error tracking recommended for production
- API request logging for debugging

### Testing

- Manual testing with demo accounts
- Test credentials available in TEST_CREDENTIALS.md
- Database seed script for consistent test data

### Updates

- Regular dependency updates recommended
- Database migrations for schema changes
- Backward compatibility considerations for API changes

---

## License

[Specify license information]

---

## Contact

[Specify contact information for technical support]

