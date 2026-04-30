// Cliente API para comunicação com o servidor backend
const API_URL = 'http://localhost:3000/api';

export const ApiClient = {
  // ===== AUTENTICAÇÃO =====
  async register(email, password) {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao registrar');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao registrar:', error);
      throw error;
    }
  },

  async login(email, password) {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao fazer login');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      throw error;
    }
  },

  // ===== TRANSAÇÕES =====
  async getTransactions(userId) {
    try {
      const response = await fetch(`${API_URL}/transactions/${userId}`);
      if (!response.ok) throw new Error('Erro ao buscar transações');
      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar transações:', error);
      throw error;
    }
  },

  async addTransaction(usuarioId, tipo, valor, descricao, data, categoriaId) {
    try {
      const response = await fetch(`${API_URL}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: usuarioId,
          tipo,
          valor,
          descricao,
          data,
          categoria_id: categoriaId
        })
      });

      if (!response.ok) throw new Error('Erro ao adicionar transação');
      return await response.json();
    } catch (error) {
      console.error('Erro ao adicionar transação:', error);
      throw error;
    }
  },

  async updateTransaction(id, tipo, valor, descricao, data, categoriaId) {
    try {
      const response = await fetch(`${API_URL}/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo,
          valor,
          descricao,
          data,
          categoria_id: categoriaId
        })
      });

      if (!response.ok) throw new Error('Erro ao atualizar transação');
      return await response.json();
    } catch (error) {
      console.error('Erro ao atualizar transação:', error);
      throw error;
    }
  },

  async deleteTransaction(id) {
    try {
      const response = await fetch(`${API_URL}/transactions/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erro ao deletar transação');
      return await response.json();
    } catch (error) {
      console.error('Erro ao deletar transação:', error);
      throw error;
    }
  },

  // ===== INVESTIMENTOS =====
  async getInvestments(userId) {
    try {
      const response = await fetch(`${API_URL}/investments/${userId}`);
      if (!response.ok) throw new Error('Erro ao buscar investimentos');
      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar investimentos:', error);
      throw error;
    }
  },

  async addInvestment(usuarioId, tipo, nome, valorInvestido, rendimento, data, symbol, broker, quantity, currentPriceUsd) {
    try {
      const response = await fetch(`${API_URL}/investments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: usuarioId,
          tipo,
          nome,
          valor_investido: valorInvestido,
          rendimento,
          data,
          symbol,
          broker,
          quantity,
          current_price_usd: currentPriceUsd
        })
      });

      if (!response.ok) throw new Error('Erro ao adicionar investimento');
      return await response.json();
    } catch (error) {
      console.error('Erro ao adicionar investimento:', error);
      throw error;
    }
  },

  async updateInvestment(id, tipo, nome, valorInvestido, rendimento, data, quantity, currentPriceUsd) {
    try {
      const response = await fetch(`${API_URL}/investments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo,
          nome,
          valor_investido: valorInvestido,
          rendimento,
          data,
          quantity,
          current_price_usd: currentPriceUsd
        })
      });

      if (!response.ok) throw new Error('Erro ao atualizar investimento');
      return await response.json();
    } catch (error) {
      console.error('Erro ao atualizar investimento:', error);
      throw error;
    }
  },

  async deleteInvestment(id) {
    try {
      const response = await fetch(`${API_URL}/investments/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erro ao deletar investimento');
      return await response.json();
    } catch (error) {
      console.error('Erro ao deletar investimento:', error);
      throw error;
    }
  },

  // ===== CATEGORIAS =====
  async getCategories(userId) {
    try {
      const response = await fetch(`${API_URL}/categories/${userId}`);
      if (!response.ok) throw new Error('Erro ao buscar categorias');
      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      throw error;
    }
  },

  async addCategory(usuarioId, nome, tipo) {
    try {
      const response = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: usuarioId,
          nome,
          tipo
        })
      });

      if (!response.ok) throw new Error('Erro ao adicionar categoria');
      return await response.json();
    } catch (error) {
      console.error('Erro ao adicionar categoria:', error);
      throw error;
    }
  },

  async deleteCategory(id) {
    try {
      const response = await fetch(`${API_URL}/categories/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Erro ao deletar categoria');
      return await response.json();
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
      throw error;
    }
  }
};
