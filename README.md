# ⚙️ e-manager API

API RESTful completa para controle de estoque e gestão de catálogo de produtos, desenvolvida como solução para o **Desafio 001 | Node.js - Code Challenges**.

A aplicação oferece operações completas de CRUD, paginação server-side, busca dinâmica, filtro por categoria, identificação de alertas de estoque baixo, ranking dos produtos mais caros, formatação monetária em Real brasileiro (BRL), internacionalização (`pt-BR` e `en-US`) e documentação interativa via OpenAPI 3.0 / Swagger UI.

---

## 🔗 Links Úteis

* **Documentação Interativa (Swagger UI):** `http://localhost:8000/docs` *(ou `[<URL_PRODUCAO>](https://e-manager-backend-a3uu.onrender.com/docs/)`)*
* **Especificação OpenAPI (JSON):** `http://localhost:8000/docs.json`
* **Health Check:** `http://localhost:8000/health`
* **Frontend (Repositório / Live Demo):** [e-manager Frontend](https://e-manager-tau.vercel.app)

---

## 🛠️ Tecnologias Utilizadas

* **Runtime & Linguagem:** Node.js (v20+) + TypeScript (`strict: true`, política estrita de **zero `any`**)
* **Framework Web:** Express
* **Banco de Dados & ODM:** MongoDB Atlas + Mongoose (com suporte a *Virtuals* e índices únicos)
* **Validação de Dados:** Zod (`body`, `query` e `params`)
* **Documentação:** Swagger UI (`swagger-ui-express` + OpenAPI 3.0)
* **Testes Automatizados:** Vitest + Supertest + `mongodb-memory-server`
* **Build & Execução:** `tsup` (compilação) e `tsx` (desenvolvimento e script de seed)
* **Qualidade de Código:** ESLint (`@typescript-eslint/no-explicit-any: "error"`)
* **Deploy:** Render (Web Service) + MongoDB Atlas

---

## ✅ Requisitos e Regras de Negócio Atendidos

### Requisitos Funcionais (RF)
* **RF1:** Criação de novos produtos no catálogo (`POST /products`).
* **RF2:** Consulta detalhada de um produto por identificador (`GET /products/:id`).
* **RF3:** Atualização completa de dados de um produto (`PUT /products/:id`).
* **RF4:** Remoção de produtos (`DELETE /products/:id`).
* **RF5:** Listagem de produtos com paginação server-side (`GET /products?page=1&limit=10`).
* **RF6:** Pesquisa de produtos por nome ou código SKU (`GET /products?search=...`).
* **RF7:** Filtragem de produtos por categoria (`GET /products?category=...`).
* **RF8:** Listagem dedicada e filtragem de produtos com estoque baixo (`GET /products/low-stock` e `GET /products?lowStock=true`).
* **Extra:** Endpoint dedicado para ranking dos 10 produtos mais caros (`GET /products/most-expensive`).

### Regras de Negócio (RN)
* **RN1 (Formatação BRL):** O campo `price` é armazenado como número positivo e exposto juntamente com o campo virtual `formattedPrice` formatado no padrão Real brasileiro (`R$ 3.747,10`).
* **RN2 & RN6 (Unicidade de SKU):** Todo produto possui um código `sku` único, normalizado (`trim` e letras maiúsculas). Tentativas de cadastro ou edição com SKU duplicado retornam HTTP `409 Conflict` com mensagem traduzida.
* **RN3 (Preço Positivo):** O preço deve ser estritamente maior que zero (`price > 0`).
* **RN4 (Estoque Inteiro):** A quantidade em estoque (`quantity`) deve ser um número inteiro maior ou igual a zero (`>= 0`).
* **RN5 (Alerta de Estoque Baixo):** Identificado automaticamente quando `quantity <= minStock` (sendo `minStock` um inteiro `>= 0`, padrão `5`), refletido no campo virtual booleano `isLowStock` e nos filtros de baixo estoque.

### Requisitos Não Funcionais (RNF)
* **RNF1–RNF3:** Construído em Node.js, Express e TypeScript sem uso de `any`, `@ts-ignore` ou `@ts-expect-error`.
* **RNF4–RNF5:** Persistência em nuvem no MongoDB Atlas modelada com Mongoose.
* **RNF6:** Documentação OpenAPI 3.0 servida via Swagger UI em `/docs`.
* **RNF7:** Pronto para deploy contínuo no Render.
* **RNF14 (Internacionalização):** Suporte nativo a **Português (`pt-br`)** e **Inglês (`en-us`)** via header `Accept-Language` ou query parameter `?lang=en-us`, traduzindo mensagens de erro, validações e conflitos.

---

## 📡 Endpoints da API

| Método | Rota | Descrição | Status de Sucesso |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Verifica a disponibilidade da API (Health Check) | `200 OK` |
| `GET` | `/docs` | Interface interativa do Swagger UI | `200 OK` |
| `GET` | `/docs.json` | Especificação OpenAPI 3.0 em formato JSON | `200 OK` |
| `POST` | `/products` | Cadastra um novo produto | `201 Created` |
| `GET` | `/products` | Lista produtos paginados (`page`, `limit`, `search`, `category`, `lowStock`) | `200 OK` |
| `GET` | `/products/low-stock` | Lista produtos com estoque baixo (`quantity <= minStock`) | `200 OK` |
| `GET` | `/products/most-expensive` | Retorna os 10 produtos mais caros ordenados por preço (`?limit=10`) | `200 OK` |
| `GET` | `/products/:id` | Busca um produto pelo seu ObjectId | `200 OK` |
| `PUT` | `/products/:id` | Atualiza os dados de um produto existente | `200 OK` |
| `DELETE` | `/products/:id` | Remove um produto do catálogo | `204 No Content` |

### Exemplo de Payload (`POST /products` e `PUT /products/:id`)

```json
{
  "sku": "KB-MECH-01",
  "name": "Teclado Mecânico RGB",
  "category": "Periféricos",
  "price": 129.9,
  "quantity": 12,
  "minStock": 5
}
```

### Exemplo de Resposta (`201 Created` / `200 OK`)

```json
{
  "_id": "6b21de4287a89f83434371f1",
  "id": "6b21de4287a89f83434371f1",
  "sku": "KB-MECH-01",
  "name": "Teclado Mecânico RGB",
  "category": "Periféricos",
  "price": 129.9,
  "formattedPrice": "R$ 129,90",
  "quantity": 12,
  "minStock": 5,
  "isLowStock": false,
  "createdAt": "2026-12-15T21:29:38.885Z",
  "updatedAt": "2026-12-15T21:29:38.885Z"
}
```

---

## 🌐 Internacionalização (i18n)

Todas as respostas de erro seguem o contrato padronizado `{ message, code, details? }` e são traduzidas automaticamente conforme a preferência do cliente:

1. **Via Query Parameter (maior prioridade):** `?lang=en-us` ou `?lang=pt-br`
2. **Via Header HTTP:** `Accept-Language: en-US` ou `Accept-Language: pt-BR` (padrão)

---

## 🚀 Como Executar Localmente

### 1. Pré-requisitos
* **Node.js** (v20 ou superior)
* Uma instância do **MongoDB** (local ou cluster gratuito no **MongoDB Atlas**)

### 2. Instalação
Clone o repositório e instale as dependências:

```bash
git clone <url-do-seu-repositorio-backend>
cd e-manager-backend
npm install
```

### 3. Variáveis de Ambiente
Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais:

```bash
cp .env.example .env
```

```env
PORT=8000
MONGODB_URI=mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/e-manager?retryWrites=true&w=majority
CORS_ORIGIN=http://localhost:3000
```

### 4. Popular o Banco de Dados (Seed)
O projeto inclui um script de seed que popula o banco com **200 produtos de informática** distribuídos entre *Periféricos*, *Hardware*, *Monitores*, *Armazenamento*, *Redes* e *Acessórios* (incluindo itens em estoque baixo para testes):

```bash
npm run seed
```

### 5. Rodar a Aplicação

```bash
# Modo desenvolvimento (hot-reload com tsx)
npm run dev

# Build de produção (compila para dist/ via tsup)
npm run build

# Executar build de produção
npm start
```

Após iniciar, acesse:
* **API:** `http://localhost:8000/products`
* **Swagger UI:** `http://localhost:8000/docs/`

---

## 🧪 Testes e Qualidade de Código

Os testes de integração utilizam **Vitest**, **Supertest** e **`mongodb-memory-server`**, garantindo isolamento total sem depender do banco de produção.

```bash
# Executar suíte de testes
npm test

# Verificação estrita de tipos TypeScript
npx tsc --noEmit

# Verificação de lint (zero warnings / zero any)
npm run lint
```

---

## ☁️ Arquitetura de Deploy (Render + MongoDB Atlas)

* **Banco de Dados (MongoDB Atlas):** Cluster M0 hospedado na nuvem com acesso liberado para o servidor da API e índices únicos configurados no campo `sku`.
* **API Web Service (Render):**
  * **Build Command:** `npm install && npm run build`
  * **Start Command:** `npm start`
  * **Variáveis de Ambiente:** `MONGODB_URI`, `CORS_ORIGIN` (URL do frontend na Vercel) e `PORT`.

---

## 📂 Estrutura de Pastas

```text
├── src/
│   ├── config/          # Validação de env (Zod), conexão MongoDB Atlas e spec OpenAPI (Swagger)
│   ├── controllers/     # Camada HTTP (recebe requisições e formata respostas)
│   ├── database/        # Script de seed (200 produtos de informática)
│   ├── i18n/            # Dicionários tipados de tradução (pt-br.ts e en-us.ts)
│   ├── middlewares/     # Validação Zod, detecção de idioma (localeMiddleware) e errorHandler global
│   ├── models/          # Schemas, índices e virtuals do Mongoose
│   ├── routes/          # Definição das rotas Express
│   ├── schemas/         # Schemas de validação Zod (body, query, params)
│   ├── services/        # Regras de negócio, paginação, filtros e ordenação
│   ├── types/           # Tipos e interfaces TypeScript estritas
│   ├── utils/           # Classe AppError e utilitários compartilhados
│   ├── app.ts           # Configuração da instância Express e middlewares
│   └── server.ts        # Inicialização do servidor e conexão com o banco
├── tests/               # Testes de integração (Vitest + Supertest + mongodb-memory-server)
├── GEMINI.md            # Contexto arquitetural e regras estritas para agentes de IA
└── package.json
```
