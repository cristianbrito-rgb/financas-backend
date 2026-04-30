const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
// Frontend é servido separadamente no Netlify
// app.use(express.static(path.join(__dirname)));

// Configurações do banco de dados - VARIÁVEIS DE AMBIENTE
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'financas_db',
  port: process.env.DB_PORT || 3306,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

// Verificar se as variáveis obrigatórias estão configuradas
if (process.env.NODE_ENV === 'production') {
  const requiredVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
  const missingVars = requiredVars.filter(varName => !process.env[varName] || process.env[varName].includes('SEU_'));

  if (missingVars.length > 0) {
    console.error('❌ ERRO: Variáveis de ambiente obrigatórias não configuradas:');
    missingVars.forEach(varName => console.error(`   - ${varName}`));
    console.error('📝 Configure essas variáveis no painel do Render (Environment)');
    console.error('🔗 https://dashboard.render.com/');
    process.exit(1);
  }
}

let connection;

// Função para conectar ao banco
async function connectDB() {
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Conectado ao banco de dados!');

    // Criar tabelas se não existirem (para produção)
    if (process.env.NODE_ENV === 'production') {
      await createTablesIfNotExist();
    }
  } catch (error) {
    console.error('Erro ao conectar ao banco:', error);
    setTimeout(connectDB, 5000);
  }
}

// Função para criar tabelas automaticamente (útil para produção)
async function createTablesIfNotExist() {
  try {
    console.log('Verificando/criando tabelas...');

    // Usuários
    await connection.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Categorias
    await connection.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        nome VARCHAR(255) NOT NULL,
        tipo ENUM('receita', 'despesa') NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
      )
    `);

    // Transações
    await connection.query(`
      CREATE TABLE IF NOT EXISTS transacoes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        tipo ENUM('receita', 'despesa') NOT NULL,
        valor DECIMAL(15,2) NOT NULL,
        descricao TEXT,
        data DATE NOT NULL,
        categoria_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
        INDEX idx_usuario (usuario_id),
        INDEX idx_data (data)
      )
    `);

    // Investimentos
    await connection.query(`
      CREATE TABLE IF NOT EXISTS investimentos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        tipo VARCHAR(50) NOT NULL,
        nome VARCHAR(255) NOT NULL,
        symbol VARCHAR(20),
        broker VARCHAR(100),
        valor_investido DECIMAL(15,2) NOT NULL,
        quantity DECIMAL(15,8),
        current_price_usd DECIMAL(15,8),
        rendimento DECIMAL(15,2),
        data DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        INDEX idx_usuario (usuario_id),
        INDEX idx_data (data)
      )
    `);

    console.log('Tabelas verificadas/criadas com sucesso!');
  } catch (error) {
    console.error('Erro ao criar tabelas:', error);
  }
}

// === AUTENTICAÇÃO ===
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' });
  }

  try {
    const [existing] = await connection.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Usuário já existe' });
    }

    const [result] = await connection.query(
      'INSERT INTO usuarios (email, password, created_at) VALUES (?, ?, NOW())',
      [email, password]
    );

    // Criar categorias padrão para o novo usuário
    const defaultCategories = [
      { usuario_id: result.insertId, nome: 'Alimentação', tipo: 'despesa' },
      { usuario_id: result.insertId, nome: 'Transporte', tipo: 'despesa' },
      { usuario_id: result.insertId, nome: 'Saúde', tipo: 'despesa' },
      { usuario_id: result.insertId, nome: 'Lazer', tipo: 'despesa' },
      { usuario_id: result.insertId, nome: 'Trabalho', tipo: 'receita' },
      { usuario_id: result.insertId, nome: 'Investimento', tipo: 'receita' }
    ];

    for (const cat of defaultCategories) {
      await connection.query(
        'INSERT INTO categorias (usuario_id, nome, tipo) VALUES (?, ?, ?)',
        [cat.usuario_id, cat.nome, cat.tipo]
      );
    }

    res.json({ id: result.insertId, email });
  } catch (error) {
    console.error('Erro ao registrar:', error);
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' });
  }

  try {
    const [users] = await connection.query(
      'SELECT id, email FROM usuarios WHERE email = ? AND password = ?',
      [email, password]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const user = users[0];
    res.json({ id: user.id, email: user.email });
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

// === TRANSAÇÕES ===
app.get('/api/transactions/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const [transactions] = await connection.query(
      `SELECT t.*, c.nome as categoria 
       FROM transacoes t 
       LEFT JOIN categorias c ON t.categoria_id = c.id 
       WHERE t.usuario_id = ? 
       ORDER BY t.data DESC`,
      [userId]
    );
    res.json(transactions);
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
    res.status(500).json({ error: 'Erro ao buscar transações' });
  }
});

app.post('/api/transactions', async (req, res) => {
  const { usuario_id, tipo, valor, descricao, data, categoria_id } = req.body;

  if (!usuario_id || !tipo || !valor || !data) {
    return res.status(400).json({ error: 'Campos obrigatórios faltando' });
  }

  try {
    const [result] = await connection.query(
      'INSERT INTO transacoes (usuario_id, tipo, valor, descricao, data, categoria_id) VALUES (?, ?, ?, ?, ?, ?)',
      [usuario_id, tipo, valor, descricao, data, categoria_id]
    );
    res.json({ id: result.insertId });
  } catch (error) {
    console.error('Erro ao adicionar transação:', error);
    res.status(500).json({ error: 'Erro ao adicionar transação' });
  }
});

app.put('/api/transactions/:id', async (req, res) => {
  const { id } = req.params;
  const { tipo, valor, descricao, data, categoria_id } = req.body;

  try {
    await connection.query(
      'UPDATE transacoes SET tipo = ?, valor = ?, descricao = ?, data = ?, categoria_id = ? WHERE id = ?',
      [tipo, valor, descricao, data, categoria_id, id]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar transação:', error);
    res.status(500).json({ error: 'Erro ao atualizar transação' });
  }
});

app.delete('/api/transactions/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await connection.query('DELETE FROM transacoes WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar transação:', error);
    res.status(500).json({ error: 'Erro ao deletar transação' });
  }
});

// === INVESTIMENTOS ===
app.get('/api/investments/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const [investments] = await connection.query(
      'SELECT * FROM investimentos WHERE usuario_id = ? ORDER BY data DESC',
      [userId]
    );
    res.json(investments);
  } catch (error) {
    console.error('Erro ao buscar investimentos:', error);
    res.status(500).json({ error: 'Erro ao buscar investimentos' });
  }
});

app.post('/api/investments', async (req, res) => {
  const { usuario_id, tipo, nome, valor_investido, rendimento, data, symbol, broker, quantity, current_price_usd } = req.body;

  if (!usuario_id || !tipo || !nome || !valor_investido || !data) {
    return res.status(400).json({ error: 'Campos obrigatórios faltando' });
  }

  try {
    const [result] = await connection.query(
      `INSERT INTO investimentos 
       (usuario_id, tipo, nome, valor_investido, rendimento, data, symbol, broker, quantity, current_price_usd) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [usuario_id, tipo, nome, valor_investido, rendimento, data, symbol, broker, quantity, current_price_usd]
    );
    res.json({ id: result.insertId });
  } catch (error) {
    console.error('Erro ao adicionar investimento:', error);
    res.status(500).json({ error: 'Erro ao adicionar investimento' });
  }
});

