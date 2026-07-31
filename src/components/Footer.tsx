import { useRouter } from '@/lib/router';

export default function Footer() {
  const { navigate } = useRouter();
  return (
    <footer className="border-t border-gray-200 dark:border-[#2A2A2F] mt-24">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span
            className="text-lg font-bold bg-clip-text text-transparent"
            style={{ backgroundImage: 'linear-gradient(90deg, #9945FF, #14F195)' }}
          >
            notrug
          </span>
          <span className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-400">
            Solana Safety Net
          </span>
        </div>
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('home')} className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-500 dark:text-gray-400 hover:text-[#9945FF]">
            Scan Hub
          </button>
          <button onClick={() => navigate('simulator')} className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-500 dark:text-gray-400 hover:text-[#9945FF]">
            Simulator
          </button>
        </div>
        <p className="font-mono uppercase tracking-[0.2em] text-[10px] text-gray-400">
          Not financial advice
        </p>
      </div>
    </footer>
  );
}
