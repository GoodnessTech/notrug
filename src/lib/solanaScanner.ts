/**
 * 10-Point Memecoin Safety Framework Scanner
 * Telemetry aggregated from RugCheck API & DexScreener API
 */

export type VerdictType = 'HIGH RISK RUG' | 'MEDIUM RISK — CAUTION' | 'VERIFIED CLEAN';

export type RugCheckRiskLevel = 'info' | 'warn' | 'danger' | 'critical' | (string & {});

export interface DexScreenerTokenInfo {
  address?: string;
  name?: string;
  symbol?: string;
}

export interface DexScreenerLiquidity {
  usd?: number;
  base?: number;
  quote?: number;
}

export interface DexScreenerVolume {
  h24?: number;
  h6?: number;
  h1?: number;
  m5?: number;
}

export interface DexScreenerTxns24h {
  buys?: number;
  sells?: number;
}

export interface DexScreenerTxns {
  h24?: DexScreenerTxns24h;
  h1?: DexScreenerTxns24h;
}

export interface DexScreenerPairInfo {
  imageUrl?: string;
  header?: string;
  websites?: Array<{ label?: string; url?: string }>;
  socials?: Array<{ type?: string; url?: string }>;
}

export interface DexScreenerPair {
  chainId?: string;
  dexId?: string;
  pairAddress?: string;
  baseToken?: DexScreenerTokenInfo;
  quoteToken?: DexScreenerTokenInfo;
  priceUsd?: string;
  volume?: DexScreenerVolume;
  txns?: DexScreenerTxns;
  liquidity?: DexScreenerLiquidity;
  fdv?: number;
  marketCap?: number;
  pairCreatedAt?: number;
  info?: DexScreenerPairInfo;
}

export interface DexScreenerResponse {
  schemaVersion?: string;
  pairs?: DexScreenerPair[] | null;
}

export interface RugCheckRisk {
  name?: string;
  description?: string;
  level?: RugCheckRiskLevel;
  value?: string;
  score?: number;
}

export interface RugCheckHolder {
  address?: string;
  pct?: number;
  amount?: number;
  uiAmount?: number;
  insider?: boolean;
}

export interface RugCheckLp {
  lpLockedPct?: number;
  lpLocked?: number;
  lpUnlocked?: number;
}

export interface RugCheckMarket {
  pubkey?: string;
  marketType?: string;
  lp?: RugCheckLp;
}

export interface RugCheckTokenInfo {
  mintAuthority?: string | null;
  freezeAuthority?: string | null;
  supply?: number;
  decimals?: number;
  isInitialized?: boolean;
}

export interface RugCheckMeta {
  name?: string;
  symbol?: string;
  uri?: string;
  description?: string;
  image?: string;
}

export interface RugCheckReport {
  mint?: string;
  mintAuthority?: string | null;
  freezeAuthority?: string | null;
  token?: RugCheckTokenInfo;
  tokenMeta?: RugCheckMeta;
  fileMeta?: RugCheckMeta;
  markets?: RugCheckMarket[];
  lpLockedPct?: number;
  totalLpLockedPct?: number;
  topHolders?: RugCheckHolder[];
  holders?: RugCheckHolder[];
  risks?: RugCheckRisk[];
  creator?: string;
  score?: number;
}

// Type alias for backward compatibility with UI components importing RugCheckSummaryResponse
export type RugCheckSummaryResponse = RugCheckReport;

export interface CheckResult {
  id: number;
  flag: string;
  points: number;
  triggered: boolean;
  evidence: unknown;
  name?: string;
  description?: string;
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'PASS';
  score?: number;
}

export interface FrameworkCheck {
  id: number;
  name: string;
  triggered: boolean;
  score: number;
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'PASS';
}

export interface ScanResultDetails {
  mintAuthorityActive: boolean;
  freezeAuthorityActive: boolean;
  singleWalletMaxPct: number;
  topHoldersPct: number;
  lpLockedPct: number;
  volume24h: number;
  liquidityUsd: number;
  marketCap: number;
  feeToVolumeRatio: number;
  isFakeVolume: boolean;
  isBundledSupply: boolean;
  deployerRugCount: number;
  isSniperBotActive: boolean;
  bondingCurveProgress: number;
  tokenName?: string;
  tokenSymbol?: string;
}

export interface ScanResult {
  mintAddress: string;
  verdict: VerdictType;
  totalRiskScore: number;
  riskScore: number; // Alias for backward compatibility
  breakdown: CheckResult[];
  timestamp: string;
  checks: FrameworkCheck[];
  risks: string[];
  summary: string[];
  details: ScanResultDetails;
  /** Always a usable string URL — resolved via a waterfall, falls back to the static app logo. Never null/undefined. */
  logoUrl: string;
  rawReport?: {
    rugCheck?: RugCheckReport;
    dexScreener?: DexScreenerPair;
  };
}

