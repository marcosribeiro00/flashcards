import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { flashcardsApi } from '../services/api';
import { useToast } from '../services/ToastContext';

export default function EstudoPage() {
  const { tipo, id } = useParams(); // tipo = 'disciplina' | 'topico'
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [seen, setSeen] = useState(new Set());
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = tipo === 'disciplina'
          ? await flashcardsApi.estudarPorDisciplina(id)
          : await flashcardsApi.estudarPorTopico(id);
        setSession(res.data);
      } catch {
        addToast('Erro ao carregar sessão de estudo', 'danger');
        navigate(-1);
      } finally { setLoading(false); }
    };
    load();
  }, [tipo, id]);

  const cards = session?.flashcards || [];
  const total = cards.length;
  const current = cards[currentIndex];
  const progress = total > 0 ? Math.round((seen.size / total) * 100) : 0;

  const goNext = useCallback(() => {
    if (currentIndex < total - 1) {
      setSeen(s => new Set([...s, currentIndex]));
      setCurrentIndex(i => i + 1);
      setFlipped(false);
    } else {
      setSeen(s => new Set([...s, currentIndex]));
      setFinished(true);
    }
  }, [currentIndex, total]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(i => i - 1);
      setFlipped(false);
    }
  }, [currentIndex]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); flipped ? goNext() : setFlipped(true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    if (e.key === 'Enter') { e.preventDefault(); setFlipped(f => !f); }
  }, [flipped, goNext, goPrev]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const restart = () => {
    setCurrentIndex(0);
    setFlipped(false);
    setFinished(false);
    setSeen(new Set());
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="loading-screen"><div className="spinner" /> Preparando sessão de estudo...</div>
    </div>
  );

  if (!session || total === 0) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="empty-state">
        <div className="empty-state-icon">🃏</div>
        <h3>Nenhum flashcard disponível</h3>
        <p>Adicione flashcards antes de iniciar uma sessão de estudo.</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>Voltar</button>
      </div>
    </div>
  );

  if (finished) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ textAlign: 'center', maxWidth: '480px' }} className="fade-in">
        <div style={{ fontSize: '80px', marginBottom: '24px' }}>🎉</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: '800', marginBottom: '12px' }}>
          Sessão Concluída!
        </h1>
        <p style={{ color: 'var(--ink-faint)', fontSize: '16px', marginBottom: '32px' }}>
          Você revisou <strong>{total}</strong> flashcard{total !== 1 ? 's' : ''} de <em>{session.titulo}</em>.
        </p>
        <div className="stat-card" style={{ marginBottom: '32px', display: 'inline-block', minWidth: '200px' }}>
          <div className="stat-icon" style={{ background: 'var(--success-light)', color: 'var(--success)', margin: '0 auto 10px' }}>✓</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{total}</div>
          <div className="stat-label">Cards revisados</div>
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Voltar</button>
          <button className="btn btn-primary" onClick={restart}>↺ Estudar Novamente</button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: '20px',
      background: 'var(--paper)'
    }}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: '680px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Sair</button>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: '700', color: 'var(--ink-faint)' }}>
            {session.titulo}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: '700', color: 'var(--accent)' }}>
            {currentIndex + 1} / {total}
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Flashcard */}
      <div
        className={`flashcard-scene ${flipped ? 'flipped' : ''}`}
        onClick={() => setFlipped(f => !f)}
        style={{ width: '100%', maxWidth: '680px' }}
        role="button"
        aria-label={flipped ? 'Mostrar pergunta' : 'Mostrar resposta'}
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setFlipped(f => !f)}
      >
        <div className="flashcard-inner">
          {/* Front */}
          <div className="flashcard-face flashcard-front">
            <div className="flashcard-label">Pergunta</div>
            <div className="flashcard-text">{current?.pergunta}</div>
            <div className="flashcard-hint">Clique para ver a resposta</div>
          </div>
          {/* Back */}
          <div className="flashcard-face flashcard-back">
            <div className="flashcard-label" style={{ color: 'var(--accent)' }}>Resposta</div>
            <div className="flashcard-text">{current?.resposta}</div>
            <div className="flashcard-hint" style={{ color: 'var(--ink-faint)' }}>Clique para ver a pergunta</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
        <button
          className="btn btn-ghost"
          onClick={goPrev}
          disabled={currentIndex === 0}
          style={{ padding: '12px 24px', fontSize: '16px' }}
        >
          ← Anterior
        </button>

        <button
          className="btn btn-ghost btn-icon"
          onClick={() => setFlipped(f => !f)}
          style={{ width: '48px', height: '48px', fontSize: '20px' }}
          title="Virar card"
        >
          ↕
        </button>

        <button
          className="btn btn-primary"
          onClick={goNext}
          style={{ padding: '12px 24px', fontSize: '16px' }}
        >
          {currentIndex === total - 1 ? 'Concluir ✓' : 'Próximo →'}
        </button>
      </div>

      {/* Keyboard hint */}
      <p style={{ marginTop: '20px', fontSize: '12px', color: 'var(--ink-faint)', textAlign: 'center' }}>
        Atalhos: <kbd style={{ background: 'var(--paper-warm)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>Space</kbd> virar ·{' '}
        <kbd style={{ background: 'var(--paper-warm)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>←→</kbd> navegar
      </p>
    </div>
  );
}
