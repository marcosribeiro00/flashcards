import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { disciplinasApi, importExportApi } from '../services/api';
import { useToast } from '../services/ToastContext';
import Modal from '../components/Modal';

export default function DisciplinasPage() {
  const [disciplinas, setDisciplinas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'criar' | 'editar' | 'excluir'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ nome: '', descricao: '' });
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const load = () => {
    disciplinasApi.listar().then(res => setDisciplinas(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCriar = () => { setForm({ nome: '', descricao: '' }); setSelected(null); setModal('criar'); };
  const openEditar = (d, e) => { e.stopPropagation(); setForm({ nome: d.nome, descricao: d.descricao || '' }); setSelected(d); setModal('editar'); };
  const openExcluir = (d, e) => { e.stopPropagation(); setSelected(d); setModal('excluir'); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'criar') {
        await disciplinasApi.criar(form);
        addToast('Disciplina criada!');
      } else {
        await disciplinasApi.atualizar(selected.id, form);
        addToast('Disciplina atualizada!');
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
      await disciplinasApi.excluir(selected.id);
      addToast('Disciplina excluída!', 'warning');
      setModal(null);
      load();
    } catch { addToast('Erro ao excluir', 'danger'); }
    finally { setSaving(false); }
  };

  const handleExportar = async (d, e) => {
    e.stopPropagation();
    try {
      const res = await importExportApi.exportarDisciplina(d.id);
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `${d.nome}.json`; a.click();
      URL.revokeObjectURL(url);
      addToast('Exportado com sucesso!');
    } catch { addToast('Erro ao exportar', 'danger'); }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '800' }}>Disciplinas</h1>
          <p style={{ color: 'var(--ink-faint)', fontSize: '14px', marginTop: '4px' }}>
            {disciplinas.length} disciplina{disciplinas.length !== 1 ? 's' : ''} cadastrada{disciplinas.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCriar}>
          + Nova Disciplina
        </button>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /> Carregando...</div>
      ) : disciplinas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h3>Nenhuma disciplina</h3>
          <p>Crie sua primeira disciplina para começar a organizar seus flashcards.</p>
          <button className="btn btn-primary" onClick={openCriar}>Criar Disciplina</button>
        </div>
      ) : (
        <div className="item-list">
          {disciplinas.map((d, i) => (
            <div key={d.id} className="item-row animate-in" style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => navigate(`/disciplinas/${d.id}`)}>
              <div className="item-row-left">
                <div className="item-icon">📚</div>
                <div className="item-info">
                  <div className="item-name">{d.nome}</div>
                  <div className="item-meta">
                    {d.totalTopicos} tópico{d.totalTopicos !== 1 ? 's' : ''} · {d.totalFlashcards} flashcard{d.totalFlashcards !== 1 ? 's' : ''}
                    {d.descricao && ` · ${d.descricao.substring(0, 50)}${d.descricao.length > 50 ? '...' : ''}`}
                  </div>
                </div>
              </div>
              <div className="item-row-right">
                <button
                  className="btn btn-success btn-sm"
                  onClick={e => { e.stopPropagation(); navigate(`/estudo/disciplina/${d.id}`); }}
                  disabled={d.totalFlashcards === 0}
                  title={d.totalFlashcards === 0 ? 'Sem flashcards para estudar' : 'Estudar'}
                >
                  ▶ Estudar
                </button>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={e => handleExportar(d, e)} title="Exportar">↓</button>
                <button className="btn btn-ghost btn-sm btn-icon" onClick={e => openEditar(d, e)} title="Editar">✏</button>
                <button className="btn btn-danger btn-sm btn-icon" onClick={e => openExcluir(d, e)} title="Excluir">🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Modal
        isOpen={modal === 'criar' || modal === 'editar'}
        onClose={() => setModal(null)}
        title={modal === 'criar' ? 'Nova Disciplina' : 'Editar Disciplina'}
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
              placeholder="Ex: Matemática, Biologia..." required />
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
        title="Excluir Disciplina"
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
          ⚠️ Tem certeza que deseja excluir a disciplina <strong>"{selected?.nome}"</strong>?
          Todos os tópicos e flashcards vinculados serão removidos permanentemente.
        </div>
      </Modal>
    </div>
  );
}