// Module-scoped excluded holder addresses
export const EXCLUDED_HOLDER_ADDRESSES: ReadonlySet<string> = new Set([
  '11111111111111111111111111111111',
  '1111111111111111111111111111111111111111111',
  'Incinerator11111111111111111111111111111111',
  // Raydium & DEX Vaults / Authority Addresses
  '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1',
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
  '5quB1xyBawAptw2t8yVuf5AaVUUK5GL14vhXM7JR5D4C',
  // Pump.fun Fee / Bonding Curve Program Addresses
  '39azUYFWPz3VSEKqWyUtwHubL153wWBj6XT2yZ754ccb',
  'CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM',
]);

const BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function isValidSolanaAddress(addr: string | null | undefined): boolean {
  if (addr === null || addr === undefined) return false;
  const trimmed = addr.trim();
  if (
    trimmed === '' ||
    trimmed === '11111111111111111111111111111111' ||
    trimmed === 'Incinerator11111111111111111111111111111111'
  ) {
    return false;
  }
  return BASE58_REGEX.test(trimmed);
}

function isExcludedAddress(address: string | undefined | null, marketPubkeys: Set<string>): boolean {
  if (address === null || address === undefined) return true;
  const trimmed = address.trim();
  if (trimmed === '') return true;
  if (EXCLUDED_HOLDER_ADDRESSES.has(trimmed)) return true;
  if (marketPubkeys.has(trimmed)) return true;
  return false;
}

export function getMarketPubkeys(rugcheckData: RugCheckReport | null): Set<string> {
  const pubkeys = new Set<string>();
  if (rugcheckData !== null && Array.isArray(rugcheckData.markets)) {
    for (const m of rugcheckData.markets) {
      if (m.pubkey !== null && m.pubkey !== undefined && typeof m.pubkey === 'string' && m.pubkey.trim() !== '') {
        pubkeys.add(m.pubkey.trim());
      }
    }
  }
  return pubkeys;
}

/**
 * Fetch wrapper that returns null on network errors, non-2xx status, timeout, unparseable JSON, or empty {} body.
 */
async function fetchApiData<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(id);
    if (!res.ok) {
      return null;
    }
    const json = await res.json();
    if (!json || typeof json !== 'object' || Array.isArray(json)) {
      return null;
    }
    if (Object.keys(json).length === 0) {
      return null;
    }
    return json as T;
  } catch {
    return null;
  }
}

/**
 * Check 1: Mint Authority Active
 */
export function check1_MintAuthorityActive(rugcheckData: RugCheckReport | null): CheckResult | null {
  if (rugcheckData === null) return null;
  const mintAuth = rugcheckData.mintAuthority !== undefined ? rugcheckData.mintAuthority : rugcheckData.token?.mintAuthority;
  if (mintAuth !== null && mintAuth !== undefined && isValidSolanaAddress(mintAuth)) {
    return {
      id: 1,
      flag: 'MINT_AUTHORITY_ACTIVE',
      points: 25,
      triggered: true,
      evidence: { mintAuthority: mintAuth },
      name: 'Mint Authority Active',
      description: 'Mint authority is ACTIVE — Creator can inflate token supply at will.',
      severity: 'HIGH',
      score: 25,
    };
  }
  return null;
}

/**
 * Check 2: Freeze Authority Active
 */
export function check2_FreezeAuthorityActive(rugcheckData: RugCheckReport | null): CheckResult | null {
  if (rugcheckData === null) return null;
  const freezeAuth = rugcheckData.freezeAuthority !== undefined ? rugcheckData.freezeAuthority : rugcheckData.token?.freezeAuthority;
  if (freezeAuth !== null && freezeAuth !== undefined && isValidSolanaAddress(freezeAuth)) {
    return {
      id: 2,
      flag: 'FREEZE_AUTHORITY_ACTIVE',
      points: 20,
      triggered: true,
      evidence: { freezeAuthority: freezeAuth },
      name: 'Freeze Authority Active',
      description: 'Freeze authority is ACTIVE — Creator can freeze holder transfers.',
      severity: 'HIGH',
      score: 20,
    };
  }
  return null;
}

/**
 * Helper to resolve LP Locked Pct from RugCheck report
 */
export function resolveLpLockedPct(rugcheckData: RugCheckReport | null): { resolvedPct: number | undefined; isUnresolved: boolean } {
  if (rugcheckData === null) {
    return { resolvedPct: undefined, isUnresolved: true };
  }

  let pct: number | undefined = undefined;

  if (Array.isArray(rugcheckData.markets) && rugcheckData.markets.length > 0) {
    const marketLpPct = rugcheckData.markets[0]?.lp?.lpLockedPct;
    if (typeof marketLpPct === 'number') {
      pct = marketLpPct;
    }
  }

  if (pct === undefined) {
    if (typeof rugcheckData.lpLockedPct === 'number') {
      pct = rugcheckData.lpLockedPct;
    } else if (typeof rugcheckData.totalLpLockedPct === 'number') {
      pct = rugcheckData.totalLpLockedPct;
    }
  }

  if (pct === undefined) {
    return { resolvedPct: undefined, isUnresolved: true };
  }

  return { resolvedPct: pct, isUnresolved: false };
}

/**
 * Check 3: Unlocked/Unburned Liquidity
 */
