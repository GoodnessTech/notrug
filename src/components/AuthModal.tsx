import { useState, useEffect } from 'react';
import { X, Mail, Wallet, ShieldCheck, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';

type Mode = 'choose' | 'wallet' | 'email';

export default function AuthModal() {
  const { authOpen, closeAuth, signInWithEmail, signUpWithEmail, signInWithWallet } = useAuth();
  const [mode, setMode] = useState<Mode>('choose');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wallet, setWallet] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSignup, setIsSignup] = useState(false);

  useEffect(() => {
    if (authOpen) {
      setMode('choose');
      setError(null);
      setEmail('');
      setPassword('');
      setWallet('');
      setIsSignup(false);
    }
  }, [authOpen]);

  if (!authOpen) return null;

  const onEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (isSignup) await signUpWithEmail(email, password);
      else await signInWithEmail(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const onWalletConnect = async () => {
    setSubmitting(true);
    setError(null);
    try {
      // Try real Phantom/Solflare injection first; fall back to a manual address entry.
      const provider = (window as any)?.phantom?.solana ?? (window as any)?.solflare;
      if (provider?.connect) {
        const res = await provider.connect();
        await signInWithWallet(res.publicKey.toString());
      } else if (wallet.trim()) {
        await signInWithWallet(wallet.trim());
      } else {
        setError('No wallet detected. Paste your wallet address below to continue.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Wallet connection failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={closeAuth}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#1A1A1E] border border-[#E5E7EB] dark:border-[#2A2A2F] rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative p-6 border-b border-[#E5E7EB] dark:border-[#2A2A2F]">
          <button
            onClick={closeAuth}
            aria-label="Close"
            className="absolute top-4 right-4 w-8 h-8 grid place-items-center rounded-md text-gray-400 hover:text-[#9945FF] hover:scale-95 active:scale-90 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <span
              className="text-xl font-bold bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(90deg, #9945FF, #14F195)' }}
            >
              notrug
            </span>
            <ShieldCheck className="w-4 h-4 text-[#14F195]" />
          </div>
          <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-[#6B7280] dark:text-[#6C6C74]">
            {mode === 'choose' ? 'Sign In to notrug' : mode === 'wallet' ? 'Connect Wallet' : isSignup ? 'Create Account' : 'Continue with Email'}
          </p>
        </div>

        {/* Body */}
        <div className="p-6">
          {mode === 'choose' && (
            <div className="space-y-3">
              <button
                onClick={() => setMode('wallet')}
                className="w-full flex items-center gap-3 p-4 rounded-xl border border-[#E5E7EB] dark:border-[#2A2A2F] hover:border-[#9945FF] hover:scale-95 active:scale-90 transition-all text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-[#9945FF]/10 grid place-items-center text-[#9945FF]">
                  <Wallet className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#111827] dark:text-[#EEEEEF]">Connect Solana Wallet</p>
                  <p className="text-xs text-[#4B5563] dark:text-[#A0A0AB]">Phantom · Solflare</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </button>

              <button
                onClick={() => setMode('email')}
                className="w-full flex items-center gap-3 p-4 rounded-xl border border-[#E5E7EB] dark:border-[#2A2A2F] hover:border-[#9945FF] hover:scale-95 active:scale-90 transition-all text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-[#14F195]/10 grid place-items-center text-[#14F195]">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#111827] dark:text-[#EEEEEF]">Continue with Email</p>
                  <p className="text-xs text-[#4B5563] dark:text-[#A0A0AB]">Password-based sign in</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400" />
              </button>

              <div className="mt-5 p-4 rounded-xl bg-[#F9FAFB] dark:bg-[#0F0F11] border border-[#E5E7EB] dark:border-[#2A2A2F]">
                <p className="text-xs text-[#4B5563] dark:text-[#A0A0AB] leading-relaxed">
                  Save scan history, set up watchlists, and sync Telegram alerts.
                </p>
              </div>
            </div>
          )}

          {mode === 'wallet' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  onClick={onWalletConnect}
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border border-[#E5E7EB] dark:border-[#2A2A2F] hover:border-[#9945FF] hover:scale-95 active:scale-90 transition-all"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#9945FF] to-[#14F195]" />
                  <span className="text-sm font-semibold text-[#111827] dark:text-[#EEEEEF]">Phantom</span>
                </button>
                <button
                  onClick={onWalletConnect}
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border border-[#E5E7EB] dark:border-[#2A2A2F] hover:border-[#9945FF] hover:scale-95 active:scale-90 transition-all"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#9945FF]" />
                  <span className="text-sm font-semibold text-[#111827] dark:text-[#EEEEEF]">Solflare</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-[#E5E7EB] dark:bg-[#2A2A2F]" />
                <span className="font-mono uppercase tracking-[0.2em] text-[9px] text-gray-400">or paste address</span>
                <div className="flex-1 h-px bg-[#E5E7EB] dark:bg-[#2A2A2F]" />
              </div>

              <input
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                placeholder="0x… or Solana base58 address"
                className="w-full px-4 py-3 rounded-xl bg-[#F9FAFB] dark:bg-[#0F0F11] border border-[#E5E7EB] dark:border-[#2A2A2F] text-sm text-[#111827] dark:text-[#EEEEEF] placeholder:text-gray-400 focus:outline-none focus:border-[#9945FF] font-mono"
              />

              <button
                onClick={onWalletConnect}
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-mono uppercase tracking-[0.15em] text-[11px] text-white bg-[#9945FF] hover:bg-[#7c3aed] hover:scale-95 active:scale-90 transition-all disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                {submitting ? 'Connecting…' : 'Connect'}
              </button>

              <button onClick={() => setMode('choose')} className="w-full font-mono uppercase tracking-[0.15em] text-[10px] text-gray-400 hover:text-[#9945FF]">
                Back
              </button>
            </div>
          )}

          {mode === 'email' && (
            <form onSubmit={onEmailSubmit} className="space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full px-4 py-3 rounded-xl bg-[#F9FAFB] dark:bg-[#0F0F11] border border-[#E5E7EB] dark:border-[#2A2A2F] text-sm text-[#111827] dark:text-[#EEEEEF] placeholder:text-gray-400 focus:outline-none focus:border-[#9945FF] font-mono"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-3 rounded-xl bg-[#F9FAFB] dark:bg-[#0F0F11] border border-[#E5E7EB] dark:border-[#2A2A2F] text-sm text-[#111827] dark:text-[#EEEEEF] placeholder:text-gray-400 focus:outline-none focus:border-[#9945FF] font-mono"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-mono uppercase tracking-[0.15em] text-[11px] text-white bg-[#9945FF] hover:bg-[#7c3aed] hover:scale-95 active:scale-90 transition-all disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                {submitting ? 'Working…' : isSignup ? 'Create Account' : 'Sign In'}
              </button>

              <div className="flex items-center justify-between">
                <button type="button" onClick={() => setMode('choose')} className="font-mono uppercase tracking-[0.15em] text-[10px] text-gray-400 hover:text-[#9945FF]">
                  Back
                </button>
                <button type="button" onClick={() => setIsSignup((s) => !s)} className="font-mono uppercase tracking-[0.15em] text-[10px] text-[#9945FF] hover:underline">
                  {isSignup ? 'Have an account? Sign in' : "Don't have one? Sign up"}
                </button>
              </div>
            </form>
          )}

          {error && <p className="mt-4 text-xs text-[#FF1A1A] font-mono text-center">{error}</p>}
        </div>
      </div>
    </div>
  );
}
