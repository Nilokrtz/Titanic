export const FALAS_VENDEDOR = {
  boasVindas:
    'Bem-vindo a loja do HTTPS Quest! Escolha seus itens, mas lembre-se: voce pode ter no max 2 itens no inventario.',
  compraSucesso: (nome, moedas) =>
    `Boa escolha! Voce comprou ${nome}. Restam ${moedas} moeda(s) na sua bolsa.`,
  vendaSucesso: (nome, valor) =>
    `Negocio fechado! Peguei ${nome} e te paguei ${valor} moeda(s) (taxa de 10% aplicada).`,
  erroSaldo: (preco, moedas) =>
    `Moedas insuficientes! Esse item custa ${preco} e voce so tem ${moedas}.`,
  erroLimite:
    'Sua mao ja esta cheia (2/2 itens). Venda ou use um item antes de comprar outro.',
  erroEasterEgg:
    'Esse item e uma reliquia secreta (EASTER_EGG). Nao pode ser comprado nem vendido.',
};