export function check3_UnlockedLiquidity(
  rugcheckData: RugCheckReport | null,
  isPreMigrationBondingCurve: boolean
): CheckResult | null {
  if (isPreMigrationBondingCurve) {
    // Suppress Check 3 false credit for bonding curve tokens
    return null;
  }

  if (rugcheckData === null) return null;

  const { resolvedPct, isUnresolved } = resolveLpLockedPct(rugcheckData);

  let matchingRisk: string | undefined = undefined;
  if (Array.isArray(rugcheckData.risks)) {
    for (const r of rugcheckData.risks) {
      const name = (r.name ?? '').toLowerCase();
      const desc = (r.description ?? '').toLowerCase();
      if (
        name.includes('lp_not_burned') ||
        name.includes('unlocked_lp') ||
        desc.includes('lp_not_burned') ||
        desc.includes('unlocked_lp') ||
        desc.includes('lp not burned') ||
        desc.includes('unlocked lp')
      ) {
        matchingRisk = r.name || r.description || 'unlocked_lp';
        break;
      }
    }
  }

  if (!isUnresolved && resolvedPct !== undefined) {
    if (resolvedPct < 80 || matchingRisk !== undefined) {
      return {
        id: 3,
        flag: 'UNLOCKED_LIQUIDITY',
        points: 35,
        triggered: true,
        evidence: {
          lpLockedPct: resolvedPct,
          matchingRisk: matchingRisk ?? null,
        },
        name: 'Unlocked/Unburned Liquidity',
        description: `CRITICAL RUG RISK: LP is unlocked or not burned (${resolvedPct.toFixed(1)}% locked, <80% required).`,
        severity: 'CRITICAL',
        score: 35,
      };
    }
  } else if (matchingRisk !== undefined) {
    return {
      id: 3,
      flag: 'UNLOCKED_LIQUIDITY',
      points: 35,
      triggered: true,
      evidence: {
        lpLockedPct: null,
        matchingRisk,
      },
      name: 'Unlocked/Unburned Liquidity',
      description: `CRITICAL RUG RISK: LP risk flag reported by telemetry (${matchingRisk}).`,
      severity: 'CRITICAL',
      score: 35,
    };
  }

  return null;
}

/**
 * Check 4: Pre-Migration Bonding Curve
 */
const GRADUATION_MARKET_CAP_USD = 69000;

export function check4_PreMigrationBondingCurve(
  mintAddress: string,
  dexData: DexScreenerResponse | null,
  marketCap: number | undefined
): CheckResult | null {
  const endsWithPump = mintAddress.endsWith('pump');

  // If DexScreener's fetch itself failed, we can't confirm pool status either way —
  // that ambiguity belongs to Check 9 (unindexed fallback), not to this check.
  if (dexData === null) return null;

  let hasActiveDexPool = false;
  if (Array.isArray(dexData.pairs) && dexData.pairs.length > 0) {
    hasActiveDexPool = dexData.pairs.some((p) => {
      if (p.dexId === null || p.dexId === undefined) return false;
      const dexIdLower = p.dexId.toLowerCase();
      return dexIdLower === 'raydium' || dexIdLower === 'orca' || dexIdLower === 'pumpswap';
    });
  }

  // A pump.fun mint suffix is permanent — it stays on the mint address even after the
  // token graduates to Raydium/PumpSwap. So the suffix alone can never suppress or force
  // this flag; only market cap + live pool presence decide "still on the curve."
  // Unresolved market cap is treated as below threshold (risky), never as a silent pass.
  const belowGraduationThreshold = marketCap === undefined ? true : marketCap < GRADUATION_MARKET_CAP_USD;

  const triggered = belowGraduationThreshold && !hasActiveDexPool;

  if (triggered) {
    return {
      id: 4,
      flag: 'PRE_MIGRATION_BONDING_CURVE',
      points: 30,
      triggered: true,
      evidence: {
        mintAddress,
        endsWithPump,
        hasActiveDexPool,
        marketCap: marketCap ?? null,
        marketCapResolved: marketCap !== undefined,
        graduationThreshold: GRADUATION_MARKET_CAP_USD,
        pairsCount: dexData.pairs?.length ?? 0,
      },
      name: 'Pre-Migration Bonding Curve',
      description:
        marketCap !== undefined
          ? `Pre-migration bonding curve token detected (market cap $${marketCap.toLocaleString()} is below the $${GRADUATION_MARKET_CAP_USD.toLocaleString()} graduation threshold, no active Raydium/Orca/PumpSwap pool).`
          : `Pre-migration bonding curve token detected (market cap unresolved — treated as below graduation threshold; no active Raydium/Orca/PumpSwap pool).`,
      severity: 'HIGH',
      score: 30,
    };
  }
  return null;
}

/**
 * Check 5: High Single Holder Concentration
 */
