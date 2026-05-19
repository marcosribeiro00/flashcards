import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { disciplinasApi, topicosApi } from '../services/api';
import { useToast } from '../services/ToastContext';
import Modal from '../components/Modal';

export default function TopicosPage() {
  const { disciplinaId } = useParams();
  const [disciplina, setDisciplina] = useState(null);
  const [topicos, setTopicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ nome: '', descricao: '' });
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [dRes, tRes] = await Promise.all([
        disciplinasApi.buscarPorId(disciplinaId),
        topicosApi.listarPorDisciplina(disciplinaId)
      ]);
      setDisciplina(dRes.data);
      setTopicos(tRes.data);
    } catch { addToast('Erro ao carregar', 'danger'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [disciplinaId]);

  const openCriar = () => { setForm({ nome: '', descricao: '' }); setSelected(null); setModal('criar'); };
  const openEditar = (t, e) => { e.stopPropagation(); setForm({ nome: t.nome, descricao: t.descricao || '' }); setSelected(t); setModal('editar'); };
  const openExcluir = (t, e) => { e.stopPropagation(); setSelected(t); setModal('excluir'); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'criar') {
        await topicosApi.criar({ ...form, disciplinaId: Number(disciplinaId) });
        addToast('Tópico criado!');
      } else {
        await topicosApi.atualizar(selected.id, { ...form, disciplinaId: Number(disciplinaId) });
        addToast('Tópico atualizado!');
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
      await topicosApi.excluir(selected.id);
      addToast('Tópico excluído!', 'warning');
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
        <span>{disciplina?.nome}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '800' }}>
            {disciplina?.nome}
          </h1>
          {disciplina?.descricao && (
            <p style={{ color: 'var(--ink-faint)', fontSize: '14px', marginTop: '4px' }}>{disciplina.descricao}</p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-success"
            onClick={() => navigate(`/estudo/disciplina/${disciplinaId}`)}
            disabled={disciplina?.totalFlashcards === 0}
          >
            ▶ Estudar Tudo
          </button>
          <button className="btn btn-primary" onClick={openCriar}>+ Novo Tópico</button>
        </div>
      </div>

      {topicos.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📖</div>
          <h3>Nenhum tópico</h3>
          <p>Crie tópicos para organizar os flashcards desta disciplina.</p>
          <button className="btn btn-primary" onClick={openCriar}>Criar Tópico</button>
        </div>
      ) : (
        <div className="item-list">
          {topicos.map((t, i) => (
            <div key={t.id} className="item-row animate-in" style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => navigate(`/disciplinas/${disciplinaId}/topicos/${t.id}`)}>
              <div className="item-row-left">
                <div className="item-icon">📖</div>
                <div className="item-info">
                  <div className="item-name">{t.nome}</div>
                  <div className="item-meta">
                    {t.totalFlashcards} flashcard{t.totalFlashcards !== 1 ? 's' : ''}
                    {t.descricao && ` · ${t.descricao.substring(0, 60)}${t.descricao.length > 60 ? '...' : ''}`}
                  </div>
                </div>
              </div>
              <div className="item-row-right">
                <button
                  className="btn btn-success btn-sm"
                  onClick={e => { e.stopPropagation(); navigate(`/estudo/topico/${t.id}`); }}
                  disabled={t.totalFlashcards === 0}
                  title={t.totalFlashcards === 0 ? 'Sem flashcards' : 'Estudar tópico'}
                >
                  ▶ Estudar
                </button>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={e => openEditar(t, e)} title="Editar">✏</button>
                <button className="btn btn-danger btn-sm btn-icon" onClick={e => openExcluir(t, e)} title="Excluir">🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Modal
        isOpen={modal === 'criar' || modal === 'editar'}
        onClose={() => setModal(null)}
        title={modal === 'criar' ? 'Novo Tópico' : 'Editar Tópico'}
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
            <label className="form-label">Nome *</label>
            <input className="form-control" value={form.nome}
              onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
              placeholder="Ex: Álgebra, Células, Segunda Guerra..." required />
          </div>
          <div className="form-group">
            <label className="form-label">Descrição</label>
            <textarea className="form-control" value={form.descricao}
              onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
              placeholder="Breve descrição (opcional)" rows={3} />
          </div>
        </form>
      </Modal>

      {/* Modal Excluir */}
      <Modal
        isOpen={modal === 'excluir'}
        onClose={() => setModal(null)}
        title="Excluir Tópico"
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
          ⚠️ Excluir o tópico <strong>"{selected?.nome}"</strong>? Todos os flashcards vinculados serão removidos.
        </div>
      </Modal>
    </div>
  );
}
