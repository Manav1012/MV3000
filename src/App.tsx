import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { MerchandisePage } from './pages/MerchandisePage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';

function ToastStack() {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded-xl text-xs font-medium border shadow-2xl ${
            toast.tone === 'lime'
              ? 'bg-[#121316] border-[#D2FF00]/60 text-white'
              : toast.tone === 'error'
                ? 'bg-[#1A1012] border-red-500/50 text-red-200'
                : 'bg-[#121316] border-white/15 text-[#D1D5DB]'
          }`}
        >
          {toast.title}
        </div>
      ))}
    </div>
  );
}

function AppShell() {
  const { page } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#08080A] text-[#F8F9FA]">
      <Navbar />
      <main className="flex-1">
        {page === 'home' && <HomePage />}
        {page === 'about' && <AboutPage />}
        {page === 'merchandise' && <MerchandisePage />}
        {page === 'contact' && <ContactPage />}
        {page === 'login' && <LoginPage />}
      </main>
      <Footer />
      <CartDrawer />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
