import { useEffect, useState } from 'react'
import { useAuth } from '../components/contexts/AuthContext.jsx'
import { atualizarDisciplina, criarDisciplina, listarDisciplinas, removerDisciplina } from '../services/disciplinaService.js'

function AdminDisciplinas() {
  const { usuario } = useAuth()
  const [disciplinas, setDisciplinas] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [page, setPage] = useState(1)
  const [filtroNome, setFiltroNome] = useState('')
  const [filtroAtivo, setFiltroAtivo] = useState('')

  const [editandoId, setEditandoId] = useState(null)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [ativo, setAtivo] = useState(true)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  function carregar() {
    setErro('')
    listarDisciplinas({
      page,
      limit: 10,
      nome: filtroNome || undefined,
      ativo: filtroAtivo !== '' ? filtroAtivo : undefined,
    })
      .then((res) => {
        setDisciplinas(res?.dados || [])
        setTotal(res?.total || 0)
        setTotalPaginas(res?.totalPaginas || 1)
      })
      .catch((err) => {
        setErro(err.message || 'Erro ao carregar disciplinas.')
      })
  }

  useEffect(() => {
    carregar()
  }, [page, filtroNome, filtroAtivo])

  function salvar(e) {
    e.preventDefault()
    setErro('')
    setMensagem('')

    if (!nome.trim()) {
      setErro('Informe o nome da disciplina.')
      return
    }

    const dados = { nome, descricao, ativo }

    if (editandoId) {
      atualizarDisciplina(editandoId, dados)
        .then(() => {
          setMensagem('Disciplina atualizada com sucesso.')
          limparForm()
          carregar()
        })
        .catch((err) => setErro(err.message || 'Erro ao atualizar disciplina.'))
      return
    }

    criarDisciplina(dados)
      .then(() => {
        setMensagem('Disciplina criada com sucesso.')
        limparForm()
        carregar()
      })
      .catch((err) => setErro(err.message || 'Erro ao criar disciplina.'))
  }

  function editar(d) {
    setEditandoId(d.id)
    setNome(d.nome || '')
    setDescricao(d.descricao || '')
    setAtivo(d.ativo !== false)
    setErro('')
    setMensagem('')
  }

  function excluir(id) {
    if (!window.confirm('Deseja realmente excluir esta disciplina?')) return
    setErro('')
    setMensagem('')

    removerDisciplina(id)
      .then(() => {
        setMensagem('Disciplina excluída com sucesso.')
        carregar()
      })
      .catch((err) => setErro(err.message || 'Erro ao excluir disciplina.'))
  }

  function limparForm() {
    setEditandoId(null)
    setNome('')
    setDescricao('')
    setAtivo(true)
  }

  if (usuario && usuario.perfil !== 'ADMIN_PROFESSOR') {
    return (
      <div className="p-6 font-['Pixelify_Sans'] text-[#ede7d2]">
        <div className="border-2 border-[#c23b3b] bg-[#2a0e14] p-4">
          Acesso restrito ao professor administrador.
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 font-['Pixelify_Sans'] text-[#ede7d2]">
      <h1 className="font-['Silkscreen'] text-lg text-[#f1de99]">
        Admin - Disciplinas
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
        <div className="flex w-60 flex-col gap-1">
          <label className="font-['Silkscreen'] text-[10px] text-[#9b8db1]">
            NOME
          </label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Desenvolvimento Back-end"
            className="border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
          />
        </div>

        <div className="flex flex-1 flex-col gap-1">
          <label className="font-['Silkscreen'] text-[10px] text-[#9b8db1]">
            DESCRIÇÃO
          </label>
          <input
            type="text"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição da disciplina"
            className="border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
          />
        </div>

        <label className="flex items-center gap-2 border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={ativo}
            onChange={(e) => setAtivo(e.target.checked)}
          />
          Ativa
        </label>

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
          value={filtroAtivo}
          onChange={(e) => {
            setPage(1)
            setFiltroAtivo(e.target.value)
          }}
          className="w-44 border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-2 text-sm text-[#ede7d2]"
        >
          <option value="">Todas</option>
          <option value="true">Ativas</option>
          <option value="false">Inativas</option>
        </select>
      </div>

      <div className="overflow-x-auto border-[3px] border-[#4c3e67] bg-[#171129]">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#4c3e67] bg-[#0b0912] font-['Silkscreen'] text-[10px] text-[#f1de99]">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Nome</th>
              <th className="p-3">Descrição</th>
              <th className="p-3">Status</th>
              <th className="p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {disciplinas.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-4 text-center text-[#9b8db1]">
                  Nenhuma disciplina encontrada.
                </td>
              </tr>
            ) : (
              disciplinas.map((d) => (
                <tr key={d.id} className="border-b border-[#4c3e67]/50">
                  <td className="p-3">{d.id}</td>
                  <td className="p-3 text-[#f1de99]">{d.nome}</td>
                  <td className="p-3">{d.descricao || '-'}</td>
                  <td className="p-3">{d.ativo ? 'Ativa' : 'Inativa'}</td>
                  <td className="flex gap-2 p-3">
                    <button
                      type="button"
                      onClick={() => editar(d)}
                      className="border border-[#ddb959] bg-[#231c36] px-2 py-1 text-xs text-[#f1de99]"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => excluir(d.id)}
                      className="border border-[#c23b3b] bg-[#2a0e14] px-2 py-1 text-xs text-[#ede7d2]"
                    >
                      Excluir
                    </button>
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
          <span className="px-2 py-1">
            Página {page} de {totalPaginas}
          </span>
          <button
            type="button"
            disabled={page >= totalPaginas}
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

export default AdminDisciplinas
