const fundos = [
  '/img/fundo-cidade.png',
  '/img/fundo-cidade2.png',
   '/img/fundo-cidade3.png',
];

export function sortearFundo() {
  const indice = Math.floor(Math.random() * fundos.length);
  return fundos[indice];
}
