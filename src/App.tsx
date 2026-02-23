import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider } from './context/LanguageContext';
import MainLayout from './components/layout/MainLayout';
import ErrorBoundary from './components/common/ErrorBoundary';

import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Monitor from './pages/Monitor';
import Analytics from './pages/Analytics';
import Education from './pages/Education';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Register from './pages/Register';
import Contact from './pages/Contact';
import Admin from './pages/Admin';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId="702828435436-q1h1h56bmglj7cnrp81kldud7sj1rdb9.apps.googleusercontent.com">
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <AuthProvider>
              <ThemeProvider>
                <LanguageProvider>
                  <Router>
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />

                      {/* Main Layout Routes - Accessible to all */}
                      <Route element={<MainLayout />}>
                        <Route index element={<Home />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="monitor" element={<Monitor />} />
                        <Route path="analytics" element={<Analytics />} />
                        <Route path="education" element={<Education />} />
                        <Route path="reports" element={<Reports />} />
                        <Route path="admin" element={<Admin />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Route>

                      {/* Catch-all */}
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Router>
                </LanguageProvider>
              </ThemeProvider>
            </AuthProvider>
          </ToastProvider>
        </QueryClientProvider>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}

export default App;
