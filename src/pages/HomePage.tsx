import { useEffect, useState } from 'react';
import { Search, ShieldCheck, Lock, AlertTriangle, ArrowRight, Activity, Globe, User as UserIcon, Loader2, AlertCircle } from 'lucide-react';
import { useRouter } from '@/lib/router';
import { useAuth } from '@/lib/auth';
import { analyzeContract, fetchStats, fetchRecentScans, fetchUserScans } from '@/lib/scan';
import { scanSolanaToken } from '@/lib/solanaScanner';
import type { Scan } from '@/lib/supabase';
import TelegramShowcase from '@/components/TelegramShowcase';

function MetricBar({ label, value, tone }: { label: string; value: string; tone: 'green' | 'red' | 'neutral' }) {
  const color = tone === 'green' ? 'text-[#14F195]' : tone === 'red' ? 'text-[#FF1A1A]' : 'text-gray-900 dark:text-gray-100';
  const dot = tone === 'green' ? 'bg-[#14F195]' : tone === 'red' ? 'bg-[#FF1A1A]' : 'bg-gray-400';
  return (
    <div className="flex-1 flex items-center gap-3">
      <span className={`w-2 h-2 rounded-full ${dot} ${tone !== 'neutral' ? 'animate-pulse' : ''}`} />
      <div className="flex flex-col">
        <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-500 dark:text-gray-400">{label}</span>
        <span className={`text-2xl font-bold tabular-nums ${color}`}>{value}</span>
      </div>
    </div>
  );
}

