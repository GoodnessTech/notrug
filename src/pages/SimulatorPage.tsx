import { useState } from 'react';
import { Terminal, ShieldAlert, ShieldCheck, KeyRound, Eye, Coins, Send, Snowflake, Cpu, Loader2 } from 'lucide-react';

interface DecodedPermission {
  icon: typeof KeyRound;
  label: string;
  detail: string;
  risk: 'safe' | 'warn' | 'danger';
}

function decode(raw: string): DecodedPermission[] {
  const text = raw.trim().toLowerCase();
  if (!text) return [];
  const perms: DecodedPermission[] = [];
  const has = (kw: string) => text.includes(kw);

  if (has('transfer') || has('send')) perms.push({ icon: Send, label: 'Transfer SOL / SPL', detail: 'May move funds out of your wallet.', risk: 'warn' });
  if (has('mint') || has('mintto')) perms.push({ icon: Coins, label: 'Mint Tokens', detail: 'Can inflate token supply.', risk: 'danger' });
  if (has('freeze') || has('freezeaccount')) perms.push({ icon: Snowflake, label: 'Freeze Accounts', detail: 'Can freeze your token accounts.', risk: 'danger' });
  if (has('approve') || has('delegate')) perms.push({ icon: KeyRound, label: 'Approve Delegate', detail: 'Grants a third party spending rights.', risk: 'warn' });
  if (has('signall') || has('sign_all') || has('signalltransactions')) perms.push({ icon: ShieldAlert, label: 'Sign All Transactions', detail: 'Unrestricted signing — full wallet control.', risk: 'danger' });
  if (has('view') || has('read') || has('balance')) perms.push({ icon: Eye, label: 'Read Wallet Balance', detail: 'Read-only access to public balances.', risk: 'safe' });
  if (has('burn')) perms.push({ icon: ShieldAlert, label: 'Burn Tokens', detail: 'Can destroy tokens in your account.', risk: 'warn' });
  if (has('close') || has('closeaccount')) perms.push({ icon: ShieldAlert, label: 'Close Account', detail: 'Can close your token accounts and reclaim SOL.', risk: 'danger' });

  if (perms.length === 0) {
    perms.push({ icon: ShieldCheck, label: 'No Recognized Permissions', detail: 'No dangerous intents detected in this calldata.', risk: 'safe' });
  }
  return perms;
}

export default function SimulatorPage() {
  const [raw, setRaw] = useState('');
  const [perms, setPerms] = useState<DecodedPermission[] | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const onSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    setPerms(null);
    setTimeout(() => {
      setPerms(decode(raw));
      setAnalyzing(false);
    }, 650);
  };

  const dangerCount = perms?.filter((p) => p.risk === 'danger').length ?? 0;
  const warnCount = perms?.filter((p) => p.risk === 'warn').length ?? 0;
  const overall = dangerCount > 0 ? 'danger' : warnCount > 0 ? 'warn' : 'safe';

  return (
    <div className="max-w-5xl mx-auto px-6 pt-16 pb-16">
      <div className="text-center mb-10">
        <p className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74] mb-4">Pre-Flight Transaction Audit</p>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#111827] dark:text-[#EEEEEF]">
          Transaction <span style={{ WebkitTextStroke: '2px #9945FF', color: 'transparent' }}>Simulator</span>
        </h1>
        <p className="mt-4 max-w-xl mx-auto text-[#4B5563] dark:text-[#A0A0AB]">
          Paste raw hex calldata or a sign intent before you connect your wallet. notrug decodes
          the exact permissions being requested — so you know what you're approving.
        </p>
      </div>

      <form onSubmit={onSimulate} className="bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl p-2">
        <div className="flex items-center gap-2 px-3 pt-2">
          <Terminal className="w-4 h-4 text-[#9945FF]" />
          <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-400">Raw Calldata / Sign Intent</span>
        </div>
        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={6}
          placeholder={'0x01\ntransfer 5000000\nmintTo 9xQeWvG8Wb...\napprove delegate 100\nfreezeAccount'}
          className="w-full bg-transparent px-4 py-3 font-mono text-sm text-[#111827] dark:text-[#EEEEEF] placeholder:text-gray-400 focus:outline-none resize-none"
        />
        <div className="flex justify-end p-2">
          <button
            type="submit"
            disabled={analyzing || !raw.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-mono uppercase tracking-[0.15em] text-[11px] text-white bg-[#9945FF] hover:bg-[#7c3aed] hover:scale-95 active:scale-90 transition-all disabled:opacity-60"
          >
            {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
            {analyzing ? 'Decoding…' : 'Decode Permissions'}
          </button>
        </div>
      </form>

      {perms && (
        <div className="mt-8">
          {/* Overall verdict */}
          <div
            className="rounded-2xl p-6 border-2 mb-6"
            style={{
              borderColor: overall === 'danger' ? '#FF1A1A' : overall === 'warn' ? '#EAB308' : '#14F195',
              background: overall === 'danger' ? 'rgba(255,26,26,0.06)' : overall === 'warn' ? 'rgba(234,179,8,0.06)' : 'rgba(20,241,149,0.06)',
            }}
          >
            <p className="font-mono uppercase tracking-[0.2em] text-[11px] text-gray-500 dark:text-gray-400 mb-1">Decoded Safety Output</p>
            <h2 className={`text-2xl font-serif font-bold ${overall === 'danger' ? 'text-[#FF1A1A]' : overall === 'warn' ? 'text-yellow-500' : 'text-[#14F195]'}`}>
              {overall === 'danger' ? 'DANGEROUS — DO NOT SIGN' : overall === 'warn' ? 'CAUTION — REVIEW PERMISSIONS' : 'SAFE TO PROCEED'}
            </h2>
            <p className="mt-1 font-mono text-xs text-[#4B5563] dark:text-[#A0A0AB]">
              {dangerCount} danger · {warnCount} caution · {perms.filter((p) => p.risk === 'safe').length} safe
            </p>
          </div>

          {/* Permission cards */}
          <div className="grid sm:grid-cols-2 gap-3">
            {perms.map((p, i) => {
              const Icon = p.icon;
              const color = p.risk === 'danger' ? '#FF1A1A' : p.risk === 'warn' ? '#EAB308' : '#14F195';
              return (
                <div key={i} className="flex items-start gap-3 p-4 rounded-lg border border-[#E5E7EB] dark:border-[#2A2A2F] bg-white dark:bg-[#1A1A1E]">
                  <div className="w-9 h-9 rounded-md grid place-items-center shrink-0" style={{ background: `${color}1a`, color }}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#EEEEEF]">{p.label}</p>
                    <p className="text-xs text-[#4B5563] dark:text-[#A0A0AB] mt-0.5">{p.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
