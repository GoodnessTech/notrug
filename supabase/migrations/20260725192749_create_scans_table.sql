/*
# Create scans table (single-tenant, no auth)

1. New Tables
- `scans`
- `id` (uuid, primary key)
- `contract_address` (text, not null) — the Solana token mint scanned
- `verdict` (text, not null) — 'clean' | 'high_risk' | 'medium_risk'
- `risk_score` (integer, 0-100)
- `report` (jsonb) — full structured analysis (metrics, flags, summary bullets)
- `created_at` (timestamptz, defaults to now)
2. Security
- Enable RLS on `scans`.
- Single-tenant no-auth app: allow anon + authenticated full CRUD (data is intentionally shared/public).
*/

CREATE TABLE IF NOT EXISTS scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_address text NOT NULL,
  verdict text NOT NULL CHECK (verdict IN ('clean', 'medium_risk', 'high_risk')),
  risk_score integer NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  report jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scans_contract_address_idx ON scans (contract_address);
CREATE INDEX IF NOT EXISTS scans_created_at_idx ON scans (created_at DESC);

ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_scans" ON scans;
CREATE POLICY "anon_select_scans" ON scans FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_scans" ON scans;
CREATE POLICY "anon_insert_scans" ON scans FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_scans" ON scans;
CREATE POLICY "anon_update_scans" ON scans FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_scans" ON scans;
CREATE POLICY "anon_delete_scans" ON scans FOR DELETE
  TO anon, authenticated USING (true);
