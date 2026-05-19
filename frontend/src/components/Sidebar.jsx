import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { useTheme } from '../services/ThemeContext';

const navItems = [
  { path: '/', icon: '⊞', label: 'Dashboard' },
  { path: '/disciplinas', icon: '📚', label: 'Disciplinas' },
  { path: '/importar', icon: '↑↓', label: 'Importar / Exportar' },
];

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleNav = (path) => {
    navigate(path);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <h1>⚡ FlashCards</h1>
        <span>Sistema de Estudo</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Menu</div>
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => handleNav(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Configurações</div>
          <div className="nav-item" style={{ justifyContent: 'space-between' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="nav-icon">{theme === 'dark' ? '🌙' : '☀️'}</span>
              Modo Escuro
            </span>
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Alternar tema" />
          </div>
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <span className="user-name">{user?.username}</span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Sair">
          ⎋
        </button>
      </div>
    </aside>
  );
}
