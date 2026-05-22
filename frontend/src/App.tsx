import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Layout } from '@/layouts/Layout';
import { ApplicationListPage } from '@/pages/ApplicationListPage';
import { ApplicationFormPage } from '@/pages/ApplicationFormPage';
import { ApplicationDetailPage } from '@/pages/ApplicationDetailPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { useUIStore } from '@/hooks/useUIStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function DarkModeInitializer() {
  const { darkMode } = useUIStore();
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);
  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <DarkModeInitializer />
        <Layout>
          <Routes>
            <Route path="/" element={<ApplicationListPage />} />
            <Route path="/applications/new" element={<ApplicationFormPage />} />
            <Route path="/applications/:id" element={<ApplicationDetailPage />} />
            <Route path="/applications/:id/edit" element={<ApplicationFormPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'DM Sans, system-ui, sans-serif',
              boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            },
          }}
        />
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
