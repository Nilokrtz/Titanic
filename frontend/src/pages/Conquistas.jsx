import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { buscarProgressoConquistas, listarConquistas } from '../services/conquistaService.js';
import { buscarMeuPersonagem, listarEspecializacoes } from '../services/personagemService.js';

const IMAGENS_HEROI = {
  front_end: '/img/Clara_Heroina.png',
  back_end: '/img/Nilo_Heroi.png',
  seguranca: '/img/Caio_Heroi.png',
  ia: '/img/Gabriel_Heroi.png',
  dados: '/img/Giulia_Heroina.png',
};

function resolverImagemHeroi(dadosPersonagem, listaEspecializacoes) {
  if (!dadosPersonagem) {
    return '/img/Giulia_Heroina.png';
  }

  let nomeEspec = '';
  if (dadosPersonagem.especializacoes && dadosPersonagem.especializacoes.nome) {
    nomeEspec = dadosPersonagem.especializacoes.nome;
  } else if (typeof dadosPersonagem.especializacao === 'string') {
    nomeEspec = dadosPersonagem.especializacao;
  } else if (dadosPersonagem.especializacao && dadosPersonagem.especializacao.nome) {
    nomeEspec = dadosPersonagem.especializacao.nome;
  } else if (dadosPersonagem.especializacao_id && Array.isArray(listaEspecializacoes)) {
    const encontrada = listaEspecializacoes.find(function (e) {
      return e.id === dadosPersonagem.especializacao_id;
    });
    if (encontrada && encontrada.nome) {
      nomeEspec = encontrada.nome;
    }
  }

  if (nomeEspec && IMAGENS_HEROI[nomeEspec]) {
    return IMAGENS_HEROI[nomeEspec];
  }

  const texto = String(nomeEspec || dadosPersonagem.nome || '').toLowerCase();
  if (texto.includes('clara') || texto.includes('front')) {
    return '/img/Clara_Heroina.png';
  }
  if (texto.includes('nilo') || texto.includes('back')) {
    return '/img/Nilo_Heroi.png';
  }
  if (texto.includes('caio') || texto.includes('seguranca')) {
    return '/img/Caio_Heroi.png';
  }
  if (texto.includes('gabriel') || texto.includes('ia')) {
    return '/img/Gabriel_Heroi.png';
  }
  return '/img/Giulia_Heroina.png';
}

function resolverIconeConquista(nomeConquista) {
  const texto = String(nomeConquista || '').toLowerCase();
  if (texto.includes('trabalho infinito') || texto.includes('eevee')) {
    return '/img/Conquista_Eevee.png';
  }
  if (texto.includes('diploma')) {
    return '/img/Conquista_Diploma.png';
  }
  if (texto.includes('megabrain')) {
    return '/img/Conquista_MegaBrain.png';
  }
  if (texto.includes('muquirana')) {
    return '/img/Conquista_Muquirana.png';
  }
  if (texto.includes('monitores')) {
    return '/img/Conquista_Monitores.png';
  }
  return '/img/Medalha_Junior.png';
}