export function check5_HighSingleHolderConcentration(rugcheckData: RugCheckReport | null): CheckResult | null {
  if (rugcheckData === null) return null;
  const holders = rugcheckData.topHolders ?? rugcheckData.holders;
  if (!Array.isArray(holders) || holders.length === 0) return null;

  const marketPubkeys = getMarketPubkeys(rugcheckData);

  const filteredHolders = holders.filter(
    (h) => typeof h.pct === 'number' && !isExcludedAddress(h.address, marketPubkeys)
  );

  const highHolder = filteredHolders.find((h) => typeof h.pct === 'number' && h.pct > 5);

  if (highHolder !== undefined && typeof highHolder.pct === 'number') {
    return {
      id: 5,
      flag: 'HIGH_SINGLE_HOLDER_CONCENTRATION',
      points: 15,
      triggered: true,
      evidence: {
        address: highHolder.address ?? 'unknown',
        pct: highHolder.pct,
      },
      name: 'High Single Holder Concentration',
      description: `Top single holder owns ${highHolder.pct.toFixed(1)}% of supply (>5% threshold). Dump risk.`,
      severity: 'MEDIUM',
      score: 15,
    };
  }
  return null;
}

/**
 * Check 6: Top 10 Cumulative Concentration
 */
export function check6_Top10CumulativeConcentration(rugcheckData: RugCheckReport | null): CheckResult | null {
  if (rugcheckData === null) return null;
  const holders = rugcheckData.topHolders ?? rugcheckData.holders;
  if (!Array.isArray(holders) || holders.length === 0) return null;

  const marketPubkeys = getMarketPubkeys(rugcheckData);

  const filteredHolders = holders.filter(
    (h) => typeof h.pct === 'number' && !isExcludedAddress(h.address, marketPubkeys)
  );

  const top10 = filteredHolders.slice(0, 10);
  const sumPct = top10.reduce((acc, h) => acc + (typeof h.pct === 'number' ? h.pct : 0), 0);

  if (sumPct > 30) {
    return {
      id: 6,
      flag: 'INSIDER_WHALE_CLUSTERING',
      points: 15,
      triggered: true,
      evidence: {
        top10Count: top10.length,
        cumulativePct: sumPct,
      },
      name: 'Top 10 Cumulative Concentration',
      description: `Top 10 holders control ${sumPct.toFixed(1)}% of supply (>30% danger threshold).`,
      severity: 'MEDIUM',
      score: 15,
    };
  }
  return null;
}

/**
 * Helper to select primary pair from DexScreener response (highest liquidity)
 */
export function getPrimaryPair(dexData: DexScreenerResponse | null): DexScreenerPair | null {
  if (dexData === null || !Array.isArray(dexData.pairs) || dexData.pairs.length === 0) {
    return null;
  }
  let bestPair: DexScreenerPair = dexData.pairs[0];
  let maxLiq = typeof bestPair.liquidity?.usd === 'number' ? bestPair.liquidity.usd : -1;

  for (let i = 1; i < dexData.pairs.length; i++) {
    const p = dexData.pairs[i];
    const liqUsd = typeof p.liquidity?.usd === 'number' ? p.liquidity.usd : -1;
    if (liqUsd > maxLiq) {
      maxLiq = liqUsd;
      bestPair = p;
    }
  }
  return bestPair;
}

/**
 * Helper to resolve market cap: prefer DexScreener's marketCap/fdv, fall back to
 * totalSupply * tokenPriceUsd (from RugCheck supply/decimals + DexScreener priceUsd)
 * when DexScreener doesn't report one directly. Returns undefined if neither is available —
 * callers must treat "undefined" as unresolved, not as "graduated."
 */
export function resolveMarketCap(
  primaryPair: DexScreenerPair | null,
  rugcheckData: RugCheckReport | null
): number | undefined {
  if (primaryPair === null) return undefined;

  if (typeof primaryPair.marketCap === 'number') return primaryPair.marketCap;
  if (typeof primaryPair.fdv === 'number') return primaryPair.fdv;

  const priceUsd =
    typeof primaryPair.priceUsd === 'string' ? parseFloat(primaryPair.priceUsd) : undefined;
  const rawSupply = rugcheckData?.token?.supply;
  const decimals = rugcheckData?.token?.decimals;

  if (
    priceUsd !== undefined &&
    !Number.isNaN(priceUsd) &&
    typeof rawSupply === 'number' &&
    typeof decimals === 'number'
  ) {
    const uiSupply = rawSupply / Math.pow(10, decimals);
    return uiSupply * priceUsd;
  }

  return undefined;
}

/**
 * Check 7: Fake/Bot Volume
 */

export const DEFAULT_LOGO_URL = '/logo.png';

/** Converts ipfs:// URIs (common in Metaplex on-chain metadata) into a fetchable gateway URL. */
function normalizeIpfsUrl(url: string): string {
  if (url.startsWith('ipfs://')) {
    return `https://ipfs.io/ipfs/${url.slice('ipfs://'.length)}`;
  }
  return url;
}

/**
 * Waterfall token logo resolver. ALWAYS resolves to a usable string URL — never
 * null/undefined — so `ScanResult.logoUrl` can be treated as guaranteed-safe by callers.
 * Order: DexScreener pair.info.imageUrl -> RugCheck fileMeta/tokenMeta.image ->
 * Metaplex on-chain metadata URI JSON `.image` -> static app fallback (/logo.png).
 */