type Tab = 'global' | 'mine';

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const SANITIZE_RE = /[\s,:"']/g;

function sanitize(input: string): string {
  return input.replace(SANITIZE_RE, '').trim();
}

export default function HomePage() {
  const { navigate } = useRouter();
  const { user, openAuth } = useAuth();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ locked: 0, clean: 0, rugs: 0 });
  const [recent, setRecent] = useState<Scan[]>([]);
  const [myScans, setMyScans] = useState<Scan[]>([]);
  const [tab, setTab] = useState<Tab>('global');
  const [feedLoading, setFeedLoading] = useState(false);

  useEffect(() => {
    fetchStats().then(setStats).catch(() => {});
    fetchRecentScans(5).then(setRecent).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setFeedLoading(true);
      fetchUserScans(user.id, 6)
        .then(setMyScans)
        .catch(() => {})
        .finally(() => setFeedLoading(false));
    } else {
      setMyScans([]);
    }
  }, [user]);

  const onScan = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitize(address);
    if (!clean) {
      setError('Please enter a Solana Contract Address.');
      return;
    }
    if (!BASE58_RE.test(clean)) {
      setError(
        "Invalid Solana Address. Please paste a valid token contract address (e.g. Pump.fun CA ending in 'pump' or WSOL: So11111111111111111111111111111111111111112)",
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await scanSolanaToken(clean);
      await analyzeContract(clean, user?.id).catch(() => {});
      navigate('report', { address: clean });
    } catch (err: any) {
      setError(err?.message || 'Could not analyze that address. Try again.');
      setLoading(false);
    }
  };

  const handleTabChange = (next: Tab) => {
    if (next === 'mine' && !user) {
      openAuth();
      return;
    }
    setTab(next);
  };

  const list = tab === 'global' ? recent : myScans;

  return (
    <div className="max-w-7xl mx-auto px-6 pt-20 pb-16">
      {/* Hero */}
      <div className="flex flex-col items-center text-center">
        <p className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74] mb-6">
          Solana Degen Safety Net
        </p>
        <h1 className="text-5xl md:text-7xl font-serif font-bold leading-[1.05] text-[#111827] dark:text-[#EEEEEF] max-w-4xl">
          Your AI Shield Against{' '}
          <span style={{ WebkitTextStroke: '2px #9945FF', color: 'transparent' }}>Rugs</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-[#4B5563] dark:text-[#A0A0AB] leading-relaxed">
          Paste any Solana token contract and notrug runs an instant on-chain audit —
          liquidity locks, holder concentration, and developer wallet history in seconds.
        </p>
      </div>

      {/* Scan card */}
      <form
        onSubmit={onScan}
        className="mt-12 max-w-3xl mx-auto bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl p-2 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row items-stretch gap-2">
          <div className="flex-1 flex items-center gap-3 px-4">
            <Search className="w-5 h-5 text-gray-400 shrink-0" />
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Paste Solana token mint address…"
              className="w-full bg-transparent py-4 text-base text-[#111827] dark:text-[#EEEEEF] placeholder:text-gray-400 focus:outline-none font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-mono uppercase tracking-[0.15em] text-[11px] text-white bg-[#9945FF] hover:bg-[#7c3aed] hover:scale-95 active:scale-90 transition-all disabled:opacity-60"
          >
            {loading ? 'Scanning…' : 'Scan Token'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>
      {error && (
        <div className="mt-3 flex items-start justify-center gap-2 max-w-2xl mx-auto">
          <AlertCircle className="w-4 h-4 text-[#FF1A1A] shrink-0 mt-0.5" />
          <p className="text-sm text-[#FF1A1A] font-mono text-left leading-relaxed">{error}</p>
        </div>
      )}
      <p className="mt-3 text-center text-xs text-gray-400 dark:text-[#6C6C74] font-mono">
        Note: Place the SPL Token Mint Address (CA) here. Personal wallet addresses will not display token security analytics.
      </p>

      {/* Metric bar */}
      <div className="mt-14 max-w-3xl mx-auto bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-xl px-6 py-5 flex flex-col sm:flex-row items-center gap-6 sm:gap-4">
        <MetricBar label="Locked Liquidity" value={stats.locked.toLocaleString()} tone="neutral" />
        <div className="hidden sm:block w-px h-10 bg-gray-200 dark:bg-[#2A2A2F]" />
        <MetricBar label="Verified Clean" value={stats.clean.toLocaleString()} tone="green" />
        <div className="hidden sm:block w-px h-10 bg-gray-200 dark:bg-[#2A2A2F]" />
        <MetricBar label="Detected Rugs" value={stats.rugs.toLocaleString()} tone="red" />
      </div>

      {/* Telegram companion showcase */}
      <TelegramShowcase />

      {/* Tabbed scan feed */}
      <div className="mt-24 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#9945FF]" />
            <h2 className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74]">
              Scan Feed
            </h2>
          </div>

          {/* Tab toggles */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F]">
            <button
              onClick={() => handleTabChange('global')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono uppercase tracking-[0.15em] text-[10px] transition-all ${
                tab === 'global'
                  ? 'bg-[#9945FF] text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-[#9945FF]'
              }`}
            >
              <Globe className="w-3 h-3" />
              Global Feed
            </button>
            <button
              onClick={() => handleTabChange('mine')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono uppercase tracking-[0.15em] text-[10px] transition-all ${
                tab === 'mine'
                  ? 'bg-[#9945FF] text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:text-[#9945FF]'
              }`}
            >
              <UserIcon className="w-3 h-3" />
              My Scans
            </button>
          </div>
        </div>

        {feedLoading && (
          <div className="flex items-center justify-center py-10 text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}

        {!feedLoading && list.length > 0 && (
          <div className="space-y-2">
            {list.map((s) => (
              <button
                key={s.id}
                onClick={() => navigate('report', { address: s.contract_address })}
                className="w-full flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] hover:border-[#9945FF] hover:scale-[0.99] active:scale-95 transition-all text-left"
              >
                <span className="font-mono text-sm text-[#111827] dark:text-[#EEEEEF] truncate">
                  {s.contract_address.slice(0, 8)}…{s.contract_address.slice(-6)}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-gray-400">
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                  {s.verdict === 'clean' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-[0.15em] text-[#14F195]">
                      <ShieldCheck className="w-3.5 h-3.5" /> Clean
                    </span>
                  ) : s.verdict === 'high_risk' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-[0.15em] text-[#FF1A1A]">
                      <AlertTriangle className="w-3.5 h-3.5" /> Rug
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-[0.15em] text-yellow-500">
                      <Lock className="w-3.5 h-3.5" /> Medium
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {!feedLoading && tab === 'mine' && user && myScans.length === 0 && (
          <div className="text-center py-12 rounded-lg bg-white dark:bg-[#1A1A1E] border border-dashed border-[#E5E7EB] dark:border-[#2A2A2F]">
            <p className="font-mono uppercase tracking-[0.15em] text-[11px] text-gray-400">No personal scans yet</p>
            <p className="mt-2 text-sm text-[#4B5563] dark:text-[#A0A0AB]">Run a scan while signed in to build your history.</p>
          </div>
        )}

        {!feedLoading && tab === 'mine' && !user && (
          <div className="text-center py-12 rounded-lg bg-white dark:bg-[#1A1A1E] border border-dashed border-[#E5E7EB] dark:border-[#2A2A2F]">
            <p className="font-mono uppercase tracking-[0.15em] text-[11px] text-gray-400">Sign in required</p>
            <button onClick={openAuth} className="mt-3 font-mono uppercase tracking-[0.15em] text-[11px] text-[#9945FF] hover:underline">
              Sign in to view your scans
            </button>
          </div>
        )}

        {!feedLoading && tab === 'global' && recent.length === 0 && (
          <div className="text-center py-12 rounded-lg bg-white dark:bg-[#1A1A1E] border border-dashed border-[#E5E7EB] dark:border-[#2A2A2F]">
            <p className="font-mono uppercase tracking-[0.15em] text-[11px] text-gray-400">No scans yet</p>
            <p className="mt-2 text-sm text-[#4B5563] dark:text-[#A0A0AB]">Be the first to scan a token.</p>
          </div>
        )}
      </div>
    </div>
  );
}
