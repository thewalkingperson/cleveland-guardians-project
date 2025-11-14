# Environment Variables Setup

Create a `.env` file in the root directory with the following variables:

```env
# Database Connection
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=SCHEMA
DATABASE_URL="postgresql://user:password@localhost:5432/fuelup?schema=public"

# NextAuth Configuration
# For development, use: http://localhost:3000
# Generate secret with: openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"

# Nutrition API (Edamam)
# Sign up at: https://www.edamam.com/
# Get credentials from: https://developer.edamam.com/edamam-docs-nutrition-api
NUTRITION_API_ID="your-edamam-app-id"
NUTRITION_API_KEY="your-edamam-app-key"
NUTRITION_API_URL="https://api.edamam.com/api/nutrition-details"
```

## Quick Setup Commands

```bash
# Generate NextAuth secret
openssl rand -base64 32

# Copy example env file (if it exists)
cp .env.example .env

# Then edit .env with your actual values
```


