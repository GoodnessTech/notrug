import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase env vars');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Verdict = 'clean' | 'medium_risk' | 'high_risk';

export interface ScanReport {
  liquidityLocked: boolean;
  mintRevoked: boolean;
  freezeRevoked: boolean;
  topHolderPct: number;
  devPct: number;
  liquidityPct: number;
  summary: string[];
}

export interface Scan {
  id: string;
  contract_address: string;
  verdict: Verdict;
  risk_score: number;
  report: ScanReport;
  created_at: string;
}
