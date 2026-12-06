import { useState } from "react";

const classeCampo = "w-full border-2 border-indigo-500 bg-gray-950 px-3 py-2 text-sm text-white";

function validarCampo(campo, valor, todosValores) {
  let texto = "";
  if (valor !== undefined && valor !== null) {
    texto = String(valor).trim();
  }

  if (campo.obrigatorio && texto === "") {
    return campo.rotulo + " é obrigatório.";
  }

  if (texto === "") {
    return "";
  }

  if (campo.tipo === "numero") {
    const numero = Number(texto);

    if (!Number.isInteger(numero)) {
      return campo.rotulo + " precisa ser um número inteiro.";
    }

    if (campo.minimo !== undefined && numero < campo.minimo) {
      return campo.rotulo + " precisa ser no mínimo " + campo.minimo + ".";
    }

    if (campo.maximo !== undefined && numero > campo.maximo) {
      return campo.rotulo + " precisa ser no máximo " + campo.maximo + ".";
    }
  }

  if (campo.tamanhoMaximo && texto.length > campo.tamanhoMaximo) {
    return campo.rotulo + " pode ter no máximo " + campo.tamanhoMaximo + " letras.";
  }

  if (campo.validar) {
    return campo.validar(valor, todosValores);
  }

  return "";
}

function FormBuilder(props) {
  const [valores, setValores] = useState(props.valoresIniciais);
  const [erros, setErros] = useState({});

  function mudarValor(nome, valor) {
    setValores({ ...valores, [nome]: valor });
    setErros({ ...erros, [nome]: "" });
  }

  function enviar(evento) {
    evento.preventDefault();

    const novosErros = {};
    let temErro = false;

    props.campos.forEach((campo) => {
      const mensagem = validarCampo(campo, valores[campo.nome], valores);

      if (mensagem) {
        novosErros[campo.nome] = mensagem;
        temErro = true;
      }
    });

    setErros(novosErros);

    if (temErro) {
      return;
    }

    props.aoEnviar(valores);
  }

  function desenharCampo(campo) {
    const valor = valores[campo.nome];

    if (campo.tipo === "textarea") {
      return (
        <textarea
          rows={3}
          value={valor}
          placeholder={campo.placeholder}
          onChange={(evento) => mudarValor(campo.nome, evento.target.value)}
          className={classeCampo}
        />
      );
    }

    if (campo.tipo === "select") {
      return (
        <select
          value={valor}
          onChange={(evento) => mudarValor(campo.nome, evento.target.value)}
          className={classeCampo}
        >
          <option value="">Selecione...</option>
          {campo.opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.texto}
            </option>
          ))}
        </select>
      );
    }

    if (campo.tipo === "checkbox") {
      return (
        <input
          type="checkbox"
          checked={valor}
          onChange={(evento) => mudarValor(campo.nome, evento.target.checked)}
          className="h-5 w-5"
        />
      );
    }

    let tipoInput = "text";
    if (campo.tipo === "numero") {
      tipoInput = "number";
    }

    return (
      <input
        type={tipoInput}
        value={valor}
        placeholder={campo.placeholder}
        onChange={(evento) => mudarValor(campo.nome, evento.target.value)}
        className={classeCampo}
      />
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {props.campos.map((campo) => {
          let classeBloco = "flex flex-col gap-1";
          if (campo.tipo === "textarea") {
            classeBloco = "flex flex-col gap-1 md:col-span-2";
          }

          return (
            <label key={campo.nome} className={classeBloco}>
              <span className="text-xs font-bold text-amber-400">
                {campo.rotulo}
                {campo.obrigatorio && " *"}
              </span>
              {desenharCampo(campo)}
              {erros[campo.nome] && (
                <span className="text-xs text-red-400">{erros[campo.nome]}</span>
              )}
            </label>
          );
        })}
      </div>

      <div className="flex justify-end gap-3">
        {props.aoCancelar && (
          <button
            type="button"
            onClick={props.aoCancelar}
            disabled={props.enviando}
            className="border-2 border-gray-500 px-4 py-2 text-xs text-gray-300 hover:text-white disabled:opacity-50"
          >
            Cancelar
          </button>
        )}

        <button
          type="submit"
          disabled={props.enviando}
          className="border-2 border-amber-400 bg-gray-900 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-gray-800 disabled:opacity-50"
        >
          {props.enviando ? "Salvando..." : props.textoBotao}
        </button>
      </div>
    </form>
  );
}

export default FormBuilder;