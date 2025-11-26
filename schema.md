
# 7Habits - Backend Architecture & Schema Specification

**Version:** 1.0
**Date:** 26/11/2025
**Source:** Based on Frontend MVP (React/PWA)

---

## 1. Architecture Overview

To transition the 7Habits PWA from local storage to a cloud-based infrastructure, the backend must handle **Authentication**, **Data Persistence**, **Social Real-time interactions**, and **Secure Gamification Logic** (preventing cheating).

### Recommended Stack
*   **Database:** PostgreSQL (Relational is best for structured user data and leaderboards).
*   **Auth:** JWT based (Supabase Auth, Firebase Auth, or NextAuth).
*   **API:** REST or GraphQL (REST detailed below).

---

## 2. Database Schema (PostgreSQL)

This schema maps the `types.ts` interfaces to a relational database structure.

### 2.1 Users Table (`users`)
Stores profile, gamification stats, and settings.

| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | Unique User ID |
| `email` | VARCHAR | UNIQUE, NOT NULL | User email |
| `name` | VARCHAR | NOT NULL | Display name |
| `avatar_seed` | VARCHAR | | Seed for DiceBear avatar |
| `avatar_bg` | VARCHAR | DEFAULT 'bg-gray-100' | Background color class |
| `joined_date` | TIMESTAMP | DEFAULT NOW() | Account creation date |
| `last_login` | DATE | | Used for Daily Login Bonus logic |
| **Physical Stats** | | | |
| `current_weight` | DECIMAL(5,2) | | Latest recorded weight |
| `goal_weight` | DECIMAL(5,2) | | Target weight |
| `activity_level` | VARCHAR | ENUM('sedentary', 'light', 'moderate', 'active') | |
| **Gamification** | | | |
| `xp` | INTEGER | DEFAULT 0 | Total Experience Points |
| `level` | INTEGER | DEFAULT 1 | Current Level |
| `streak` | INTEGER | DEFAULT 0 | Current daily streak |
| `last_streak` | INTEGER | DEFAULT 0 | Backup streak for restoration potion |
| `streak_freeze_count` | INTEGER | DEFAULT 0 | Inventory: Freeze items |
| **Settings (JSONB)** | | | |
| `settings` | JSONB | | Stores `NotificationSettings` (dark mode, times, etc.) |
| `active_habits` | TEXT[] | | Array of Habit IDs enabled by user |
| `custom_habit_names`| JSONB | | Key-Value pair: `{"water": "Hydration"}` |
| `theme` | VARCHAR | DEFAULT 'orange' | Visual theme preference |
| `integrations` | JSONB | | Stores connection status for GoogleFit/AppleHealth |

### 2.2 Daily Logs (`daily_logs`)
Replaces `HistoryEntry`. Stores what happened on a specific date.
**Composite Key:** `user_id` + `date` must be unique.

| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | |
| `user_id` | UUID | FK -> users.id | |
| `date` | DATE | NOT NULL | Local date of the log (YYYY-MM-DD) |
| `completed_habits`| TEXT[] | | Array of IDs: `['water', 'steps']` |
| `note` | TEXT | | Daily Journaling entry |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Audit timestamp |

### 2.3 Weight Entries (`weight_entries`)
Replaces `WeightEntry`.

| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT | PRIMARY KEY | Timestamp or Auto-inc ID |
| `user_id` | UUID | FK -> users.id | |
| `date` | DATE | NOT NULL | Date of weigh-in |
| `weight` | DECIMAL(5,2)| NOT NULL | Weight in kg |
| `diff` | DECIMAL(4,2) | | Difference from previous entry (calculated) |

### 2.4 Unlocked Badges (`user_badges`)
Maps which badges a user has earned.

| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | UUID | FK -> users.id | |
| `badge_id` | VARCHAR | | ID from `constants.BADGES` (e.g., '1', 'hydration_master') |
| `unlocked_at` | TIMESTAMP | DEFAULT NOW() | |

### 2.5 Friendships (`friendships`)
Manages the social graph.

| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | |
| `user_id_1` | UUID | FK -> users.id | Requester |
| `user_id_2` | UUID | FK -> users.id | Receiver |
| `status` | VARCHAR | ENUM('pending', 'accepted') | |

