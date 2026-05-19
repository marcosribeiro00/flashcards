import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { disciplinasApi } from '../services/api';
import { useAuth } from '../services/AuthContext';

export default function Dashboard() {
  const [disciplinas, setDisciplinas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    disciplinasApi.listar().then(res => {
      setDisciplinas(res.data);
    }).finally(() => setLoading(false));
  }, []);

  const totalTopicos = disciplinas.reduce((s, d) => s + (d.totalTopicos || 0), 0);
  const totalFlashcards = disciplinas.reduce((s, d) => s + (d.totalFlashcards || 0), 0);

  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: '800', marginBottom: '6px' }}>
          {saudacao}, {user?.username}! 👋
        </h1>
        <p style={{ color: 'var(--ink-faint)', fontSize: '15px' }}>
          Pronto para estudar hoje?
        </p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '32px' }}>
        {[
          { icon: '📚', value: disciplinas.length, label: 'Disciplinas', color: '#5c4aff', bg: '#ede9ff' },
          { icon: '📖', value: totalTopicos, label: 'Tópicos', color: '#00b87a', bg: '#e0f8ef' },
          { icon: '🃏', value: totalFlashcards, label: 'Flashcards', color: '#ff3b5c', bg: '#ffe0e6' },
          { icon: '🎯', value: totalFlashcards > 0 ? '✓' : '0', label: 'Pronto para estudar', color: '#ffaa00', bg: '#fff4d6' },
        ].map((s, i) => (
          <div key={i} className="stat-card animate-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Disciplines */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700' }}>
          Disciplinas Recentes
        </h2>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/disciplinas')}>
          Ver todas →
        </button>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /> Carregando...</div>
      ) : disciplinas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h3>Nenhuma disciplina ainda</h3>
          <p>Comece criando sua primeira disciplina para organizar seus estudos.</p>
          <button className="btn btn-primary" onClick={() => navigate('/disciplinas')}>
            Criar Disciplina
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {disciplinas.slice(0, 6).map((d, i) => (
            <div
              key={d.id}
              className="card animate-in"
              style={{ animationDelay: `${i * 80}ms`, cursor: 'pointer' }}
              onClick={() => navigate(`/disciplinas/${d.id}`)}
            >
              <div className="card-body">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <div style={{
                    width: '44px', height: '44px', background: 'var(--accent-light)',
                    borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '22px'
                  }}>📚</div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-accent">{d.totalFlashcards} cards</span>
                  </div>
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: '700', marginBottom: '6px' }}>
                  {d.nome}
                </h3>
                {d.descricao && (
                  <p style={{ fontSize: '13px', color: 'var(--ink-faint)', marginBottom: '14px',
                    overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {d.descricao}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--ink-faint)' }}>
                  <span>📖 {d.totalTopicos} tópicos</span>
                  <span>🃏 {d.totalFlashcards} flashcards</span>
                </div>
              </div>
              <div className="card-footer">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={e => { e.stopPropagation(); navigate(`/estudo/disciplina/${d.id}`); }}
                  disabled={d.totalFlashcards === 0}
                >
                  ▶ Estudar
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={e => { e.stopPropagation(); navigate(`/disciplinas/${d.id}`); }}
                >
                  Ver →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