app.put('/api/investments/:id', async (req, res) => {
  const { id } = req.params;
  const { tipo, nome, valor_investido, rendimento, data, quantity, current_price_usd } = req.body;

  try {
    await connection.query(
      `UPDATE investimentos 
       SET tipo = ?, nome = ?, valor_investido = ?, rendimento = ?, data = ?, quantity = ?, current_price_usd = ? 
       WHERE id = ?`,
      [tipo, nome, valor_investido, rendimento, data, quantity, current_price_usd, id]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar investimento:', error);
    res.status(500).json({ error: 'Erro ao atualizar investimento' });
  }
});

app.delete('/api/investments/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await connection.query('DELETE FROM investimentos WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar investimento:', error);
    res.status(500).json({ error: 'Erro ao deletar investimento' });
  }
});

// === CATEGORIAS ===
app.get('/api/categories/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const [categories] = await connection.query(
      'SELECT * FROM categorias WHERE usuario_id = ? ORDER BY nome',
      [userId]
    );
    res.json(categories);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

app.post('/api/categories', async (req, res) => {
  const { usuario_id, nome, tipo } = req.body;

  if (!usuario_id || !nome || !tipo) {
    return res.status(400).json({ error: 'Campos obrigatórios faltando' });
  }

  try {
    const [result] = await connection.query(
      'INSERT INTO categorias (usuario_id, nome, tipo) VALUES (?, ?, ?)',
      [usuario_id, nome, tipo]
    );
    res.json({ id: result.insertId });
  } catch (error) {
    console.error('Erro ao adicionar categoria:', error);
    res.status(500).json({ error: 'Erro ao adicionar categoria' });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await connection.query('DELETE FROM categorias WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar categoria:', error);
    res.status(500).json({ error: 'Erro ao deletar categoria' });
  }
});

// === INICIAR SERVIDOR ===
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    if (process.env.NODE_ENV === 'production') {
      console.log('Ambiente de produção detectado');
    }
  });
}).catch(error => {
  console.error('Erro ao iniciar servidor:', error);
  process.exit(1);
});