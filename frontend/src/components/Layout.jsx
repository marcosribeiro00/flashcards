import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { searchApi } from '../services/api';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.length < 2) { setSearchResults(null); return; }
    setSearching(true);
    try {
      const res = await searchApi.buscar(val);
      setSearchResults(res.data);
    } catch { setSearchResults(null); }
    finally { setSearching(false); }
  };

  const totalResults = searchResults
    ? (searchResults.disciplinas?.length || 0) + (searchResults.topicos?.length || 0) + (searchResults.flashcards?.length || 0)
    : 0;

  return (
    <div className="app-layout">
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(v => !v)}>
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          zIndex: 99, backdropFilter: 'blur(2px)'
        }} />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <header className="topbar">
          <div /> {/* spacer */}
          <div className="topbar-actions">
            <div className="search-bar" style={{ position: 'relative' }}>
              <span className="search-icon" style={{ fontSize: '14px' }}>🔍</span>
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={handleSearch}
                onBlur={() => setTimeout(() => setSearchResults(null), 200)}
              />
              {searchResults && searchTerm && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '4px',
                  background: 'var(--paper-card)', border: '1px solid color-mix(in srgb, var(--ink) 10%, transparent)',
                  borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 200,
                  maxHeight: '320px', overflow: 'auto'
                }}>
                  {totalResults === 0 ? (
                    <div style={{ padding: '16px', textAlign: 'center', color: 'var(--ink-faint)', fontSize: '13px' }}>
                      Nenhum resultado encontrado
                    </div>
                  ) : (
                    <>
                      {searchResults.disciplinas?.map(d => (
                        <div key={`d-${d.id}`} onClick={() => { navigate(`/disciplinas/${d.id}`); setSearchTerm(''); setSearchResults(null); }}
                          style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
                            borderBottom: '1px solid color-mix(in srgb, var(--ink) 5%, transparent)', fontSize: '14px' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
                          onMouseLeave={e => e.currentTarget.style.background = ''}>
                          <span>📚</span>
                          <div>
                            <div style={{ fontWeight: '600' }}>{d.nome}</div>
                            <div style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Disciplina</div>
                          </div>
                        </div>
                      ))}
                      {searchResults.topicos?.map(t => (
                        <div key={`t-${t.id}`} onClick={() => { navigate(`/disciplinas/${t.disciplinaId}/topicos/${t.id}`); setSearchTerm(''); setSearchResults(null); }}
                          style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
                            borderBottom: '1px solid color-mix(in srgb, var(--ink) 5%, transparent)', fontSize: '14px' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
                          onMouseLeave={e => e.currentTarget.style.background = ''}>
                          <span>📖</span>
                          <div>
                            <div style={{ fontWeight: '600' }}>{t.nome}</div>
                            <div style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>Tópico · {t.disciplinaNome}</div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
