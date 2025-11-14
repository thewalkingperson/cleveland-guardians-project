# Test Credentials

## 🎯 Simple Test Accounts (Quick Testing)

**Password for all: `testing`**

| Role | Email | Username |
|------|-------|----------|
| **Player** | test-player@fuelup.com | @test-player |
| **Parent** | test-parent@fuelup.com | @test-parent |
| **Nutritionist** | test-nutritionist@fuelup.com | @test-nutritionist |
| **Chef** | test-chef@fuelup.com | @test-chef |

**Note:** Test-parent is already linked to test-player.

---

## 📋 Detailed Test Accounts

All detailed accounts use the password: **`password123`**

## Players

| Name | Email | Username |
|------|-------|----------|
| José Ramírez | jose.ramirez@guardians.com | @jose_ramirez |
| Shane Bieber | shane.bieber@guardians.com | @shane_bieber |
| Andrés Giménez | andres.gimenez@guardians.com | @andres_gimenez |
| Steven Kwan | steven.kwan@guardians.com | @steven_kwan |
| Triston McKenzie | triston.mckenzie@guardians.com | @triston_mckenzie |

## Parents

| Name | Email | Username | Linked To |
|------|-------|----------|-----------|
| Maria Ramírez | maria.ramirez@example.com | @maria_ramirez | José Ramírez |
| John Bieber | john.bieber@example.com | @john_bieber | Shane Bieber |
| Carlos Giménez | carlos.gimenez@example.com | @carlos_gimenez | (Not linked) |

## Staff

| Role | Name | Email | Username |
|------|------|-------|----------|
| Nutritionist | Dr. Sarah Johnson | nutritionist@guardians.com | @nutritionist_sarah |
| Chef | Chef Michael Rodriguez | chef@guardians.com | @chef_mike |

## Test Data Created

- ✅ 5 Players with profiles
- ✅ 3 Parents
- ✅ 2 Parent-Player links (already accepted)
- ✅ 5 Meal submissions (3 approved, 2 pending)
- ✅ Approval logs for approved meals
- ✅ 1 Meal plan for José Ramírez

## Quick Test Scenarios

### Scenario 1: Player Workflow
1. Login as `jose.ramirez@guardians.com` / `password123`
2. View "My Meals" - see submitted meals
3. View "Manage Parents" - see linked parent (Maria)
4. Request a new meal

### Scenario 2: Parent Workflow
1. Login as `maria.ramirez@example.com` / `password123`
2. View "Your Recipes" - see submitted recipes
3. View "Linked Players" - see José Ramírez
4. Submit a new recipe

### Scenario 3: Nutritionist Workflow
1. Login as `nutritionist@guardians.com` / `password123`
2. View pending submissions (2 pending meals)
3. Review and approve/reject meals
4. See approval statistics

### Scenario 4: Chef Workflow
1. Login as `chef@guardians.com` / `password123`
2. View approved meals (3 approved)
3. See nutrition breakdowns and cooking instructions

### Scenario 5: Parent Linking
1. Login as `jose.ramirez@guardians.com`
2. Go to "Manage Parents"
3. Add parent by username: `carlos_gimenez`
4. Parent will receive link request

## Re-seeding the Database

To reset and re-seed the database:

```bash
npm run db:seed
```

This will create/update all test users and data. Existing data will be updated (not duplicated) thanks to `upsert` operations.

