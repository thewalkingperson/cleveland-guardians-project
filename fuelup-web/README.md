# FuelUp - MLB Nutrition Platform

A web platform that connects players, team nutritionists, and chefs to streamline food planning and ensure personalized nutrition compliance.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Nutrition API credentials (optional - Edamam, Nutritionix, or Spoonacular)

### Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   
   The project includes a `.env.local` file with SQLite configuration (no database setup needed!).
   
   For production or if you want to use PostgreSQL, create a `.env` file:
   ```env
   # SQLite (default - no setup needed)
   DATABASE_URL="file:./dev.db"
   
   # Or PostgreSQL (for production)
   # DATABASE_URL="postgresql://user:password@localhost:5432/fuelup?schema=public"
   
   # NextAuth (generate a random secret: openssl rand -base64 32)
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="dev-secret-key-change-in-production"
   
   # Nutrition API (optional - sign up at https://www.edamam.com/)
   NUTRITION_API_ID=""
   NUTRITION_API_KEY=""
   NUTRITION_API_URL="https://api.edamam.com/api/nutrition-details"
   ```

3. **Set Up Database**
   
   Generate Prisma Client:
   ```bash
   npm run db:generate
   ```
   
   Push schema to database (creates tables):
   ```bash
   npm run db:push
   ```
   
   Or run migrations (for production):
   ```bash
   npm run db:migrate
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📋 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio (database GUI)

## 🗄️ Database Setup

**Default: SQLite (No Setup Required!)**

The project uses SQLite by default, which creates a local database file (`dev.db`) automatically. No installation or configuration needed!

**For Production: PostgreSQL**

If you want to use PostgreSQL instead:
1. Update `DATABASE_URL` in `.env` to a PostgreSQL connection string
2. Update `prisma/schema.prisma` to use `provider = "postgresql"`
3. Run `npm run db:push` again

Free PostgreSQL options:
- **Supabase**: https://supabase.com
- **Neon**: https://neon.tech
- **Railway**: https://railway.app

## 🔑 Getting Nutrition API Credentials

### Edamam (Recommended)
1. Go to https://www.edamam.com/
2. Sign up for a free account
3. Create a new application in the dashboard
4. Copy your App ID and App Key to `.env`

### Alternative APIs
- **Nutritionix**: https://www.nutritionix.com/business/api
- **Spoonacular**: https://spoonacular.com/food-api

## 👥 User Roles

- **PLAYER**: Request meals, view approved plans, see nutrition summaries
- **PARENT**: Submit recipes, view linked player's plans, track approvals
- **NUTRITIONIST**: Review submissions, approve/reject meals, adjust plans
- **CHEF**: View approved meals, see nutrition breakdowns and instructions
- **ADMIN**: Full system access

## 🏗️ Project Structure

```
fuelup-web/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/                   # Next.js app directory
│   │   ├── (auth)/            # Authentication routes
│   │   ├── (dashboard)/       # Protected dashboard routes
│   │   │   ├── player/        # Player dashboard
│   │   │   ├── parent/        # Parent dashboard
│   │   │   ├── nutritionist/  # Nutritionist portal
│   │   │   └── chef/          # Chef dashboard
│   │   └── api/               # API routes
│   ├── components/            # React components
│   ├── lib/                   # Utilities and helpers
│   └── types/                 # TypeScript types
└── public/                    # Static assets
```

## 🔐 First User Setup

After setting up the database, you'll need to create users. You can:

1. Use Prisma Studio to manually create users:
   ```bash
   npm run db:studio
   ```
   (Note: Passwords should be hashed with bcrypt)

2. Or create a seed script (coming soon)

3. Or use the registration page once it's built

## 📝 Notes

- Make sure your PostgreSQL database is running before pushing the schema
- The `NEXTAUTH_SECRET` should be a random string (use `openssl rand -base64 32`)
- For production, use environment variables from your hosting provider
- Never commit your `.env` file to version control