export async function getTokenLogo(
  primaryPair: DexScreenerPair | null,
  rugcheckData: RugCheckReport | null
): Promise<string> {
  // 1. DexScreener
  const dexImage = primaryPair?.info?.imageUrl;
  if (typeof dexImage === 'string' && dexImage.trim() !== '') {
    return normalizeIpfsUrl(dexImage.trim());
  }

  // 2. RugCheck fileMeta / tokenMeta image
  const rugcheckImage = rugcheckData?.fileMeta?.image ?? rugcheckData?.tokenMeta?.image;
  if (typeof rugcheckImage === 'string' && rugcheckImage.trim() !== '') {
    return normalizeIpfsUrl(rugcheckImage.trim());
  }

  // 3. Metaplex on-chain metadata URI JSON `.image` (fileMeta/tokenMeta.uri points at
  // the off-chain metadata JSON referenced by the on-chain Metaplex account).
  const metadataUri = rugcheckData?.tokenMeta?.uri ?? rugcheckData?.fileMeta?.uri;
  if (typeof metadataUri === 'string' && metadataUri.trim() !== '') {
    try {
      const metadataJson = await fetchApiData<{ image?: string }>(normalizeIpfsUrl(metadataUri.trim()), 5000);
      const onChainImage = metadataJson?.image;
      if (typeof onChainImage === 'string' && onChainImage.trim() !== '') {
        return normalizeIpfsUrl(onChainImage.trim());
      }
    } catch {
      // fall through to static fallback — a broken/slow metadata URI must never throw
    }
  }

  // 4. Static app fallback — guarantees this function never resolves to null/undefined.
  return DEFAULT_LOGO_URL;
}
export function check7_FakeBotVolume(dexData: DexScreenerResponse | null): CheckResult | null {
  const primaryPair = getPrimaryPair(dexData);
  if (primaryPair === null) return null;

  const vol24h = primaryPair.volume?.h24;
  const buys = primaryPair.txns?.h24?.buys;
  const sells = primaryPair.txns?.h24?.sells;

  if (typeof vol24h !== 'number' || typeof buys !== 'number' || typeof sells !== 'number') {
    return null;
  }

  const totalTxns = buys + sells;
  const isLowTxns = totalTxns < 500;
  const isSymmetricalWash = buys === sells && buys > 0;

  if (vol24h > 100000 && (isLowTxns || isSymmetricalWash)) {
    return {
      id: 7,
      flag: 'FAKE_BOT_VOLUME',
      points: 20,
      triggered: true,
      evidence: {
        volume24h: vol24h,
        buys,
        sells,
        totalTxns,
        isLowTxns,
        isSymmetricalWash,
      },
      name: 'Fake/Bot Volume',
      description: `FAKE BOT VOLUME: 24h Vol ($${(vol24h / 1000).toFixed(0)}k) with ${totalTxns} txns indicates automated wash trading.`,
      severity: 'HIGH',
      score: 20,
    };
  }
  return null;
}

/**
 * Check 8: RugCheck Danger Risk Array (+20 per entry)
 */
export function check8_RugCheckDangerRisks(rugcheckData: RugCheckReport | null): CheckResult[] {
  if (rugcheckData === null || !Array.isArray(rugcheckData.risks) || rugcheckData.risks.length === 0) {
    return [];
  }

  const results: CheckResult[] = [];
  for (const risk of rugcheckData.risks) {
    if (risk.level === null || risk.level === undefined) continue;
    const levelLower = String(risk.level).toLowerCase();
    if (levelLower === 'danger' || levelLower === 'critical') {
      const flagName =
        typeof risk.name === 'string' && risk.name.trim() !== ''
          ? risk.name.trim()
          : typeof risk.description === 'string' && risk.description.trim() !== ''
          ? risk.description.trim()
          : 'UNSPECIFIED_DANGER_FLAG';

      results.push({
        id: 8,
        flag: flagName,
        points: 20,
        triggered: true,
        evidence: {
          name: risk.name ?? null,
          description: risk.description ?? null,
          level: risk.level,
        },
        name: `RugCheck Risk: ${flagName}`,
        description: risk.description || `RugCheck flagged ${levelLower.toUpperCase()} risk: ${flagName}`,
        severity: 'CRITICAL',
        score: 20,
      });
    }
  }

  return results;
}

/**
 * Check 9: Unindexed / API Failure Fallback
 */
export function check9_UnindexedFallback(
  rugCheckFetchFailed: boolean,
  dexScreenerFetchFailed: boolean,
  lpDataUnresolved: boolean
): CheckResult | null {
  if (rugCheckFetchFailed || dexScreenerFetchFailed || lpDataUnresolved) {
    return {
      id: 9,
      flag: 'UNINDEXED_HIGH_RISK_TOKEN',
      points: 40,
      triggered: true,
      evidence: {
        rugCheckFetchFailed,
        dexScreenerFetchFailed,
        lpDataUnresolved,
      },
      name: 'Unindexed / API Failure Fallback',
      description: 'API telemetry missing or unindexed token — treated as high risk by default.',
      severity: 'CRITICAL',
      score: 40,
    };
  }
  return null;
}

/**
 * Check 10: Bundled Launch / Dev Sniping
 */
