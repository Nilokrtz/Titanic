const MOCK_STORAGE_KEY = 'httpquest_mock_db_v1';

const DADOS_INICIAIS = {
  personagem: {
    id: 1,
    nome: 'DevMaster',
    moedas: 60,
    vida_atual: 80,
    vida_maxima: 100,
    xp_atual: 120,
    rank_id: 2,
  },
  itens: [
    {
      id: 1,
      nome: 'Poção de Vida',
      descricao: 'Recupera 30 pontos de vida durante o quiz',
      tipo_efeito: 'CURA',
      valor_efeito: 30,
      preco_moedas: 15,
    },
    {
      id: 2,
      nome: 'Cartas (Elimina 2)',
      descricao: 'Elimina 2 alternativas incorretas da questão atual',
      tipo_efeito: 'ELIMINAR_DUAS',
      valor_efeito: 2,
      preco_moedas: 25,
    },
    {
      id: 3,
      nome: 'Vale Pulo',
      descricao: 'Adiciona 1 pulo extra na tentativa ativa',
      tipo_efeito: 'PULO',
      valor_efeito: 1,
      preco_moedas: 20,
    },
    {
      id: 4,
      nome: 'Café da Madrugada',
      descricao: 'Recupera 50 pontos de vida no combate',
      tipo_efeito: 'CURA',
      valor_efeito: 50,
      preco_moedas: 35,
    },
    {
      id: 5,
      nome: 'Diploma Lendário',
      descricao: 'Item comemorativo desbloqueado apenas por conquista secreta',
      tipo_efeito: 'EASTER_EGG',
      valor_efeito: 999,
      preco_moedas: 9999,
    },
  ],
  inventario: [
    {
      id: 1,
      personagem_id: 1,
      item_id: 1,
      quantidade: 1,
    },
  ],
  ranks: [
    { id: 1, nome: 'Estagiário', nivel_acesso: 1, xp_minimo: 0 },
    { id: 2, nome: 'Júnior', nivel_acesso: 2, xp_minimo: 100 },
    { id: 3, nome: 'Pleno', nivel_acesso: 3, xp_minimo: 200 },
    { id: 4, nome: 'Senior', nivel_acesso: 4, xp_minimo: 300 },
  ],
};

function clonarDadosIniciais() {
  return JSON.parse(JSON.stringify(DADOS_INICIAIS));
}

export function lerBancoMock() {
  try {
    const bruto = localStorage.getItem(MOCK_STORAGE_KEY);
    if (!bruto) {
      const inicial = clonarDadosIniciais();
      salvarBancoMock(inicial);
      return inicial;
    }
    return JSON.parse(bruto);
  } catch {
    return clonarDadosIniciais();
  }
}

export function salvarBancoMock(db) {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(db));
}


export function resetarBancoMock() {
  const inicial = clonarDadosIniciais();
  salvarBancoMock(inicial);
  return inicial;
}

export function gerarProximoId(lista = []) {
  if (!lista.length) return 1;
  return Math.max(...lista.map((item) => Number(item.id) || 0)) + 1;
}

export function simularAtraso(ms = 150) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}