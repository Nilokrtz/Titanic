import { useEffect, useState } from 'react'
import { useAuth } from '../components/contexts/AuthContext.jsx'
import {
  atualizarPersonagem,
  criarPersonagem,
  listarEspecializacoes,
  listarPersonagens,
  removerPersonagem,
} from '../services/personagemService.js'

function AdminPersonagens() {
  const { usuario } = useAuth()
  const [personagens, setPersonagens] = useState([])
  const [especializacoes, setEspecializacoes] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [filtroNome, setFiltroNome] = useState('')
  const [filtroEspec, setFiltroEspec] = useState('')

  const [editandoId, setEditandoId] = useState(null)
  const [nome, setNome] = useState('')
  const [especializacaoId, setEspecializacaoId] = useState('1')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  function carregar() {
    setErro('')
    listarPersonagens({
      page,
      limit: 10,
      nome: filtroNome || undefined,
      especializacao_id: filtroEspec || undefined,
    })
      .then((res) => {
        setPersonagens(res?.items || [])
        setTotal(res?.total || 0)
      })
      .catch((err) => {
        setErro(err.message || 'Erro ao carregar personagens.')
      })
  }

  useEffect(() => {
    listarEspecializacoes()
      .then((res) => {
        const lista = res?.items || []
        setEspecializacoes(lista)
        if (lista.length > 0) {
          setEspecializacaoId(String(lista[0].id))
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    carregar()
  }, [page, filtroNome, filtroEspec])

  function salvar(e) {
    e.preventDefault()
    setErro('')
    setMensagem('')

    if (!nome.trim()) {
      setErro('Informe o nome do personagem.')
      return
    }

    if (editandoId) {
      atualizarPersonagem(editandoId, { nome })
        .then(() => {
          setMensagem('Personagem atualizado com sucesso.')
          limparForm()
          carregar()
        })
        .catch((err) => setErro(err.message || 'Erro ao atualizar personagem.'))
      return
    }

    criarPersonagem({ nome, especializacao_id: especializacaoId })
      .then(() => {
        setMensagem('Personagem criado com sucesso.')
        limparForm()
        carregar()
      })
      .catch((err) => setErro(err.message || 'Erro ao criar personagem.'))
  }

  function editar(p) {
    setEditandoId(p.id)
    setNome(p.nome)
    setEspecializacaoId(String(p.especializacao_id || 1))
    setErro('')
    setMensagem('')
  }

  function excluir(id) {
    if (!window.confirm('Deseja realmente excluir este personagem?')) return
    setErro('')
    setMensagem('')

    removerPersonagem(id)
      .then(() => {
        setMensagem('Personagem excluído com sucesso.')
        carregar()
      })
      .catch((err) => setErro(err.message || 'Erro ao excluir personagem.'))
  }

  function limparForm() {
    setEditandoId(null)
    setNome('')
  }

  function nomeEspecializacao(id) {
    const achada = especializacoes.find((e) => e.id === id)
    return achada ? achada.nome : id || '-'
  }

  if (usuario && usuario.perfil !== 'ADMIN_PROFESSOR' && usuario.perfil !== 'MONITOR') {
    return (
      <div className="p-6 font-['Pixelify_Sans'] text-[#ede7d2]">
        <div className="border-2 border-[#c23b3b] bg-[#2a0e14] p-4">
          Acesso restrito a professores e monitores.
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 font-['Pixelify_Sans'] text-[#ede7d2]">
      <h1 className="font-['Silkscreen'] text-lg text-[#f1de99]">
        Admin - Personagens
      </h1>

      {erro ? (
        <div className="border-2 border-[#c23b3b] bg-[#2a0e14] px-4 py-2 text-sm">
          {erro}
        </div>
      ) : null}

      {mensagem ? (
        <div className="border-2 border-[#59a66b] bg-[#102617] px-4 py-2 text-sm text-[#a6f4b8]">
          {mensagem}
        </div>
      ) : null}

      <form
        onSubmit={salvar}
        className="flex flex-wrap items-end gap-3 border-[3px] border-[#4c3e67] bg-[#171129] p-4"
      >
        <div className="flex flex-1 flex-col gap-1">
          <label className="font-['Silkscreen'] text-[10px] text-[#9b8db1]">
            NOME
          </label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome do personagem"
            className="border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
          />
        </div>

        <div className="flex w-48 flex-col gap-1">
          <label className="font-['Silkscreen'] text-[10px] text-[#9b8db1]">
            ESPECIALIZAÇÃO
          </label>
          <select
            value={especializacaoId}
            disabled={editandoId !== null}
            onChange={(e) => setEspecializacaoId(e.target.value)}
            className="border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
          >
            {especializacoes.map((esp) => (
              <option key={esp.id} value={esp.id}>
                {esp.nome}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="border-2 border-[#ddb959] bg-[#231c36] px-4 py-2 font-['Silkscreen'] text-xs text-[#f1de99]"
        >
          {editandoId ? 'Salvar' : 'Criar'}
        </button>

        {editandoId ? (
          <button
            type="button"
            onClick={limparForm}
            className="border-2 border-[#4c3e67] bg-[#0b0912] px-4 py-2 font-['Silkscreen'] text-xs text-[#9b8db1]"
          >
            Cancelar
          </button>
        ) : null}
      </form>

      <div className="flex flex-wrap gap-3 border-[3px] border-[#4c3e67] bg-[#171129] p-4">
        <input
          type="text"
          value={filtroNome}
          onChange={(e) => {
            setPage(1)
            setFiltroNome(e.target.value)
          }}
          placeholder="Buscar por nome..."
          className="flex-1 border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
        />

        <select
          value={filtroEspec}
          onChange={(e) => {
            setPage(1)
            setFiltroEspec(e.target.value)
          }}
          className="w-48 border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
        >
          <option value="">Todas especializações</option>
          {especializacoes.map((esp) => (
            <option key={esp.id} value={esp.id}>
              {esp.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto border-[3px] border-[#4c3e67] bg-[#171129]">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#4c3e67] bg-[#0b0912] font-['Silkscreen'] text-[10px] text-[#f1de99]">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Nome</th>
              <th className="p-3">Especialização</th>
              <th className="p-3">Rank</th>
              <th className="p-3">XP</th>
              <th className="p-3">Vida</th>
              <th className="p-3">Moedas</th>
              <th className="p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {personagens.length === 0 ? (
              <tr>
                <td colSpan="8" className="p-4 text-center text-[#9b8db1]">
                  Nenhum personagem encontrado.
                </td>
              </tr>
            ) : (
              personagens.map((p) => (
                <tr key={p.id} className="border-b border-[#4c3e67]/50">
                  <td className="p-3">{p.id}</td>
                  <td className="p-3 text-[#f1de99]">{p.nome}</td>
                  <td className="p-3">{nomeEspecializacao(p.especializacao_id)}</td>
                  <td className="p-3">{p.rank_id ?? '-'}</td>
                  <td className="p-3">{p.xp_atual ?? 0}</td>
                  <td className="p-3">
                    {p.vida_atual ?? 100}/{p.vida_maxima ?? 100}
                  </td>
                  <td className="p-3">{p.moedas ?? 0}</td>
                  <td className="flex gap-2 p-3">
                    <button
                      type="button"
                      onClick={() => editar(p)}
                      className="border border-[#ddb959] bg-[#231c36] px-2 py-1 text-xs text-[#f1de99]"
                    >
                      Editar
                    </button>
                    {usuario?.perfil === 'ADMIN_PROFESSOR' ? (
                      <button
                        type="button"
                        onClick={() => excluir(p.id)}
                        className="border border-[#c23b3b] bg-[#2a0e14] px-2 py-1 text-xs text-[#ede7d2]"
                      >
                        Excluir
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-[#9b8db1]">Total: {total}</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="border-2 border-[#4c3e67] bg-[#171129] px-3 py-1 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="px-2 py-1">Página {page}</span>
          <button
            type="button"
            disabled={page * 10 >= total}
            onClick={() => setPage(page + 1)}
            className="border-2 border-[#4c3e67] bg-[#171129] px-3 py-1 disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminPersonagens
