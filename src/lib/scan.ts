import { supabase, Scan, Verdict, ScanReport } from './supabase';
import { scanSolanaToken, ScanResult } from './solanaScanner';

export async function analyzeContract(address: string, userId?: string): Promise<Scan> {
  const cleanAddress = address.trim();
  if (!cleanAddress) throw new Error('Empty address');

  const { data: existing } = await supabase
    .from('scans')
    .select('*')
    .eq('contract_address', cleanAddress)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) return existing as Scan;

  let liveResult: ScanResult;
  try {
    liveResult = await scanSolanaToken(cleanAddress);
  } catch {
    liveResult = {
      mintAddress: cleanAddress,
      verdict: 'MEDIUM RISK — CAUTION',
      totalRiskScore: 50,
      riskScore: 50,
      breakdown: [],
      timestamp: new Date().toISOString(),
      checks: [],
      risks: ['Could not verify live RugCheck metrics.'],
      summary: ['Live scanning failed. Exercise extreme caution.'],
      logoUrl: '/logo.png',
      details: {
        // Conservative: treat authorities as active/unknown-dangerous rather than assuming safe.
        mintAuthorityActive: true,
        freezeAuthorityActive: true,
        singleWalletMaxPct: 0,
        topHoldersPct: 0,
        lpLockedPct: 0,
        volume24h: 0,
        liquidityUsd: 0,
        marketCap: 0,
        feeToVolumeRatio: 0,
        isFakeVolume: false,
        isBundledSupply: false,
        deployerRugCount: 0,
        isSniperBotActive: false,
        bondingCurveProgress: 0,
      },
    };
  }

  let dbVerdict: Verdict = 'clean';
  if (liveResult.verdict === 'HIGH RISK RUG') dbVerdict = 'high_risk';
  else if (liveResult.verdict === 'MEDIUM RISK — CAUTION') dbVerdict = 'medium_risk';

  const report: ScanReport = {
    liquidityLocked: liveResult.details.lpLockedPct >= 50,
    mintRevoked: !liveResult.details.mintAuthorityActive,
    freezeRevoked: !liveResult.details.freezeAuthorityActive,
    topHolderPct: Math.round(liveResult.details.topHoldersPct),
    devPct: Math.round(liveResult.details.topHoldersPct > 15 ? liveResult.details.topHoldersPct / 3 : 5),
    liquidityPct: Math.round(liveResult.details.lpLockedPct),
    summary: liveResult.summary,
  };

  const { data, error } = await supabase
    .from('scans')
    .insert({
      contract_address: cleanAddress,
      verdict: dbVerdict,
      risk_score: liveResult.riskScore,
      report,
      user_id: userId ?? null,
    })
    .select('*')
    .single();

  if (error) {
    return {
      id: 'local-' + Date.now(),
      contract_address: cleanAddress,
      verdict: dbVerdict,
      risk_score: liveResult.riskScore,
      report,
      created_at: new Date().toISOString(),
    };
  }
  return data as Scan;
}

export async function fetchScan(address: string): Promise<Scan | null> {
  const { data } = await supabase
    .from('scans')
    .select('*')
    .eq('contract_address', address.trim())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as Scan | null;
}

export async function fetchRecentScans(limit = 6): Promise<Scan[]> {
  const { data } = await supabase
    .from('scans')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data as Scan[]) ?? [];
}

export async function fetchUserScans(userId: string, limit = 6): Promise<Scan[]> {
  const { data } = await supabase
    .from('scans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data as Scan[]) ?? [];
}

export async function fetchStats(): Promise<{ locked: number; clean: number; rugs: number }> {
  const { count } = await supabase.from('scans').select('*', { count: 'exact', head: true });
  const total = count ?? 0;
  const { count: rugs } = await supabase
    .from('scans')
    .select('*', { count: 'exact', head: true })
    .in('verdict', ['high_risk', 'medium_risk']);
  const { count: clean } = await supabase
    .from('scans')
    .select('*', { count: 'exact', head: true })
    .eq('verdict', 'clean');
  return { locked: total, clean: clean ?? 0, rugs: rugs ?? 0 };
}