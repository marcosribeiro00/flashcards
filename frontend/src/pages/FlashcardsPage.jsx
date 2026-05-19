import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { topicosApi, flashcardsApi } from '../services/api';
import { useToast } from '../services/ToastContext';
import Modal from '../components/Modal';

export default function FlashcardsPage() {
  const { disciplinaId, topicoId } = useParams();
  const [topico, setTopico] = useState(null);
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ pergunta: '', resposta: '' });
  const [saving, setSaving] = useState(false);
  const [flippedPreview, setFlippedPreview] = useState(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [tRes, fRes] = await Promise.all([
        topicosApi.buscarPorId(topicoId),
        flashcardsApi.listarPorTopico(topicoId)
      ]);
      setTopico(tRes.data);
      setFlashcards(fRes.data);
    } catch { addToast('Erro ao carregar', 'danger'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [topicoId]);

  const openCriar = () => { setForm({ pergunta: '', resposta: '' }); setSelected(null); setModal('criar'); };
  const openEditar = (f, e) => { e.stopPropagation(); setForm({ pergunta: f.pergunta, resposta: f.resposta }); setSelected(f); setModal('editar'); };
  const openExcluir = (f, e) => { e.stopPropagation(); setSelected(f); setModal('excluir'); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'criar') {
        await flashcardsApi.criar({ ...form, topicoId: Number(topicoId) });
        addToast('Flashcard criado!');
      } else {
        await flashcardsApi.atualizar(selected.id, { ...form, topicoId: Number(topicoId) });
        addToast('Flashcard atualizado!');
      }
      setModal(null);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Erro ao salvar', 'danger');
    } finally { setSaving(false); }
  };

  const handleExcluir = async () => {
    setSaving(true);
    try {
      await flashcardsApi.excluir(selected.id);
      addToast('Flashcard excluído!', 'warning');
      setModal(null);
      load();
    } catch { addToast('Erro ao excluir', 'danger'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /> Carregando...</div>;

  return (
    <div className="fade-in">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button onClick={() => navigate('/disciplinas')}>Disciplinas</button>
        <span className="sep">›</span>
        <button onClick={() => navigate(`/disciplinas/${disciplinaId}`)}>{topico?.disciplinaNome}</button>
        <span className="sep">›</span>
        <span>{topico?.nome}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '800' }}>{topico?.nome}</h1>
          <p style={{ color: 'var(--ink-faint)', fontSize: '14px', marginTop: '4px' }}>
            {flashcards.length} flashcard{flashcards.length !== 1 ? 's' : ''} neste tópico
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-success"
            onClick={() => navigate(`/estudo/topico/${topicoId}`)}
            disabled={flashcards.length === 0}
          >
            ▶ Estudar
          </button>
          <button className="btn btn-primary" onClick={openCriar}>+ Novo Flashcard</button>
        </div>
      </div>

      {flashcards.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🃏</div>
          <h3>Nenhum flashcard</h3>
          <p>Crie seu primeiro flashcard para começar a estudar este tópico.</p>
          <button className="btn btn-primary" onClick={openCriar}>Criar Flashcard</button>
        </div>
      ) : (
        <div className="grid-2">
          {flashcards.map((f, i) => (
            <div
              key={f.id}
              className="animate-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {/* Mini flashcard preview */}
              <div
                style={{
                  background: 'var(--paper-card)',
                  border: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-card)',
                  transition: 'var(--transition)',
                  cursor: 'pointer',
                }}
                onClick={() => setFlippedPreview(flippedPreview === f.id ? null : f.id)}
              >
                {/* Card face toggle */}
                <div style={{
                  background: flippedPreview === f.id
                    ? 'var(--paper-card)'
                    : 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)',
                  padding: '20px',
                  minHeight: '110px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'background 0.4s ease',
                  color: flippedPreview === f.id ? 'var(--ink)' : 'white',
                }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.5px', opacity: 0.7, marginBottom: '10px' }}>
                    {flippedPreview === f.id ? '✓ Resposta' : '? Pergunta'}
                  </div>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: '600', lineHeight: '1.4' }}>
                    {flippedPreview === f.id ? f.resposta : f.pergunta}
                  </p>
                  <div style={{ fontSize: '11px', opacity: 0.5, textAlign: 'right', marginTop: '8px' }}>
                    {flippedPreview === f.id ? 'Clique para ver a pergunta' : 'Clique para ver a resposta'}
                  </div>
                </div>

                <div style={{ padding: '10px 14px', display: 'flex', justifyContent: 'flex-end', gap: '6px',
                  borderTop: '1px solid color-mix(in srgb, var(--ink) 6%, transparent)' }}>
                  <button className="btn btn-ghost btn-sm btn-icon"
                    onClick={e => openEditar(f, e)} title="Editar">✏</button>
                  <button className="btn btn-danger btn-sm btn-icon"
                    onClick={e => openExcluir(f, e)} title="Excluir">🗑</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Modal
        isOpen={modal === 'criar' || modal === 'editar'}
        onClose={() => setModal(null)}
        title={modal === 'criar' ? 'Novo Flashcard' : 'Editar Flashcard'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? '...' : 'Salvar'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Pergunta (Frente) *</label>
            <textarea className="form-control" value={form.pergunta}
              onChange={e => setForm(f => ({ ...f, pergunta: e.target.value }))}
              placeholder="O que você quer perguntar?" rows={3} required />
          </div>
          <div className="form-group">
            <label className="form-label">Resposta (Verso) *</label>
            <textarea className="form-control" value={form.resposta}
              onChange={e => setForm(f => ({ ...f, resposta: e.target.value }))}
              placeholder="Qual é a resposta correta?" rows={3} required />
          </div>
        </form>
      </Modal>

      {/* Modal Excluir */}
      <Modal
        isOpen={modal === 'excluir'}
        onClose={() => setModal(null)}
        title="Excluir Flashcard"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleExcluir} disabled={saving}>
              {saving ? '...' : 'Excluir'}
            </button>
          </>
        }
      >
        <div className="alert alert-danger">
          ⚠️ Tem certeza que deseja excluir este flashcard? Esta ação não pode ser desfeita.
        </div>
        {selected && (
          <div style={{ marginTop: '12px', padding: '12px', background: 'var(--paper-warm)', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}>
            <strong>Pergunta:</strong> {selected.pergunta}
          </div>
        )}
      </Modal>
    </div>
  );
}
