# Financify Pro - Aplicação de Finanças Pessoais

Aplicação web completa para gerenciar finanças pessoais com sincronização em banco de dados MySQL, permitindo acesso de qualquer dispositivo/navegador.

## 🚀 Características

- ✅ Autenticação de usuários com banco de dados
- ✅ Sincronização em tempo real entre dispositivos
- ✅ Gestão de transações (receitas e despesas)
- ✅ Gestão de investimentos (criptos, ações, etc)
- ✅ Categorização de transações
- ✅ Dashboard com gráficos e estatísticas
- ✅ Atualização de preços em tempo real (BTC, criptos)
- ✅ Acessível de qualquer navegador/celular
- ✅ Responsivo para mobile

## 📋 Pré-requisitos

- Node.js 14+ instalado
- MySQL 5.7+ instalado e rodando
- DBeaver (opcional, para gerenciar o banco)

## ⚙️ Configuração Inicial

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar banco de dados

Abra o arquivo `server.js` e substitua as credenciais:

```javascript
const dbConfig = {
  host: 'SEU_HOST_AQUI',      // Ex: 'localhost'
  user: 'SEU_USUARIO_AQUI',   // Ex: 'root'
  password: 'SUA_SENHA_AQUI', // Ex: 'password'
  database: 'financas_db'
};
```

Também edite `js/setup-db.js` com as mesmas credenciais.

### 3. Criar banco de dados

```bash
# Primeiro, crie o banco manualmente no MySQL:
# CREATE DATABASE financas_db;

# Depois execute o script de setup:
npm run setup-db
```

### 4. Iniciar o servidor

```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

## 📱 Usando a Aplicação

1. Acesse `http://localhost:3000` no navegador
2. Crie uma conta (email e senha)
3. Faça login
4. Use de qualquer navegador/celular com acesso ao servidor

## 📊 Estrutura de Dados

### Tabelas do Banco

#### Usuários
- `id` - ID único
- `email` - Email de login (único)
- `password` - Senha
- `created_at` - Data de criação

#### Categorias
- `id` - ID único
- `usuario_id` - ID do usuário
- `nome` - Nome da categoria
- `tipo` - 'receita' ou 'despesa'

#### Transações
- `id` - ID único
- `usuario_id` - ID do usuário
- `tipo` - 'receita' ou 'despesa'
- `valor` - Valor da transação
- `descricao` - Descrição
- `data` - Data da transação
- `categoria_id` - ID da categoria
- `created_at` - Data de criação

#### Investimentos
- `id` - ID único
- `usuario_id` - ID do usuário
- `tipo` - Tipo de investimento (BTC, Ações, etc)
- `nome` - Nome do investimento
- `symbol` - Símbolo (ex: BTC, PETR4)
- `broker` - Corretora/plataforma
- `valor_investido` - Valor investido em BRL
- `quantity` - Quantidade de ativos
- `current_price_usd` - Preço atual em USD
- `rendimento` - Rendimento obtido
- `data` - Data do investimento
- `created_at` - Data de criação

## 🔌 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Fazer login

### Transações
- `GET /api/transactions/:userId` - Listar transações
- `POST /api/transactions` - Criar transação
- `PUT /api/transactions/:id` - Atualizar transação
- `DELETE /api/transactions/:id` - Deletar transação

### Investimentos
- `GET /api/investments/:userId` - Listar investimentos
- `POST /api/investments` - Criar investimento
- `PUT /api/investments/:id` - Atualizar investimento
- `DELETE /api/investments/:id` - Deletar investimento

### Categorias
- `GET /api/categories/:userId` - Listar categorias
- `POST /api/categories` - Criar categoria
- `DELETE /api/categories/:id` - Deletar categoria

## 📁 Estrutura do Projeto

```
Financas/
├── server.js              # Servidor Express (backend)
├── index.html             # HTML principal
├── package.json           # Dependências
├── README.md              # Este arquivo
├── css/
│   ├── style.css
│   ├── main.css
│   ├── sidebar.css
│   └── components.css
├── js/
│   ├── api.js             # Cliente HTTP para APIs
│   ├── auth.js            # Autenticação com API
│   ├── state.js           # Gerenciamento de estado com API
│   ├── app.js             # Lógica principal
│   ├── ui.js              # Atualizações de UI
│   ├── utils.js           # Funções utilitárias
│   ├── charts.js          # Gráficos
│   ├── setup-db.js        # Script para criar tabelas
│   ├── database.js        # Cliente do banco (deprecated)
│   ├── services/
│   │   ├── priceService.js
│   │   └── receiptService.js
│   └── hooks/
│       └── usePrices.js
├── assets/
│   └── (imagens e recursos)
```

## 🔒 Notas de Segurança

⚠️ **IMPORTANTE**: Esta aplicação usa senhas em texto plano. Para produção:
- Implemente hash de senhas (bcrypt)
- Use HTTPS
- Implemente autenticação por token (JWT)
- Adicione validação de permissões
- Sanitize inputs

## 💡 Fluxo de Autenticação

1. **Registro**: Usuário insere email/senha → API cria usuário no banco → Categorias padrão são criadas
2. **Login**: Usuário insere credenciais → API valida no banco → sessionStorage armazena ID do usuário
3. **Sessão**: Dados carregados do servidor → Sincronizados em tempo real
4. **Logout**: Dados da sessão removidos → Usuário retorna ao login

## 🔄 Fluxo de Dados

```
Cliente (Frontend) ←→ Express Server ←→ MySQL Database
   app.js             server.js         financas_db
   state.js           routes            usuarios
   api.js             endpoints         transacoes
                                        investimentos
                                        categorias
```

## 🆘 Troubleshooting

### Erro: Servidor não conecta ao banco
```bash
# Verifique se MySQL está rodando:
# Windows: services.msc e procure MySQL
# Linux: sudo systemctl status mysql
# macOS: brew services list | grep mysql
```

### Erro 409 ao registrar
- O email já existe no banco
- Use um email diferente

### Erro 401 ao fazer login
- Verifique email e senha
- Certifique-se que o usuário foi registrado

### Dados não sincronizam
- Verifique se servidor está rodando (porta 3000)
- Verifique console do navegador (F12)
- Limpe cache: Ctrl+Shift+Del

### Transações não salvam
- Verifique se a categoria existe
- Confira formato da data (YYYY-MM-DD)
- Procure erros no console do servidor

## 📊 Exemplos de Uso

### 1. Registrar usuário
Acesse http://localhost:3000 e clique "Cadastre-se"

### 2. Adicionar transação
1. Faça login
2. Vá para "Transações"
3. Clique "Nova Transação"
4. Preencha: tipo, valor, descrição, data, categoria
5. Clique "Salvar"

### 3. Adicionar investimento
1. Vá para "Investimentos"
2. Clique "Novo Investimento"
3. Preencha: tipo (BTC, ação, etc), nome, valor investido, data
4. Clique "Salvar"

## 🎯 Próximos Passos Sugeridos

1. **Segurança**: Implementar JWT e hash de senhas
2. **Validação**: Adicionar mais validações server-side
3. **Relatórios**: Exportar transações para PDF/Excel
4. **Notificações**: Email de confirmação de transações
5. **Mobile App**: Converter para app nativo (React Native)

## 📝 Licença

ISC

## 🤝 Suporte

Dúvidas? Consulte os comentários no código dos arquivos principais.</content>
<parameter name="filePath">c:\Users\Mudar123\Desktop\Financas\README.md