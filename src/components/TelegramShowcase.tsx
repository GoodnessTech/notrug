import { Send, Zap, Bell, ShieldCheck, AlertTriangle } from 'lucide-react';

const FEATURES: { icon: typeof Zap; title: string; desc: string }[] = [
  { icon: Zap, title: 'Auto-Scan in Group Chats', desc: 'Drop a contract address into any Telegram group and notrug Bot audits it instantly — no app, no copy-paste.' },
  { icon: ShieldCheck, title: 'Instant Risk Verdicts', desc: 'Every pasted mint gets a clean / medium / high-risk badge back in the chat within seconds.' },
  { icon: Bell, title: 'Instant Mobile Alerts', desc: 'Get push notifications the moment a token you are watching turns red or liquidity shifts.' },
];

export default function TelegramShowcase() {
  return (
    <section className="mt-24 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <p className="font-mono uppercase tracking-[0.2em] text-[11px] text-[#6B7280] dark:text-[#6C6C74] mb-4">
          Alpha Group Protection
        </p>
        <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#111827] dark:text-[#EEEEEF] max-w-2xl mx-auto leading-[1.1]">
          Security Native to Where You Trade
        </h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Left: features */}
        <div className="bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl p-8 flex flex-col">
          <ul className="space-y-6 flex-1">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <li key={f.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg grid place-items-center shrink-0 bg-[#9945FF]/10 text-[#9945FF]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#EEEEEF]">{f.title}</p>
                    <p className="text-sm text-[#4B5563] dark:text-[#A0A0AB] mt-1 leading-relaxed">{f.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <a
            href="https://t.me/notrug_bot"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-mono uppercase tracking-[0.15em] text-[11px] text-white bg-[#9945FF] hover:bg-[#7c3aed] hover:scale-95 active:scale-90 transition-all self-start"
          >
            <Send className="w-4 h-4" />
            Connect Telegram Bot
          </a>
        </div>

        {/* Right: chat mockup */}
        <div className="bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl p-4 sm:p-6">
          <ChatMockup />
        </div>
      </div>
    </section>
  );
}

function ChatMockup() {
  return (
    <div className="rounded-xl overflow-hidden bg-[#0F0F11] dark:bg-[#0F0F11] border border-[#2A2A2F]">
      {/* Chat header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#1A1A1E] border-b border-[#2A2A2F]">
        <div className="w-9 h-9 rounded-full grid place-items-center" style={{ background: 'linear-gradient(135deg,#9945FF,#14F195)' }}>
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-[#EEEEEF]">notrug Bot</p>
          <p className="text-[10px] text-[#14F195] font-mono">online · scanning</p>
        </div>
        <span className="font-mono uppercase tracking-[0.2em] text-[9px] text-[#6C6C74]">TG</span>
      </div>

      {/* Messages */}
      <div className="p-4 space-y-3 bg-[#0F0F11] min-h-[320px]">
        {/* Incoming user message */}
        <div className="flex justify-end">
          <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-[#9945FF] px-4 py-2.5">
            <p className="text-xs text-white/70 font-mono mb-1">degen_alpha</p>
            <p className="text-sm text-white font-mono break-all">
              7Np41w9…Zk3Fq (new mint, just dropped)
            </p>
          </div>
        </div>

        {/* Bot reply */}
        <div className="flex justify-start">
          <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#1A1A1E] border border-[#2A2A2F] px-4 py-3">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full grid place-items-center" style={{ background: 'linear-gradient(135deg,#9945FF,#14F195)' }}>
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-semibold text-[#EEEEEF]">notrug Bot</span>
            </div>

            {/* Verdict badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF1A1A]/15 border border-[#FF1A1A]/40 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF1A1A] animate-pulse" />
              <span className="font-mono uppercase tracking-[0.15em] text-[10px] text-[#FF1A1A]">
                HIGH RISK RUG
              </span>
            </div>

            {/* Summary bullets */}
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs text-[#A0A0AB]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0 mt-0.5" />
                <span>Top bag holds 41% — dev still packing, mint not renounced. L.</span>
              </li>
              <li className="flex items-start gap-2 text-xs text-[#A0A0AB]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0 mt-0.5" />
                <span>LP only 12% locked — rugpull window wide open, do not ape.</span>
              </li>
              <li className="flex items-start gap-2 text-xs text-[#A0A0AB]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF1A1A] shrink-0 mt-0.5" />
                <span>Holder graph looks sus — same-funder sybil cluster spotted.</span>
              </li>
            </ul>

            <p className="mt-3 text-[10px] text-[#6C6C74] font-mono">Risk score 87/100 · scanned 2s ago</p>
          </div>
        </div>
      </div>

      {/* Input bar */}
      <div className="flex items-center gap-2 px-4 py-3 bg-[#1A1A1E] border-t border-[#2A2A2F]">
        <div className="flex-1 px-3 py-2 rounded-full bg-[#0F0F11] border border-[#2A2A2F]">
          <span className="text-xs text-[#6C6C74] font-mono">Message notrug Bot…</span>
        </div>
        <button className="w-8 h-8 rounded-full grid place-items-center bg-[#9945FF] hover:scale-95 active:scale-90 transition-all">
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}
