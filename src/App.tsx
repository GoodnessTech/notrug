import { ThemeProvider } from '@/lib/theme';
import { RouterProvider, useRouter } from '@/lib/router';
import { AuthProvider } from '@/lib/auth';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import HomePage from '@/pages/HomePage';
import ReportPage from '@/pages/ReportPage';
import SimulatorPage from '@/pages/SimulatorPage';

function Pages() {
  const { route } = useRouter();
  return (
    <>
      {route.name === 'home' && <HomePage />}
      {route.name === 'report' && <ReportPage />}
      {route.name === 'simulator' && <SimulatorPage />}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider>
          <div className="min-h-screen flex flex-col bg-[#F9FAFB] dark:bg-[#0F0F11] text-[#111827] dark:text-[#EEEEEF] font-sans transition-colors">
            <Header />
            <main className="flex-1">
              <Pages />
            </main>
            <Footer />
            <AuthModal />
          </div>
        </RouterProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
