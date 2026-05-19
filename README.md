# ⚡ FlashCards — Sistema de Estudo

Sistema completo de flashcards com backend em **Java Spring Boot**, banco **PostgreSQL** e frontend em **React**.

---

## 🚀 Início Rápido com Docker

### Pré-requisitos
- Docker e Docker Compose instalados

### Subir tudo com um comando

```bash
docker-compose up --build
```

Acesse:
- **Frontend:** http://localhost:3000
- **API (Swagger):** http://localhost:8080/swagger-ui.html
- **PostgreSQL:** localhost:5432

---

## 🛠 Desenvolvimento Local

### Backend (Java 17 + Maven)

```bash
cd backend

# Configure o banco de dados PostgreSQL local
# Crie um banco chamado "flashcards"

# Execute
mvn spring-boot:run
```

Variáveis de ambiente necessárias:
```
DB_URL=jdbc:postgresql://localhost:5432/flashcards
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=flashcards-super-secret-key-2024-must-be-at-least-256-bits-long
```

### Frontend (Node 18+)

```bash
cd frontend
npm install
npm run dev
```

Acesse: http://localhost:3000

---

## 📁 Estrutura do Projeto

```
flashcards/
├── backend/
│   ├── src/main/java/com/flashcards/
│   │   ├── config/          # JWT, Security, CORS
│   │   ├── controller/      # REST Controllers
│   │   ├── dto/             # Data Transfer Objects
│   │   ├── entity/          # Entidades JPA
│   │   ├── exception/       # Handlers de exceção
│   │   ├── repository/      # Spring Data JPA
│   │   └── service/         # Regras de negócio
│   └── src/main/resources/
│       └── db/migration/    # Scripts Flyway
├── frontend/
│   └── src/
│       ├── components/      # Componentes reutilizáveis
│       ├── pages/           # Páginas
│       ├── services/        # API + Contextos
│       └── styles/          # CSS global
└── docker-compose.yml
```

---

## 🔌 Endpoints da API

### Autenticação
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/register` | Registrar usuário |
| POST | `/api/auth/login` | Login |

### Disciplinas
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/disciplinas` | Listar disciplinas |
| GET | `/api/disciplinas/{id}` | Buscar por ID |
| POST | `/api/disciplinas` | Criar disciplina |
| PUT | `/api/disciplinas/{id}` | Atualizar disciplina |
| DELETE | `/api/disciplinas/{id}` | Excluir disciplina |

### Tópicos
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/topicos/disciplina/{id}` | Listar tópicos |
| POST | `/api/topicos` | Criar tópico |
| PUT | `/api/topicos/{id}` | Atualizar tópico |
| DELETE | `/api/topicos/{id}` | Excluir tópico |

### Flashcards
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/flashcards/topico/{id}` | Listar flashcards |
| POST | `/api/flashcards` | Criar flashcard |
| PUT | `/api/flashcards/{id}` | Atualizar flashcard |
| DELETE | `/api/flashcards/{id}` | Excluir flashcard |
| GET | `/api/flashcards/estudo/disciplina/{id}` | Estudar por disciplina |
| GET | `/api/flashcards/estudo/topico/{id}` | Estudar por tópico |

### Importação e Exportação
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/export/disciplina/{id}` | Exportar disciplina |
| GET | `/api/export/all` | Exportar tudo |
| POST | `/api/import` | Importar arquivo JSON |

### Busca
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/buscar?termo=` | Busca global |

---

## 🧪 Testes

```bash
cd backend
mvn test
```

---

## 📦 Formato de Importação/Exportação

### Disciplina única
```json
{
  "disciplina": "Matemática",
  "descricao": "Disciplina de Matemática do Ensino Médio",
  "topicos": [
    {
      "nome": "Álgebra",
      "flashcards": [
        {
          "pergunta": "Quanto é 2 + 2?",
          "resposta": "4"
        }
      ]
    }
  ]
}
```

### Múltiplas disciplinas
```json
{
  "disciplinas": [
    { "disciplina": "Matemática", "topicos": [...] },
    { "disciplina": "Biologia", "topicos": [...] }
  ]
}
```

---

## ⚙️ Tecnologias

### Backend
- Java 17
- Spring Boot 3.2
- Spring Data JPA
- Spring Security + JWT
- PostgreSQL
- Flyway (migrations)
- Springdoc OpenAPI (Swagger)
- Lombok

### Frontend
- React 18
- React Router v6
- Axios
- Vite

### Infraestrutura
- Docker + Docker Compose
- Nginx (servir frontend + proxy para backend)

---

## 🔑 Autenticação

Todos os endpoints (exceto `/api/auth/**`) requerem JWT.

Adicione o header:
```
Authorization: Bearer <seu-token>
```

O token é retornado ao fazer login ou cadastro.

---

## 🌙 Funcionalidades

- ✅ Hierarquia: Disciplinas → Tópicos → Flashcards
- ✅ CRUD completo para cada nível
- ✅ Sistema de estudo com animação flip 3D
- ✅ Flashcards embaralhados na sessão de estudo
- ✅ Navegação por teclado (espaço, ←, →)
- ✅ Exportação JSON por disciplina ou tudo
- ✅ Importação com validação e controle de duplicidade
- ✅ Busca global
- ✅ Modo escuro
- ✅ Autenticação JWT
- ✅ Interface responsiva (mobile e desktop)
- ✅ Swagger/OpenAPI
- ✅ Migrations com Flyway
- ✅ Docker Compose
- ✅ Testes unitários
