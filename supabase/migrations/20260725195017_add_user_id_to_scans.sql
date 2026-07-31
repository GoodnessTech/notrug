/*
# Add user_id column to scans (optional per-scan ownership)

1. Modified Tables
- `scans`
  - Add `user_id` (uuid, nullable) — when a signed-in user runs a scan, their Supabase auth
    user id is stored here so the "My Scans" feed can filter by owner. Existing rows keep
    NULL and remain part of the public Global Feed. No foreign key is added so that deleting
    a user does not cascade-delete historical scan records.

2. Security
- No RLS policy changes. Existing policies already allow anon + authenticated full CRUD
  (WITH CHECK (true)), so authenticated inserts carrying a user_id succeed and reads remain
  public. "My Scans" is filtered client-side by user_id; the Global Feed remains shared.

3. Important Notes
- The column is intentionally nullable: anonymous scans (no sign-in) store NULL and stay
  in the global public feed. Only scans made while signed in are associated with a user.
- Idempotent: uses ADD COLUMN IF NOT EXISTS.
*/

ALTER TABLE scans ADD COLUMN IF NOT EXISTS user_id uuid;
CREATE INDEX IF NOT EXISTS scans_user_id_idx ON scans (user_id) WHERE user_id IS NOT NULL;
