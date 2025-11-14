# Quick Start - No Database Setup Required! 🚀

You can run FuelUp immediately using SQLite (no database installation needed).

## 3 Simple Steps:

### 1. Install Dependencies
```bash
cd fuelup-web
npm install
```

### 2. Create Environment File
Create a file named `.env.local` in the `fuelup-web` directory with this content:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-key-change-in-production"
NUTRITION_API_ID=""
NUTRITION_API_KEY=""
NUTRITION_API_URL="https://api.edamam.com/api/nutrition-details"
```

### 3. Initialize Database & Run
```bash
npm run db:generate
npm run db:push
npm run dev
```

That's it! Open http://localhost:3000 in your browser.

---

**Note:** The database file (`dev.db`) will be created automatically in the `fuelup-web` directory. No PostgreSQL or any other database software needed!

