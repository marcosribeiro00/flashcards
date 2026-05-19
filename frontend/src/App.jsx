import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/AuthContext';
import { ThemeProvider } from './services/ThemeContext';
import { ToastProvider } from './services/ToastContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import DisciplinasPage from './pages/DisciplinasPage';
import TopicosPage from './pages/TopicosPage';
import FlashcardsPage from './pages/FlashcardsPage';
import EstudoPage from './pages/EstudoPage';
import ImportarPage from './pages/ImportarPage';
import './styles/global.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="disciplinas" element={<DisciplinasPage />} />
        <Route path="disciplinas/:disciplinaId" element={<TopicosPage />} />
        <Route path="disciplinas/:disciplinaId/topicos/:topicoId" element={<FlashcardsPage />} />
        <Route path="importar" element={<ImportarPage />} />
      </Route>
      {/* Study page - full screen, outside layout */}
      <Route path="/estudo/:tipo/:id" element={
        <ProtectedRoute><EstudoPage /></ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
