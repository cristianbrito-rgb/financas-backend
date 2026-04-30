const mysql = require('mysql2/promise');

// Configurações do banco de dados - SUBSTITUA COM SUAS CREDENCIAIS
const dbConfig = {
  host: 'localhost',
  user: 'postgres',
  password: '12345',
  database: 'financas_db'
};

async function setupDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Criando tabela de usuários...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Criando tabela de categorias...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        nome VARCHAR(255) NOT NULL,
        tipo ENUM('receita', 'despesa') NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
      )
    `);

    console.log('Criando tabela de transações...');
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

    console.log('Criando tabela de investimentos...');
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

    console.log('✓ Banco de dados configurado com sucesso!');
    console.log('✓ Tabelas criadas: usuarios, categorias, transacoes, investimentos');
  } catch (error) {
    console.error('Erro ao configurar o banco de dados:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

setupDatabase();