export function check10_BundledLaunchSniped(rugcheckData: RugCheckReport | null): CheckResult | null {
  if (rugcheckData === null || !Array.isArray(rugcheckData.risks) || rugcheckData.risks.length === 0) {
    return null;
  }

  const keywords = ['bundled', 'insider', 'single_holder', 'sniped'];

  for (const risk of rugcheckData.risks) {
    const nameLower = (risk.name ?? '').toLowerCase();
    const descLower = (risk.description ?? '').toLowerCase();

    for (const kw of keywords) {
      if (nameLower.includes(kw) || descLower.includes(kw)) {
        return {
          id: 10,
          flag: 'BUNDLED_LAUNCH_SNIPED',
          points: 25,
          triggered: true,
          evidence: {
            matchingKeyword: kw,
            riskName: risk.name ?? null,
            riskDescription: risk.description ?? null,
          },
          name: 'Bundled Launch / Dev Sniping',
          description: `INSIDER BUNDLE / BOT SNIPING: Risk telemetry detected (${risk.name || risk.description || kw}).`,
          severity: 'HIGH',
          score: 25,
        };
      }
    }
  }

  return null;
}

/**
 * Primary Risk Scanner function for Solana tokens.
 */
export async function scanToken(mintAddress: string): Promise<ScanResult> {
  const cleanMint = mintAddress.trim();
  if (!cleanMint) {
    throw new Error('Solana mint address cannot be empty.');
  }

  const rugCheckUrl = `https://api.rugcheck.xyz/v1/tokens/${encodeURIComponent(cleanMint)}/report`;
  const dexUrl = `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(cleanMint)}`;

  const [rugResult, dexResult] = await Promise.allSettled([
    fetchApiData<RugCheckReport>(rugCheckUrl),
    fetchApiData<DexScreenerResponse>(dexUrl),
  ]);

  const rugcheckData = rugResult.status === 'fulfilled' ? rugResult.value : null;
  const dexData = dexResult.status === 'fulfilled' ? dexResult.value : null;

  const rugCheckFetchFailed = rugcheckData === null;
  const dexScreenerFetchFailed = dexData === null;

  // Resolve primaryPair/marketCap up front — Check 4 needs marketCap to decide
  // whether the token has graduated past the bonding curve.
  const primaryPair = getPrimaryPair(dexData);
  const resolvedMarketCap = resolveMarketCap(primaryPair, rugcheckData);

  // Evaluate Check 4 first to establish if token is pre-migration bonding curve
  const c4 = check4_PreMigrationBondingCurve(cleanMint, dexData, resolvedMarketCap);
  const isPreMigrationBondingCurve = c4 !== null && c4.triggered;

  // Determine LP data resolution status
  const lpStatus = resolveLpLockedPct(rugcheckData);
  const lpDataUnresolved = !isPreMigrationBondingCurve && lpStatus.isUnresolved;

  // Run Check 9 (API failure or unresolved LP fallback)
  const c9 = check9_UnindexedFallback(rugCheckFetchFailed, dexScreenerFetchFailed, lpDataUnresolved);

  // Run remaining checks
  const c1 = check1_MintAuthorityActive(rugcheckData);
  const c2 = check2_FreezeAuthorityActive(rugcheckData);
  const c3 = check3_UnlockedLiquidity(rugcheckData, isPreMigrationBondingCurve);
  const c5 = check5_HighSingleHolderConcentration(rugcheckData);
  const c6 = check6_Top10CumulativeConcentration(rugcheckData);
  const c7 = check7_FakeBotVolume(dexData);
  const c8List = check8_RugCheckDangerRisks(rugcheckData);
  const c10 = check10_BundledLaunchSniped(rugcheckData);

  // Aggregate all triggered checks into breakdown
  const breakdown: CheckResult[] = [];
  if (c9 !== null) breakdown.push(c9);
  if (c1 !== null) breakdown.push(c1);
  if (c2 !== null) breakdown.push(c2);
  if (c3 !== null) breakdown.push(c3);
  if (c4 !== null) breakdown.push(c4);
  if (c5 !== null) breakdown.push(c5);
  if (c6 !== null) breakdown.push(c6);
  if (c7 !== null) breakdown.push(c7);
  for (const c8 of c8List) {
    breakdown.push(c8);
  }
  if (c10 !== null) breakdown.push(c10);

  // Sum points and clamp 0 to 100
  const rawScoreSum = breakdown.reduce((sum, item) => sum + item.points, 0);
  const totalRiskScore = Math.max(0, Math.min(100, rawScoreSum));

  // Determine Verdict
  let verdict: VerdictType;
  if (totalRiskScore >= 40) {
    verdict = 'HIGH RISK RUG';
  } else if (totalRiskScore >= 20) {
    verdict = 'MEDIUM RISK — CAUTION';
  } else {
    verdict = 'VERIFIED CLEAN';
  }

  // Exact required debug line immediately before return
  console.log("notrug Debug Scan:", { mintAddress, totalRiskScore, breakdown });

  // Prepare UI compatibility fields (primaryPair already resolved above, before Check 4)
  const mintAuthorityActive = c1 !== null && c1.triggered;
  const freezeAuthorityActive = c2 !== null && c2.triggered;

  const holders = rugcheckData?.topHolders ?? rugcheckData?.holders ?? [];
  const marketPubkeys = getMarketPubkeys(rugcheckData);
  const filteredHolders = holders.filter(
    (h) => typeof h.pct === 'number' && !isExcludedAddress(h.address, marketPubkeys)
  );

  let singleWalletMaxPct = 0;
  if (filteredHolders.length > 0 && typeof filteredHolders[0].pct === 'number') {
    singleWalletMaxPct = filteredHolders[0].pct;
  }

  const top10Holders = filteredHolders.slice(0, 10);
  const topHoldersPct = top10Holders.reduce((acc, h) => acc + (typeof h.pct === 'number' ? h.pct : 0), 0);

  const resolvedLpPct = lpStatus.resolvedPct ?? 0;
  const volume24h = primaryPair?.volume?.h24 ?? 0;
  const liquidityUsd = primaryPair?.liquidity?.usd ?? 0;
  // Guaranteed-number version of the same resolved market cap, for display/summary fields.
  const marketCap = resolvedMarketCap ?? 0;
  const feeToVolumeRatio = volume24h > 0 ? (volume24h * 0.0025) / volume24h : 0.0025;
  const isFakeVolume = c7 !== null && c7.triggered;
  const isBundledSupply = c10 !== null && c10.triggered;

  let deployerRugCount = 0;
  if (Array.isArray(rugcheckData?.risks)) {
    for (const r of rugcheckData.risks) {
      const text = `${r.name || ''} ${r.description || ''}`.toLowerCase();
      if (text.includes('rugged') || text.includes('creator history') || text.includes('scam')) {
        deployerRugCount = Math.max(deployerRugCount, 1);
      }
      const match = text.match(/(\d+)\s*past rug/i);
      if (match && match[1]) {
        deployerRugCount = Math.max(deployerRugCount, parseInt(match[1], 10));
      }
    }
  }

  let isSniperBotActive = false;
  if (Array.isArray(rugcheckData?.risks)) {
    isSniperBotActive = rugcheckData.risks.some((r) => {
      const t = `${r.name || ''} ${r.description || ''}`.toLowerCase();
      return t.includes('sniper') || t.includes('block 0') || t.includes('bot');
    });
  }

  let bondingCurveProgress = 100;
  if (cleanMint.endsWith('pump')) {
    if (liquidityUsd > 10000 || primaryPair) {
      bondingCurveProgress = 100;
    } else {
      bondingCurveProgress = Math.min(99, Math.round((marketCap / 69000) * 100));
    }
  }

  const tokenName = rugcheckData?.tokenMeta?.name || rugcheckData?.fileMeta?.name || primaryPair?.baseToken?.name || 'Unknown Token';
  const tokenSymbol = rugcheckData?.tokenMeta?.symbol || rugcheckData?.fileMeta?.symbol || primaryPair?.baseToken?.symbol || '';
  const displayName = tokenSymbol ? `${tokenName} (${tokenSymbol})` : tokenName;

  // Resolve token logo via waterfall — guaranteed to return a usable string, never null/undefined.
  const logoUrl = await getTokenLogo(primaryPair, rugcheckData);

  const checks: FrameworkCheck[] = [
    {
      id: 1,
      name: 'Mint Authority Status',
      triggered: mintAuthorityActive,
      score: 25,
      description: mintAuthorityActive
        ? 'DANGER: Mint authority is ACTIVE — Creator can inflate token supply at will.'
        : 'Mint authority is REVOKED (Safe).',
      severity: 'HIGH',
    },
    {
      id: 2,
      name: 'Freeze Authority Status',
      triggered: freezeAuthorityActive,
      score: 20,
      description: freezeAuthorityActive
        ? 'HONEYPOT RISK: Freeze authority is ENABLED — Creator can freeze holder transfers.'
        : 'Freeze authority is REVOKED (Safe).',
      severity: 'HIGH',
    },
    {
      id: 3,
      name: 'Liquidity Lock/Burn',
      triggered: c3 !== null && c3.triggered,
      score: 35,
      description: isPreMigrationBondingCurve
        ? 'BONDING CURVE TOKEN: No LP created yet on DEX pools.'
        : resolvedLpPct < 80
        ? `CRITICAL RUG RISK: LP is unlocked or not burned (${resolvedLpPct.toFixed(1)}% locked, <80% required).`
        : `LP lock is ${resolvedLpPct.toFixed(1)}% (Healthy >=80%).`,
      severity: resolvedLpPct < 50 ? 'CRITICAL' : 'HIGH',
    },
    {
      id: 4,
      name: 'Bonding Curve Migration',
      triggered: isPreMigrationBondingCurve,
      score: 30,
      description: isPreMigrationBondingCurve
        ? `PRE-MIGRATION BONDING CURVE: Market cap $${marketCap.toLocaleString()} is below the $69,000 graduation threshold with no active Raydium/Orca/PumpSwap pool.`
        : `Token has graduated (market cap $${marketCap.toLocaleString()}) or has an active DEX pool.`,
      severity: 'HIGH',
    },
    {
      id: 5,
      name: 'Single Wallet Concentration',
      triggered: c5 !== null && c5.triggered,
      score: 15,
      description:
        singleWalletMaxPct > 5
          ? `Top single wallet holds ${singleWalletMaxPct.toFixed(1)}% (>5% threshold). Dump risk.`
          : `Top wallet holds ${singleWalletMaxPct.toFixed(1)}% (Healthy distribution <=5%).`,
      severity: 'MEDIUM',
    },
    {
      id: 6,
      name: 'Top 10 Holder Squeeze',
      triggered: c6 !== null && c6.triggered,
      score: 15,
      description:
        topHoldersPct > 30
          ? `Top 10 holders control ${topHoldersPct.toFixed(1)}% of supply (>30% danger threshold).`
          : `Top 10 holders control ${topHoldersPct.toFixed(1)}% of supply (Safe <=30%).`,
      severity: 'MEDIUM',
    },
    {
      id: 7,
      name: 'Fake Volume & Wash Trading',
      triggered: isFakeVolume,
      score: 20,
      description: isFakeVolume
        ? `FAKE BOT VOLUME: 24h Vol ($${(volume24h / 1000).toFixed(0)}k) indicates automated wash trading.`
        : 'Organic trading volume detected.',
      severity: 'HIGH',
    },
    {
      id: 8,
      name: 'RugCheck Telemetry Danger Risks',
      triggered: c8List.length > 0,
      score: c8List.length * 20,
      description:
        c8List.length > 0
          ? `DANGER RISKS: ${c8List.length} critical/danger risk flags flagged by RugCheck.`
          : 'No critical telemetry danger flags.',
      severity: 'CRITICAL',
    },
    {
      id: 9,
      name: 'Telemetry Data Availability',
      triggered: c9 !== null && c9.triggered,
      score: 40,
      description:
        c9 !== null && c9.triggered
          ? 'UNINDEXED TOKEN / API TELEMETRY MISSING: High risk fallback score applied.'
          : 'API telemetry fully indexed.',
      severity: 'CRITICAL',
    },
    {
      id: 10,
      name: 'Multi-Wallet Supply Bundling / Sniping',
      triggered: isBundledSupply,
      score: 25,
      description: isBundledSupply
        ? 'INSIDER BUNDLE / SNIPER: Linked wallets or bot sniper signatures detected.'
        : 'No wallet bundling/sniping signatures found.',
      severity: 'HIGH',
    },
  ];

  const summaryBullets: string[] = [];
  if (verdict === 'HIGH RISK RUG') {
    summaryBullets.push(`RUG DANGER (${totalRiskScore}/100): ${displayName} triggers ${breakdown.length} security flags.`);
  } else if (verdict === 'MEDIUM RISK — CAUTION') {
    summaryBullets.push(`CAUTION ADVISED (${totalRiskScore}/100): ${displayName} exhibits elevated risk parameters (${breakdown.length} flags triggered).`);
  } else {
    summaryBullets.push(`CLEAN VERDICT (${totalRiskScore}/100): ${displayName} passed all liquidity, authority, and distribution audits.`);
  }

  summaryBullets.push(
    `Liquidity & Supply: LP is ${isPreMigrationBondingCurve ? 'N/A (Bonding Curve)' : `${resolvedLpPct.toFixed(1)}% locked`}. Mint authority is ${mintAuthorityActive ? 'ACTIVE (Inflation Danger)' : 'REVOKED'}. Top 10 holders control ${topHoldersPct.toFixed(1)}% of total supply.`
  );

  if (isFakeVolume) {
    summaryBullets.push(`TRAP DETECTED: 24h Volume ($${(volume24h / 1000).toFixed(0)}k) indicates fake bot wash trading.`);
  } else if (isBundledSupply) {
    summaryBullets.push(`TRAP DETECTED: Multi-wallet insider cluster or bot sniper signatures detected.`);
  } else if (deployerRugCount > 0) {
    summaryBullets.push(`TRAP DETECTED: Creator wallet is linked to ${deployerRugCount} previous token rug pull(s).`);
  } else {
    summaryBullets.push(`TELEMETRY: 24h Volume is $${(volume24h / 1000).toFixed(1)}k with $${(liquidityUsd / 1000).toFixed(1)}k LP depth.`);
  }

  const riskDescriptions = breakdown.map(
    (b) => b.description || `Flag ${b.flag} triggered (${b.points} pts)`
  );

  return {
    mintAddress: cleanMint,
    verdict,
    totalRiskScore,
    riskScore: totalRiskScore,
    breakdown,
    timestamp: new Date().toISOString(),
    checks,
    risks: riskDescriptions,
    summary: summaryBullets,
    logoUrl,
    details: {
      mintAuthorityActive,
      freezeAuthorityActive,
      singleWalletMaxPct,
      topHoldersPct,
      lpLockedPct: resolvedLpPct,
      volume24h,
      liquidityUsd,
      marketCap,
      feeToVolumeRatio,
      isFakeVolume,
      isBundledSupply,
      deployerRugCount,
      isSniperBotActive,
      bondingCurveProgress,
      tokenName,
      tokenSymbol,
    },
    rawReport: {
      rugCheck: rugcheckData ?? undefined,
      dexScreener: primaryPair ?? undefined,
    },
  };
}

// Export alias for scanSolanaToken to preserve existing signature imports across project files
export const scanSolanaToken = scanToken;