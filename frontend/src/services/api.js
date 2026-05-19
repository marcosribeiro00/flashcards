/**
 * Camada de comunicação com a API REST.
 *
 * Usa exclusivamente a Fetch API nativa do browser — sem dependências
 * externas de terceiros — eliminando o vetor de supply-chain attack
 * que afetou o axios em março de 2026 (RAT via plain-crypto-js).
 */

const BASE_URL = '/api';

// ────────────────────────────────────────────────────────────
// Helper central — equivalente ao instance do axios
// ────────────────────────────────────────────────────────────
async function request(method, path, body = null, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, config);

  // Redirecionar para login em caso de token expirado/inválido
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    return;
  }

  // Para respostas sem corpo (204 No Content)
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Lança um objeto compatível com o padrão que os componentes já esperam
    const error = new Error(data?.message || `HTTP ${response.status}`);
    error.response = { data, status: response.status };
    throw error;
  }

  return { data };
}

// Helper para upload de arquivo (multipart/form-data)
async function upload(path, formData, params = '') {
  const token = localStorage.getItem('token');

  const response = await fetch(`${BASE_URL}${path}${params}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,   // sem Content-Type: o browser define o boundary correto
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    return;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || `HTTP ${response.status}`);
    error.response = { data, status: response.status };
    throw error;
  }

  return { data };
}

// Helper para download de arquivo (blob)
async function download(path) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  return { data: await response.blob() };
}

// ────────────────────────────────────────────────────────────
// Auth
// ────────────────────────────────────────────────────────────
export const authApi = {
  login:    (data) => request('POST', '/auth/login',    data),
  register: (data) => request('POST', '/auth/register', data),
};

// ────────────────────────────────────────────────────────────
// Disciplinas
// ────────────────────────────────────────────────────────────
export const disciplinasApi = {
  listar:       ()        => request('GET',    '/disciplinas'),
  buscarPorId:  (id)      => request('GET',    `/disciplinas/${id}`),
  detalhes:     (id)      => request('GET',    `/disciplinas/${id}/detalhes`),
  criar:        (data)    => request('POST',   '/disciplinas',    data),
  atualizar:    (id, data)=> request('PUT',    `/disciplinas/${id}`, data),
  excluir:      (id)      => request('DELETE', `/disciplinas/${id}`),
  buscar:       (termo)   => request('GET',    `/disciplinas/buscar?termo=${encodeURIComponent(termo)}`),
};

// ────────────────────────────────────────────────────────────
// Tópicos
// ────────────────────────────────────────────────────────────
export const topicosApi = {
  listarPorDisciplina: (dId)      => request('GET',    `/topicos/disciplina/${dId}`),
  buscarPorId:         (id)       => request('GET',    `/topicos/${id}`),
  detalhes:            (id)       => request('GET',    `/topicos/${id}/detalhes`),
  criar:               (data)     => request('POST',   '/topicos',    data),
  atualizar:           (id, data) => request('PUT',    `/topicos/${id}`, data),
  excluir:             (id)       => request('DELETE', `/topicos/${id}`),
};

// ────────────────────────────────────────────────────────────
// Flashcards
// ────────────────────────────────────────────────────────────
export const flashcardsApi = {
  listarPorTopico:        (tId) => request('GET',    `/flashcards/topico/${tId}`),
  criar:                  (data)     => request('POST',   '/flashcards',    data),
  atualizar:              (id, data) => request('PUT',    `/flashcards/${id}`, data),
  excluir:                (id)       => request('DELETE', `/flashcards/${id}`),
  estudarPorDisciplina:   (id)       => request('GET',    `/flashcards/estudo/disciplina/${id}`),
  estudarPorTopico:       (id)       => request('GET',    `/flashcards/estudo/topico/${id}`),
};

// ────────────────────────────────────────────────────────────
// Importação / Exportação
// ────────────────────────────────────────────────────────────
export const importExportApi = {
  exportarDisciplina: (id)                    => download(`/export/disciplina/${id}`),
  exportarTudo:       ()                       => download('/export/all'),
  importar:           (file, sobrescrever = false) => {
    const formData = new FormData();
    formData.append('file', file);
    return upload(`/import`, formData, `?sobrescrever=${sobrescrever}`);
  },
};

// ────────────────────────────────────────────────────────────
// Busca global
// ────────────────────────────────────────────────────────────
export const searchApi = {
  buscar: (termo) => request('GET', `/buscar?termo=${encodeURIComponent(termo)}`),
};