---

## 3. Server-Side Business Logic (Crucial)

To ensure integrity, these calculations move from `App.tsx` to the Backend.

### 3.1 Streak Calculation Job
*   **Trigger:** Runs daily at 00:00 Local Time (or on User Login).
*   **Logic:**
    1.  Check `daily_logs` for yesterday.
    2.  Check `users.active_habits`.
    3.  Calculate completion % (Completed / Active).
    4.  If % < 70%:
        *   Check `streak_freeze_count`.
        *   If > 0: Decrement count, **Maintain Streak**, Notify user "Freeze Used".
        *   If 0: Set `last_streak = streak`, Set `streak = 0`, Notify user "Streak Broken".

### 3.2 XP & Leveling (Anti-Cheat)
*   The frontend sends "Action: Complete Habit".
*   The backend:
    1.  Validates the date (cannot complete habits for future days).
    2.  Adds +10 XP.
    3.  Checks Level Threshold (Floor(XP / 100)).
    4.  If Level increases, return `levelUp: true` event to frontend.

### 3.3 Leaderboard Generation
*   **Query:** `SELECT id, name, avatar_seed, xp FROM users ORDER BY xp DESC LIMIT 50`.
*   **Optimization:** Refresh this materialized view every 5-10 minutes to avoid DB load, or use Redis for real-time ranking.

---

## 4. API Specification (REST)

### 4.1 Authentication
*   `POST /auth/signup` -> Returns JWT + User Object.
*   `POST /auth/login` -> Returns JWT + User Object.

### 4.2 User Data
*   `GET /user/me` -> Returns full profile (User interface).
*   `PATCH /user/me` -> Update settings, theme, habits, avatar.
    *   *Payload:* `{ "theme": "blue", "avatarBg": "bg-red-100" }`
*   `POST /user/reset` -> Wipes data (Gdpr).

### 4.3 Habits & History
*   `GET /history?start=2023-01-01&end=2023-01-31` -> Returns array of `HistoryEntry`.
*   `POST /habits/toggle`
    *   *Payload:* `{ "habitId": "water", "date": "2025-11-26" }`
    *   *Response:* `{ "success": true, "newXp": 1250, "streak": 12, "levelUp": false }`
    *   *Logic:* Handles toggle ON (add XP) and OFF (remove XP).
*   `POST /journal`
    *   *Payload:* `{ "date": "2025-11-26", "note": "Feeling good!" }`

### 4.4 Weight
*   `GET /weight` -> Returns list of `WeightEntry`.
*   `POST /weight` -> Adds entry, updates `users.current_weight`.
*   `DELETE /weight/:id` -> Removes entry, recalculates latest weight.

### 4.5 Shop & Social
*   `GET /leaderboard` -> Returns list of friends + user ranked.
*   `POST /shop/buy`
    *   *Payload:* `{ "item": "freeze" | "restore" }`
    *   *Logic:* Checks XP balance. Deducts XP. Grants item or restores streak.
*   `POST /social/nudge`
    *   *Payload:* `{ "friendId": "uuid" }`
    *   *Logic:* Sends push notification to friend, grants +5 XP to user.

---

## 5. Security Rules (RLS)

If using Supabase/Postgres RLS:

1.  **Users:** Users can only SELECT/UPDATE their own row (`auth.uid() == id`).
2.  **Logs/Weight:** Users can only CRUD rows where `user_id == auth.uid()`.
3.  **Public Profiles:** Anyone can SELECT `name`, `xp`, `avatar` of other users (for Leaderboard), but NOT `email` or `settings`.

---

## 6. Migration Plan (Frontend -> Backend)

To implement this without breaking the current app:

1.  **Phase 1 (Hybrid):** Keep `localStorage` as cache. On app start, fetch `GET /user/me` and sync to Redux/Context.
2.  **Phase 2 (Sync):** Every action (Toggle Habit, Log Weight) calls the API. Optimistic UI updates on frontend (update visually immediately, revert if API fails).
3.  **Phase 3 (Offline Sync):** Use a service worker queue to store API requests if offline, and replay them when online.

