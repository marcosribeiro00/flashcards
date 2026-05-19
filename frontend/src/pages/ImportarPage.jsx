import { useState, useRef } from 'react';
import { disciplinasApi, importExportApi } from '../services/api';
import { useToast } from '../services/ToastContext';

export default function ImportarPage() {
  const [disciplinas, setDisciplinas] = useState([]);
  const [loadingDisciplinas, setLoadingDisciplinas] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [sobrescrever, setSobrescrever] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [dragover, setDragover] = useState(false);
  const fileRef = useRef();
  const { addToast } = useToast();

  const loadDisciplinas = async () => {
    setLoadingDisciplinas(true);
    try {
      const res = await disciplinasApi.listar();
      setDisciplinas(res.data);
    } catch { addToast('Erro ao carregar disciplinas', 'danger'); }
    finally { setLoadingDisciplinas(false); }
  };

  // Load disciplines on mount
  useState(() => { loadDisciplinas(); });

  const handleExportarTudo = async () => {
    try {
      const res = await importExportApi.exportarTudo();
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flashcards-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('Backup exportado com sucesso!');
    } catch { addToast('Erro ao exportar', 'danger'); }
  };

  const handleExportarDisciplina = async (d) => {
    try {
      const res = await importExportApi.exportarDisciplina(d.id);
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${d.nome.toLowerCase().replace(/\s+/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast(`"${d.nome}" exportada!`);
    } catch { addToast('Erro ao exportar', 'danger'); }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.name.endsWith('.json')) {
      addToast('Apenas arquivos JSON são suportados', 'danger');
      return;
    }
    setSelectedFile(file);
    setImportResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragover(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleImport = async () => {
    if (!selectedFile) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await importExportApi.importar(selectedFile, sobrescrever);
      setImportResult(res.data);
      if (res.data.erros?.length === 0) {
        addToast(`Importado! ${res.data.disciplinasImportadas} disciplinas, ${res.data.flashcardsImportados} flashcards`);
      } else {
        addToast('Importação concluída com avisos', 'warning');
      }
      setSelectedFile(null);
      loadDisciplinas();
    } catch (err) {
      addToast(err.response?.data?.message || 'Erro ao importar arquivo', 'danger');
    } finally { setImporting(false); }
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: '800' }}>Importar e Exportar</h1>
        <p style={{ color: 'var(--ink-faint)', fontSize: '14px', marginTop: '4px' }}>
          Faça backup dos seus flashcards ou restaure a partir de um arquivo JSON.
        </p>
      </div>

      <div className="grid-2" style={{ gap: '24px' }}>
        {/* EXPORTAR */}
        <div>
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700' }}>
                📤 Exportar
              </h2>
            </div>
            <div className="card-body">
              <p style={{ fontSize: '14px', color: 'var(--ink-faint)', marginBottom: '20px' }}>
                Baixe seus dados em formato JSON para fazer backup ou compartilhar.
              </p>

              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: '12px' }}
                onClick={handleExportarTudo}>
                ⬇ Exportar Tudo (Backup Completo)
              </button>

              <div style={{ borderTop: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)', paddingTop: '16px', marginTop: '8px' }}>
                <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink-muted)', marginBottom: '12px',
                  textTransform: 'uppercase', letterSpacing: '0.5px' }}>Exportar por disciplina</p>

                {loadingDisciplinas ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--ink-faint)' }}>Carregando...</div>
                ) : disciplinas.length === 0 ? (
                  <p style={{ fontSize: '13px', color: 'var(--ink-faint)', textAlign: 'center', padding: '16px' }}>
                    Nenhuma disciplina cadastrada
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                    {disciplinas.map(d => (
                      <div key={d.id} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 12px', background: 'var(--paper-warm)',
                        borderRadius: 'var(--radius-sm)', gap: '12px'
                      }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: '600', fontSize: '14px', overflow: 'hidden',
                            textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.nome}</div>
                          <div style={{ fontSize: '11px', color: 'var(--ink-faint)' }}>
                            {d.totalTopicos} tópicos · {d.totalFlashcards} cards
                          </div>
                        </div>
                        <button className="btn btn-ghost btn-sm" style={{ flexShrink: 0 }}
                          onClick={() => handleExportarDisciplina(d)}>
                          ⬇ Baixar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* IMPORTAR */}
        <div>
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700' }}>
                📥 Importar
              </h2>
            </div>
            <div className="card-body">
              <p style={{ fontSize: '14px', color: 'var(--ink-faint)', marginBottom: '20px' }}>
                Restaure flashcards a partir de um arquivo JSON exportado anteriormente.
              </p>

              {/* Upload zone */}
              <div
                className={`upload-zone ${dragover ? 'dragover' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragover(true); }}
                onDragLeave={() => setDragover(false)}
                onDrop={handleDrop}
              >
                <div className="upload-icon">{selectedFile ? '✅' : '📁'}</div>
                <div className="upload-text">
                  {selectedFile ? selectedFile.name : 'Clique ou arraste o arquivo JSON aqui'}
                </div>
                <div className="upload-hint">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                    : 'Suporte para arquivos .json até 10MB'}
                </div>
              </div>
              <input
                ref={fileRef} type="file" accept=".json" style={{ display: 'none' }}
                onChange={e => handleFileSelect(e.target.files[0])}
              />

              {selectedFile && (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '8px' }}
                  onClick={() => setSelectedFile(null)}
                >
                  ✕ Remover arquivo
                </button>
              )}

              {/* Options */}
              <div style={{ marginTop: '16px', padding: '12px', background: 'var(--paper-warm)',
                borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="sobrescrever"
                  checked={sobrescrever}
                  onChange={e => setSobrescrever(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--accent)', cursor: 'pointer' }}
                />
                <label htmlFor="sobrescrever" style={{ fontSize: '14px', cursor: 'pointer' }}>
                  Sobrescrever disciplinas existentes com o mesmo nome
                </label>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
                onClick={handleImport}
                disabled={!selectedFile || importing}
              >
                {importing ? '⏳ Importando...' : '⬆ Importar Arquivo'}
              </button>

              {/* Import result */}
              {importResult && (
                <div style={{ marginTop: '16px' }} className="fade-in">
                  <div className={`alert ${importResult.erros?.length === 0 ? 'alert-success' : 'alert-warning'}`}>
                    <div>
                      <strong>Importação concluída</strong>
                      <ul style={{ marginTop: '8px', paddingLeft: '16px', fontSize: '13px' }}>
                        <li>✓ {importResult.disciplinasImportadas} disciplinas importadas</li>
                        <li>✓ {importResult.topicosImportados} tópicos importados</li>
                        <li>✓ {importResult.flashcardsImportados} flashcards importados</li>
                      </ul>
                      {importResult.erros?.length > 0 && (
                        <div style={{ marginTop: '10px' }}>
                          <strong>Avisos:</strong>
                          <ul style={{ marginTop: '4px', paddingLeft: '16px' }}>
                            {importResult.erros.map((e, i) => <li key={i} style={{ fontSize: '12px' }}>{e}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Format reference */}
          <div className="card" style={{ marginTop: '16px' }}>
            <div className="card-header">
              <h3 style={{ fontSize: '14px', fontWeight: '700' }}>📋 Formato JSON esperado</h3>
            </div>
            <div className="card-body" style={{ padding: '16px' }}>
              <pre style={{
                background: 'var(--paper-warm)', padding: '14px', borderRadius: 'var(--radius-sm)',
                fontSize: '12px', overflowX: 'auto', color: 'var(--ink-muted)', lineHeight: '1.6'
              }}>
{`{
  "disciplina": "Matemática",
  "topicos": [
    {
      "nome": "Álgebra",
      "flashcards": [
        {
          "pergunta": "Quanto é 2+2?",
          "resposta": "4"
        }
      ]
    }
  ]
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
