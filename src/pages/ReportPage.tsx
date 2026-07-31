import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ShieldCheck,
  Flame,
  ArrowLeft,
  Cpu,
  AlertCircle,
  BarChart3,
  Bot,
  Activity,
  CheckCircle2,
  XCircle,
  Droplets,
  Wallet,
  Snowflake,
} from 'lucide-react';
import { useRouter } from '@/lib/router';
import { scanSolanaToken, ScanResult, FrameworkCheck } from '@/lib/solanaScanner';

function Bar({
  label,
  value,
  max = 100,
  tone,
}: {
  label: string;
  value: number;
  max?: number;
  tone: 'purple' | 'green' | 'red';
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const grad =
    tone === 'purple'
      ? 'linear-gradient(90deg,#9945FF,#14F195)'
      : tone === 'green'
      ? '#14F195'
      : '#FF1A1A';

  return (
    <div>
      <div className="flex justify-between mb-1.5 font-mono">
        <span className="uppercase tracking-[0.15em] text-[10px] text-gray-500 dark:text-gray-400">
          {label}
        </span>
        <span className="text-xs text-[#111827] dark:text-[#EEEEEF] tabular-nums">
          {value.toFixed(1)}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-gray-100 dark:bg-[#2A2A2F] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: grad }}
        />
      </div>
    </div>
  );
}

function FrameworkCheckCard({ check }: { check: FrameworkCheck }) {
  const isTriggered = check.triggered;

  const badgeBg = isTriggered
    ? check.severity === 'CRITICAL'
      ? 'bg-[#FF1A1A]/20 text-[#FF1A1A] border-[#FF1A1A]/30'
      : 'bg-amber-500/20 text-amber-500 border-amber-500/30'
    : 'bg-[#14F195]/20 text-[#14F195] border-[#14F195]/30';

  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        isTriggered
          ? 'bg-white dark:bg-[#1A1A1E] border-[#FF1A1A]/30 shadow-sm'
          : 'bg-white/50 dark:bg-[#1A1A1E]/50 border-[#E5E7EB] dark:border-[#2A2A2F]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          {isTriggered ? (
            <XCircle className="w-4 h-4 text-[#FF1A1A] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#14F195] shrink-0" />
          )}
          <span className="font-mono text-xs font-semibold text-[#111827] dark:text-[#EEEEEF]">
            #{check.id} {check.name}
          </span>
        </div>
        <span
          className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeBg}`}
        >
          {isTriggered ? check.severity : 'PASS'}
        </span>
      </div>
      <p className="text-xs text-[#4B5563] dark:text-[#A0A0AB] font-mono leading-relaxed">
        {check.description}
      </p>
    </div>
  );
}

interface ReportPageProps {
  mintAddress?: string;
  onBack?: () => void;
}

export default function ReportPage({ mintAddress: propAddress, onBack: propOnBack }: ReportPageProps = {}) {
  let routerCtx: ReturnType<typeof useRouter> | null = null;
  try {
    routerCtx = useRouter();
  } catch {
    // Outside RouterProvider
  }

  const routeAddress = routerCtx?.route?.params?.address;
  const targetAddress = propAddress || routeAddress || '';

  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const handleBack = () => {
    if (propOnBack) {
      propOnBack();
    } else if (routerCtx?.navigate) {
      routerCtx.navigate('home');
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    if (!targetAddress) {
      setError('No Solana contract address provided.');
      setLoading(false);
      return;
    }

    scanSolanaToken(targetAddress)
      .then((result) => {
        if (active) {
          setScanResult(result);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (active) {
          setError(err?.message || 'Could not load safety report for this address.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [targetAddress]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-3 font-mono uppercase tracking-[0.2em] text-[11px] text-[#9945FF]">
          <Cpu className="w-4 h-4 animate-spin" /> Auditing 10-Point Memecoin Safety Framework & Telemetry…
        </div>
      </div>
    );
  }

  if (error || !scanResult) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <p className="text-[#FF1A1A] font-mono mb-4">{error ?? 'No report found.'}</p>
        <button
          onClick={handleBack}
          className="font-mono uppercase tracking-[0.15em] text-[11px] text-[#9945FF] hover:underline"
        >
          ← Back to Scan Hub
        </button>
      </div>
    );
  }

  const { verdict, riskScore, mintAddress, checks, risks, summary, details } = scanResult;
  const highRisk = verdict === 'HIGH RISK RUG';
  const medium = verdict === 'MEDIUM RISK — CAUTION';

  const triggeredCount = checks.filter((c) => c.triggered).length;

  return (
    <div className="max-w-4xl mx-auto px-6 pt-10 pb-16">
      <button
        onClick={handleBack}
        className="inline-flex items-center gap-2 font-mono uppercase tracking-[0.15em] text-[11px] text-gray-500 dark:text-gray-400 hover:text-[#9945FF] hover:scale-95 active:scale-90 transition-all mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Scan Hub
      </button>

      {/* Prominent Verdict Banner */}
      <div
        className="rounded-2xl p-8 border-2 transition-all shadow-sm"
        style={{
          borderColor: highRisk ? '#FF1A1A' : medium ? '#EAB308' : '#14F195',
          background: highRisk
            ? 'rgba(255,26,26,0.06)'
            : medium
            ? 'rgba(234,179,8,0.06)'
            : 'rgba(20,241,149,0.06)',
        }}
      >
        <div className="flex items-center justify-between gap-4 mb-2 flex-wrap">
          <div className="flex items-center gap-3">
            {highRisk ? (
              <Flame className="w-8 h-8 text-[#FF1A1A]" />
            ) : medium ? (
              <AlertTriangle className="w-8 h-8 text-yellow-500" />
            ) : (
              <ShieldCheck className="w-8 h-8 text-[#14F195]" />
            )}
            <div>
              <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-500 dark:text-gray-400">
                10-Point Safety Audit Verdict
              </p>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#111827] dark:text-[#EEEEEF]">
                {verdict}
              </h1>
            </div>
          </div>
          <div className="text-right">
            <span className="font-mono uppercase tracking-[0.15em] text-[10px] text-gray-500 dark:text-gray-400 block">
              Aggregate Risk Index
            </span>
            <span
              className={`text-4xl font-bold font-mono tabular-nums ${
                highRisk ? 'text-[#FF1A1A]' : medium ? 'text-yellow-500' : 'text-[#14F195]'
              }`}
            >
              {riskScore}/100
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-800/50 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-gray-400">
          <span className="break-all">Mint: {mintAddress}</span>
          {details?.tokenName && (
            <span className="px-3 py-1 rounded-full bg-white/50 dark:bg-black/30 border border-gray-200 dark:border-gray-800 text-[#111827] dark:text-[#EEEEEF]">
              {details.tokenName} {details.tokenSymbol ? `(${details.tokenSymbol})` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Claude AI Cynical Summary Card */}
      {summary && summary.length > 0 && (
        <div className="mt-8 bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-4 h-4 text-[#9945FF]" />
            <h2 className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74]">
              Claude AI Cynical Security Summary
            </h2>
          </div>
          <ul className="space-y-3">
            {summary.map((line, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-[#4B5563] dark:text-[#A0A0AB] leading-relaxed font-mono">
                <span
                  className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: 'linear-gradient(90deg,#9945FF,#14F195)' }}
                />
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Detected Vulnerabilities List */}
      {risks && risks.length > 0 && (
        <div className="mt-8 bg-white dark:bg-[#1A1A1E] border border-[#FF1A1A]/30 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-[#FF1A1A]" />
            <h2 className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#FF1A1A]">
              Detected Risk Flags ({triggeredCount} Triggered)
            </h2>
          </div>
          <div className="space-y-2.5">
            {risks.map((r, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FF1A1A]/5 border border-[#FF1A1A]/10 text-xs text-[#111827] dark:text-[#EEEEEF]"
              >
                <AlertCircle className="w-4 h-4 text-[#FF1A1A] shrink-0 mt-0.5" />
                <span className="leading-relaxed font-mono">{r}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 10-Point Safety Framework Audit Grid */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-[#9945FF]" />
          <h2 className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74]">
            10-Point Memecoin Safety Framework Audit Results
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checks.map((check) => (
            <FrameworkCheckCard key={check.id} check={check} />
          ))}
        </div>
      </div>

      {/* Holder & Liquidity Progress Grid */}
      <div className="mt-8 bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl p-6 shadow-sm">
        <h2 className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74] mb-4">
          Holder & Liquidity Analytics
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Bar
            label="LP Locked/Burnt"
            value={details.lpLockedPct}
            tone={details.lpLockedPct >= 80 ? 'green' : 'red'}
          />
          <Bar
            label="Single Top Holder"
            value={details.singleWalletMaxPct}
            tone={details.singleWalletMaxPct > 5 ? 'red' : 'green'}
          />
          <Bar
            label="Top 10 Holders Total"
            value={details.topHoldersPct}
            tone={details.topHoldersPct > 30 ? 'red' : 'green'}
          />
        </div>
      </div>

      {/* Telemetry Chips */}
      <div className="mt-8 flex flex-wrap gap-3 font-mono uppercase tracking-[0.15em] text-[10px] text-[#4B5563] dark:text-[#A0A0AB]">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F]">
          <BarChart3 className="w-3 h-3 text-[#9945FF]" /> 24h Vol: ${((details.volume24h || 0) / 1000).toFixed(1)}k
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F]">
          <Droplets className="w-3 h-3 text-[#9945FF]" /> Liquidity: ${((details.liquidityUsd || 0) / 1000).toFixed(1)}k
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F]">
          <Wallet className="w-3 h-3 text-[#9945FF]" /> Mint: {details.mintAuthorityActive ? 'Active' : 'Revoked'}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F]">
          <Snowflake className="w-3 h-3 text-[#9945FF]" /> Freeze: {details.freezeAuthorityActive ? 'Active' : 'Revoked'}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F]">
          <Bot className="w-3 h-3 text-[#9945FF]" /> Fake Vol: {details.isFakeVolume ? 'DETECTED' : 'CLEAN'}
        </span>
      </div>
    </div>
  );
}