function Conquistas() {
  const navigate = useNavigate();
  const [personagem, setPersonagem] = useState(null);
  const [especializacoes, setEspecializacoes] = useState([]);
  const [conquistas, setConquistas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [selecionada, setSelecionada] = useState(null);
  const [notificacao, setNotificacao] = useState(null);

  useEffect(function () {
    async function carregarDados() {
      setCarregando(true);
      setErro('');

      try {
        const respostaTodas = await listarConquistas({ page: 1, limit: 100 });
        const todas = Array.isArray(respostaTodas) ? respostaTodas : (respostaTodas.dados || respostaTodas.items || []);

        const resEspec = await listarEspecializacoes().catch(function () { 
          return null; 
        }); 
        const listaEspec = Array.isArray(resEspec) 
          ? resEspec 
          : (resEspec && (resEspec.items || resEspec.dados)) || []; 
        setEspecializacoes(listaEspec); 

        const dadosPersonagem = await buscarMeuPersonagem();
        setPersonagem(dadosPersonagem);

        let progresso = [];
        if (dadosPersonagem && dadosPersonagem.id) {
          progresso = await buscarProgressoConquistas(dadosPersonagem.id);
        }

        const listaProgresso = Array.isArray(progresso) ? progresso : (progresso.conquistas || progresso.dados || []);
        const idsDesbloqueados = [];

        for (let i = 0; i < listaProgresso.length; i++) {
        const item = listaProgresso[i];
        if (
         item &&
          (item.progresso === true ||
          item.status === 'DESBLOQUEADA' ||
          item.desbloqueada === true ||
          item.conquistada === true ||
          item.conquistaId)
          ) {
          idsDesbloqueados.push(item.conquistaId || item.id);
          }
        }

        const vistosSalvos = JSON.parse(localStorage.getItem('conquistas_vistas') || '[]');
        let novaConquista = null;
        let abriuMegaBrain = false;

        const listaMontada = todas.map(function (c) {
          let conquistada = false;
          if (idsDesbloqueados.includes(c.id) || c.conquistada === true || c.desbloqueada === true) {
            conquistada = true;
          }

          const nome = c.nome || c.titulo || 'Conquista';
          const icone = resolverIconeConquista(nome);

          if (conquistada && !vistosSalvos.includes(c.id)) {
            vistosSalvos.push(c.id);
            novaConquista = { nome: nome, descricao: c.descricao || '', icone: icone, conquistada: true, };
            if (nome.toLowerCase().includes('megabrain')) {
              abriuMegaBrain = true;
            }
          }

          return {
            id: c.id,
            nome: nome,
            descricao: c.descricao || '',
            icone: icone,
            conquistada: conquistada,
          };
        });

        localStorage.setItem('conquistas_vistas', JSON.stringify(vistosSalvos));
        setConquistas(listaMontada);

        if (abriuMegaBrain) {
          navigate('/easter-egg');
          return;
        }

        if (novaConquista) {
          setSelecionada(novaConquista);
          setNotificacao(novaConquista);
          setTimeout(function () {
         setNotificacao(null);
        }, 4500);
      }
      } catch (err) {
        if (err && err.message) {
          setErro(err.message);
        } else {
          setErro('Nao foi possivel carregar suas conquistas.');
        }
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, [navigate]);

  const imagemHeroi = resolverImagemHeroi(personagem, especializacoes);
  const nomeHeroi = personagem && personagem.nome ? personagem.nome : 'Aventureiro';

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-amber-50 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="fonte-pixel text-2xl text-amber-400 sm:text-3xl">CONQUISTAS</h1>
            <p className="mt-2 text-sm text-slate-400">Clique em uma conquista para ver os detalhes.</p>
          </div>
          <Link to="/hub" className="inline-block border border-slate-600 bg-slate-900 px-4 py-2 text-xs font-semibold text-amber-50 hover:border-amber-400">
            Voltar ao Hub
          </Link>
        </div>

        {carregando ? <p className="text-center text-sm text-amber-200">Carregando conquistas...</p> : null}
        {!carregando && erro ? <p className="border border-rose-500 bg-rose-950/60 p-4 text-center text-sm text-rose-200">{erro}</p> : null}

        {!carregando && !erro ? (

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="caixa-hud borda-dourada flex flex-col items-center justify-center p-6 text-center">
            <div className="flex h-28 w-28 items-center justify-center border-2 border-amber-400 bg-slate-900 p-2">
              <img src={imagemHeroi} alt={nomeHeroi} className="h-full w-full object-contain" />
            </div>
            <h2 className="fonte-pixel mt-4 text-sm text-amber-400">{nomeHeroi}</h2>
            <p className="mt-1 text-xs text-slate-400">Sua colecao de trofeus</p>
          </div>

          <div className="space-y-3 md:col-span-2">
            {conquistas.map(function (item) {
              const estiloCard = item.conquistada
                ? 'border-amber-400 bg-slate-900 hover:bg-slate-800'
                : 'border-slate-800 bg-slate-900/50 opacity-65 hover:border-slate-600';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={function () { setSelecionada(item); }}
                  className={`flex w-full items-center justify-between gap-4 border-2 p-4 text-left ${estiloCard}`}
                >
                  <div className="flex items-center gap-4">
                    <img src={item.icone} alt={item.nome} className={`h-12 w-12 object-contain ${item.conquistada ? '' : 'grayscale'}`} />
                    <div>
                      <p className="font-semibold text-amber-300">{item.nome}</p>
                      <p className="text-xs text-slate-400">{item.descricao}</p>
                    </div>
                  </div>

                  <span className={`border px-2 py-0.5 text-[10px] font-bold ${item.conquistada ? 'border-emerald-500 bg-emerald-950 text-emerald-300' : 'border-slate-700 bg-slate-950 text-slate-400'}`}>
                    {item.conquistada ? 'DESBLOQUEADA' : 'BLOQUEADA'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
       ) : null}
      </div>

      {selecionada ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="caixa-hud borda-dourada w-full max-w-md bg-slate-900 p-6 text-center">
            <img src={selecionada.icone} alt={selecionada.nome} className={`mx-auto h-20 w-20 object-contain ${selecionada.conquistada ? '' : 'grayscale'}`} />
            <h3 className="fonte-pixel mt-4 text-base text-amber-400">{selecionada.nome}</h3>
            <p className="mt-3 text-sm text-slate-300">{selecionada.descricao}</p>
            <p className="mt-3 text-xs font-semibold text-slate-400">
              Status: {selecionada.conquistada ? 'Conquistada!' : 'Ainda bloqueada'}
            </p>
            <button type="button" onClick={function () { setSelecionada(null); }} className="mt-5 border border-amber-400 bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950">
              Fechar
            </button>
          </div>
        </div>
      ) : null}

      {notificacao ? (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 border-2 border-amber-400 bg-slate-900 px-4 py-3 shadow-lg">
          <img src={notificacao.icone} alt={notificacao.nome} className="h-10 w-10 object-contain" />
          <div>
            <p className="text-[10px] font-bold uppercase text-emerald-400">Conquista Desbloqueada</p>
            <p className="text-xs font-semibold text-amber-200">{notificacao.nome}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Conquistas;