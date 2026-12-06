const nomesDosStatus = {
  400: "Dados inválidos",
  401: "Sessão expirada",
  403: "Sem permissão",
  404: "Não encontrado",
  409: "Já existe",
  500: "Erro no servidor",
};

export function textoDoErro(erro) {
  if (!erro.status) {
    return "Não foi possível falar com o servidor.";
  }

  let nome = nomesDosStatus[erro.status];
  if (!nome) {
    nome = "Erro";
  }

  return erro.status + " - " + nome + ": " + erro.message;
}