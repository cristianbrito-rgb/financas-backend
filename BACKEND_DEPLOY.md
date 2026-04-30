# 🔧 Backend - Guia de Deployment

## 📦 Instalação Local

```bash
cd backend
npm install
```

## 🗄️ Banco de Dados

O backend espera um banco MySQL. Configure as variáveis de ambiente:

```bash
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=financas_db
DB_PORT=3306
NODE_ENV=development
```

## ▶️ Rodar Localmente

```bash
npm start
# ou para desenvolvimento
npm run dev
```

O servidor rodará em `http://localhost:3000`

## 🚀 Deploy no Render

### Passo 1: Criar repositório Git (se não tiver)

```bash
git init
git add .
git commit -m "Backend separado para Render"
git branch -M main
git remote add origin <URL_DO_REPOSITORIO>
git push -u origin main
```

### Passo 2: Conectar ao Render

1. Acesse https://dashboard.render.com/
2. Clique em "New" → "Web Service"
3. Selecione seu repositório
4. Configure:
   - **Name**: `financas-api`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Region**: Mais perto de seus usuários

### Passo 3: Variáveis de Ambiente

No dashboard do Render, vá para **Environment** e adicione:

```
NODE_ENV=production
DB_HOST=<seu-host-mysql>
DB_USER=<seu-usuario>
DB_PASSWORD=<sua-senha>
DB_NAME=financas_db
```

### Passo 4: Deploy

O Render fará deploy automaticamente quando você fizer push para `main`.

## 📡 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login de usuário

### Transações
- `GET /api/transactions/:userId` - Listar transações
- `POST /api/transactions` - Criar transação
- `PUT /api/transactions/:id` - Atualizar transação
- `DELETE /api/transactions/:id` - Deletar transação

### Categorias
- `GET /api/categories/:userId` - Listar categorias
- `POST /api/categories` - Criar categoria
- `DELETE /api/categories/:id` - Deletar categoria

## 🔗 Conectar com Frontend

O frontend no Netlify fará requisições para:
```
https://seu-backend.onrender.com/api
```

**Nota**: CORS está habilitado no backend para aceitar requisições de qualquer origem.

## 🔍 Logs

Para ver os logs de deploy:

```bash
# No Render Dashboard
# → Logs → Deploy Logs (para erros de build)
# → Logs → Runtime Logs (para erros durante execução)
```

## ⚠️ Troubleshooting

### Erro: "Cannot find module"
```bash
# Rodar localmente
npm install
node server.js
```

### Erro: "Variáveis de ambiente não configuradas"
- Verifique no Render Dashboard → Environment
- Certifique-se de que estão na seção correta

### Erro de Banco de Dados
- Confirme que MySQL está rodando
- Verifique as credenciais no `.env`

## 📝 Estrutura de Pastas

```
backend/
├── server.js           # Servidor Express principal
├── api.js              # Rotas e handlers da API
├── database.js         # Configuração do banco
├── setup-db.js         # Script para criar tabelas
├── package.json        # Dependências
├── render.yaml         # Configuração do Render
├── .env.example        # Exemplo de variáveis
└── README.md           # Este arquivo
```

## 🎯 Próximos Passos

1. Configure as variáveis de ambiente
2. Teste localmente com `npm start`
3. Faça push para seu repositório
4. Acesse o Render Dashboard para monitorar deploy

---

**Status**: ✅ Backend pronto para deploy em produção!
