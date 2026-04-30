// Configurações do banco de dados - Substitua com suas credenciais
const dbConfig = {
  host: 'SEU_HOST_AQUI', // Ex: 'localhost'
  user: 'SEU_USUARIO_AQUI', // Ex: 'root'
  password: 'SUA_SENHA_AQUI', // Ex: 'password'
  database: 'financas_db' // Nome do banco de dados
};

const mysql = require('mysql2');

// Criar pool de conexões
const pool = mysql.createPool(dbConfig);
const promisePool = pool.promise();

// Funções para transações
async function addTransaction(usuarioId, tipo, valor, descricao, data, categoriaId) {
  try {
    const [result] = await promisePool.query('INSERT INTO transacoes (usuario_id, tipo, valor, descricao, data, categoria_id) VALUES (?, ?, ?, ?, ?, ?)', [usuarioId, tipo, valor, descricao, data, categoriaId]);
    return result.insertId;
  } catch (error) {
    console.error('Erro ao adicionar transação:', error);
    return null;
  }
}

async function getTransactions(usuarioId) {
  try {
    const [rows] = await promisePool.query('SELECT * FROM transacoes WHERE usuario_id = ?', [usuarioId]);
    return rows;
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
    return [];
  }
}

// Funções para investimentos
async function addInvestment(usuarioId, nome, valorInvestido, rendimento, data) {
  try {
    const [result] = await promisePool.query('INSERT INTO investimentos (usuario_id, nome, valor_investido, rendimento, data) VALUES (?, ?, ?, ?, ?)', [usuarioId, nome, valorInvestido, rendimento, data]);
    return result.insertId;
  } catch (error) {
    console.error('Erro ao adicionar investimento:', error);
    return null;
  }
}

async function getInvestments(usuarioId) {
  try {
    const [rows] = await promisePool.query('SELECT * FROM investimentos WHERE usuario_id = ?', [usuarioId]);
    return rows;
  } catch (error) {
    console.error('Erro ao buscar investimentos:', error);
    return [];
  }
}

// Funções para categorias
async function addCategory(nome, tipo) {
  try {
    const [result] = await promisePool.query('INSERT INTO categorias (nome, tipo) VALUES (?, ?)', [nome, tipo]);
    return result.insertId;
  } catch (error) {
    console.error('Erro ao adicionar categoria:', error);
    return null;
  }
}

async function getCategories() {
  try {
    const [rows] = await promisePool.query('SELECT * FROM categorias');
    return rows;
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    return [];
  }
}

module.exports = { promisePool, addTransaction, getTransactions, addInvestment, getInvestments, addCategory, getCategories };