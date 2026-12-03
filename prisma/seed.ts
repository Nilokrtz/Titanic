import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import argon2 from 'argon2';

const urlBanco = process.env.DATABASE_URL;

if (!urlBanco) {
  throw new Error('DATABASE_URL não configurada.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: urlBanco }),
});

async function main(){
  console.log('Iniciando povoamento do banco de dados')

  const perfilAdmin = await prisma.perfis.upsert({
    where: { nome: 'ADMIN_PROFESSOR' },
    update: {},
    create: { nome: 'ADMIN_PROFESSOR', descricao: 'Administrador do Sistema' },
  });

  const perfilAluno = await prisma.perfis.upsert({
    where: { nome: 'ALUNO' },
    update: {},
    create: { nome: 'ALUNO', descricao: 'Perfil de Jogador'},
  });

  const perfilMonitor = await prisma.perfis.upsert({
    where: { nome: 'MONITOR' },
    update: {},
    create: { nome: 'MONITOR', descricao: 'Perfil de Monitor' },
  });

  const listaPermissoes = [
    { slug: 'GERENCIAR_PERFIS', descricao: 'Permite atualizar perfis e gerenciar suas permissões' },
    { slug: 'GERENCIAR_PERMISSOES', descricao: 'Permite criar, atualizar e remover permissões' },
    { slug: 'GERENCIAR_RANKS', descricao: 'Permite criar, atualizar e remover ranks' },
    { slug: 'GERENCIAR_ESPECIALIZACOES', descricao: 'Permite criar, atualizar e remover especializações' },
    { slug: 'GERENCIAR_SALAS', descricao: 'Permite criar, atualizar e remover salas de desafio' },
    { slug: 'GERENCIAR_QUESTOES', descricao: 'Permite criar, atualizar e remover questões de quiz' },
    { slug: 'VISUALIZAR_QUESTOES', descricao: 'Permite listar e consultar questões de quiz' },
    { slug: 'GERENCIAR_TENTATIVAS', descricao: 'Permite atualizar e remover tentativas de sala' },
    { slug: 'VISUALIZAR_TENTATIVAS', descricao: 'Permite listar e consultar tentativas de sala' },
    { slug: 'GERENCIAR_PERSONAGENS', descricao: 'Permite remover personagens' },
    { slug: 'VISUALIZAR_PERSONAGENS', descricao: 'Permite listar todos os personagens' },
    { slug: 'GERENCIAR_USUARIOS', descricao: 'Permite criar, atualizar e remover usuários' },
    { slug: 'GERENCIAR_ITENS', descricao: 'Permite criar, atualizar e remover itens da loja' },
    { slug: 'GERENCIAR_DISCIPLINAS', descricao: 'Permite criar, atualizar e remover disciplinas' },
    { slug: 'GERENCIAR_CONQUISTAS', descricao: 'Permite criar, atualizar e remover conquistas' },
    { slug: 'GERENCIAR_CASSINO', descricao: 'Permite criar, atualizar e remover opções do cassino' },
  ];

  const permissoesMonitor = new Set([
    'VISUALIZAR_QUESTOES',
    'VISUALIZAR_TENTATIVAS',
    'VISUALIZAR_PERSONAGENS',
  ]);

  for (const item of listaPermissoes) {
    const permissao = await prisma.permissoes.upsert({
      where: { slug: item.slug },
      update: { descricao: item.descricao },
      create: item,
    });

    await prisma.perfis_permissoes.upsert({
      where: {
        perfil_id_permissao_id: {
          perfil_id: perfilAdmin.id,
          permissao_id: permissao.id,
        },
      },
      update: {},
      create: {
        perfil_id: perfilAdmin.id,
        permissao_id: permissao.id,
      },
    });

    if (permissoesMonitor.has(item.slug)) {
      await prisma.perfis_permissoes.upsert({
        where: {
          perfil_id_permissao_id: {
            perfil_id: perfilMonitor.id,
            permissao_id: permissao.id,
          },
        },
        update: {},
        create: {
          perfil_id: perfilMonitor.id,
          permissao_id: permissao.id,
        },
      });
    }
  }

  const especializacaoDev = await prisma.especializacoes.upsert({
    where: { nome: 'back_end' },
    update: {},
    create: {
      nome: 'back_end',
      descricao: 'Especialista em APIs e Regras de Negócio',
      atributo_foco: 'back_end',
      atributo_penalidade: 'front_end',
    },
  });

  await prisma.especializacoes.upsert({
    where: { nome: 'front_end' },
    update: {},
    create: {
      nome: 'front_end',
      descricao: 'Especialista em interfaces e experiência do usuário',
      atributo_foco: 'front_end',
      atributo_penalidade: 'back_end',
    },
  });

  await prisma.especializacoes.upsert({
    where: { nome: 'dados' },
    update: {},
    create: {
      nome: 'dados',
      descricao: 'Especialista em modelagem e consultas de dados',
      atributo_foco: 'dados',
      atributo_penalidade: 'front_end',
    },
  });

  await prisma.especializacoes.upsert({
    where: { nome: 'seguranca' },
    update: {},
    create: {
      nome: 'seguranca',
      descricao: 'Especialista em autenticação e proteção da aplicação',
      atributo_foco: 'seguranca',
      atributo_penalidade: 'dados',
    },
  });

  await prisma.especializacoes.upsert({
    where: { nome: 'ia' },
    update: {},
    create: {
      nome: 'ia',
      descricao: 'Especialista em modelos e automação inteligente',
      atributo_foco: 'ia',
      atributo_penalidade: 'seguranca',
    },
  });

  const rankEstagiario = await prisma.ranks.upsert({
    where: { nivel_acesso: 1 },
    update: {},
    create: {
      nome: 'Estagiário',
      nivel_acesso: 1,
      xp_minimo: 0,
    },
  });

   const rankJunior = await prisma.ranks.upsert({
    where: { nivel_acesso: 2 },
    update: {},
    create: {
      nome: 'Júnior',
      nivel_acesso: 2,
      xp_minimo: 100,
    },
  });

  const rankPleno = await prisma.ranks.upsert({
    where: { nivel_acesso: 3 },
    update: {},
    create: {
      nome: 'Pleno',
      nivel_acesso: 3,
      xp_minimo: 200,
    },
  });

  const rankSenior = await prisma.ranks.upsert({
    where: { nivel_acesso: 4 },
    update: {},
    create: {
      nome: 'Senior',
      nivel_acesso: 4,
      xp_minimo: 300,
    },
  });

  const senhaNiloHash = await argon2.hash('senhanilo');
  const senhaAdminHash = await argon2.hash('senhaadmin');
  const senhaMonitorHash = await argon2.hash('senhamonitor');

  const usuarioTeste = await prisma.usuarios.upsert({
    where: { email: 'nilo@cefet.br' },
    update: {
      senha: senhaNiloHash,
      perfil_id: perfilAluno.id,
      refresh_token_hash: null,
      excluido_em: null,
    },
    create: {
      email: 'nilo@cefet.br',
      senha: senhaNiloHash,
      perfil_id: perfilAluno.id,
    },
  })

  const usuarioAdmin = await prisma.usuarios.upsert({
    where: { email: 'admin@cefet.br' },
    update: {
      senha: senhaAdminHash,
      perfil_id: perfilAdmin.id,
      refresh_token_hash: null,
      excluido_em: null,
    },
    create: {
      email: 'admin@cefet.br',
      senha: senhaAdminHash,
      perfil_id: perfilAdmin.id,
    },
  });

  await prisma.usuarios.upsert({
    where: { email: 'monitor@cefet.br' },
    update: {
      senha: senhaMonitorHash,
      perfil_id: perfilMonitor.id,
      refresh_token_hash: null,
      excluido_em: null,
    },
    create: {
      email: 'monitor@cefet.br',
      senha: senhaMonitorHash,
      perfil_id: perfilMonitor.id,
    },
  });

  const personagemHeroi = await prisma.personagens.upsert({
    where: { nome: 'DevMaster' },
    update: {},
    create: {
      nome: 'DevMaster',
      usuario_id: usuarioTeste.id,
      especializacao_id: especializacaoDev.id,
      rank_id: rankEstagiario.id,
      xp_atual: 0,
      vida_maxima: 100,
      vida_atual: 100,
      moedas: 0,
    },
  });

  const itemPocao = await prisma.itens.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nome: 'Poção de Vida',
      descricao: 'Recupera 30 pontos de vida durante o quiz',
      tipo_efeito: 'CURA',
      valor_efeito: 30,
      preco_moedas: 15,
    },
  });

  await prisma.inventario_itens.upsert({
    where: { id: 1 },
    update: {},
    create: {
      personagem_id: personagemHeroi.id,
      item_id: itemPocao.id,
      quantidade: 2,
    },
  });

  const disciplinaBackend = await prisma.disciplinas.upsert({
    where: { nome: 'Back-end' },
    update: {},
    create: {
      nome: 'Back-end',
      descricao: 'Desenvolvimento de APIs e regras de negócio',
    },
  });

  const disciplinaSeguranca = await prisma.disciplinas.upsert({
    where: { nome: 'Segurança' },
    update: {},
    create: {
      nome: 'Segurança',
      descricao: 'Segurança da informação e proteção de sistemas',
    },
  });

  const sala1 = await prisma.salas_desafio.upsert({
    where: {numero_sala: 316},
    update: { disciplina_id: disciplinaBackend.id },
    create: {
      numero_sala: 316,
      nome: 'Sala - Foco(Back-end)',
      chefe_nome: 'Eduardo',
      materia_foco: 'back_end',
      xp_recompensa: 100,
      moedas_recompensa: 50,
      dano_base_erro: 10,
      rank_minimo_id: rankEstagiario.id,
      disciplina_id: disciplinaBackend.id,
    },
  });

  const sala2 = await prisma.salas_desafio.upsert({
    where: {numero_sala: 317},
    update: { disciplina_id: disciplinaSeguranca.id },
    create: {
      numero_sala: 317,
      nome: 'Sala - Foco(seguranca)',
      chefe_nome: 'Emilio',
      materia_foco: 'seguranca',
      xp_recompensa: 50,
      moedas_recompensa: 50,
      dano_base_erro: 15,
      rank_minimo_id: rankJunior.id,
      disciplina_id: disciplinaSeguranca.id,
    },
  });

  const questao1 = await prisma.quiz_questoes.upsert({
    where: { id: 1 },
    update: {},
    create: {
      sala_id: sala1.id,
      topico_atributo: 'back_end',
      enunciado: 'Qual método HTTP é utilizado para criação de novos recursos?',
      opcao_a: 'GET',
      opcao_b: 'POST',
      opcao_c: 'DELETE',
      opcao_d: 'PUT',
      resposta_correta: 'B',
      dica_texto: 'Pensar na ação de postar/enviar novos dados.',
    },
  });

  await prisma.tentativas_sala.upsert({
    where: { id: 1 },
    update: {},
    create: {
      sala_id: sala1.id,
      personagem_id: personagemHeroi.id,
      questao_atual_id: questao1.id,
      status: 'EM_ANDAMENTO',
      vida_restante: 100,
      acertos: 0,
      erros: 0,
      pulos_restantes: 1,
    },
  });

  const conquistasIniciais = [
    {
      nome: 'Em busca do trabalho infinito',
      descricao: 'Parabens voce finalmente completou a sala do Eevee',
      recompensa: 50,
      tipo_regra: 'VENCER_SALA' as const,
      meta_valor: 1,
      sala_id: sala1.id,
    },
    {
      nome: 'Diploma Desbloqueado (Ou quase...)',
      descricao: 'Derrotou o Final Boss e concluiu sem trancar o curso...',
      recompensa: 150,
      tipo_regra: 'VENCER_ULTIMA_SALA' as const,
      meta_valor: 1,
      sala_id: null,
    },
    {
      nome: 'MegaBrain Unlocked',
      descricao: 'Parabens voce zerou o jogo sem errar nenhuma questao, voce tem um verdadeiro Big Brain',
      recompensa: 300,
      tipo_regra: 'ZERO_ERROS' as const,
      meta_valor: 1,
      sala_id: null,
    },
    {
      nome: 'Voce e um Muquirana',
      descricao: 'Parabens atingiu o maximo de moedas possiveis sem gastar nada',
      recompensa: 150,
      tipo_regra: 'ACUMULAR_MOEDAS' as const,
      meta_valor: 350,
      sala_id: null,
    },
    {
      nome: 'O Mestre dos Monitores',
      descricao: 'Parabens voce derrotou todos os monitores',
      recompensa: 100,
      tipo_regra: 'VENCER_QUANTIDADE_SALAS' as const,
      meta_valor: 2,
      sala_id: null,
    },
  ];

  for (const conquista of conquistasIniciais) {
    await prisma.conquistas.upsert({
      where: { nome: conquista.nome },
      update: {
        descricao: conquista.descricao,
        recompensa: conquista.recompensa,
        tipo_regra: conquista.tipo_regra,
        meta_valor: conquista.meta_valor,
        sala_id: conquista.sala_id,
      },
      create: conquista,
    });
  }

  const opcoesCassino = [
    {
      nome: 'Sem Sorte',
      tipo_recompensa: 'NADA',
      valor_recompensa: 0,
      chance_porcentagem: 50,
      descricao: 'Você perdeu a aposta',
    },
    {
      nome: 'Consolação',
      tipo_recompensa: 'MOEDAS',
      valor_recompensa: 10,
      chance_porcentagem: 20,
      descricao: 'Recupera 10 moedas da aposta',
    },
    {
      nome: 'Dobro de moedas',
      tipo_recompensa: 'MULTIPLICADOR',
      valor_recompensa: 2,
      chance_porcentagem: 15,
      descricao: 'Dobra o valor apostado',
    },
    {
      nome: 'Sorteio de Item',
      tipo_recompensa: 'ITEM',
      valor_recompensa: 0,
      chance_porcentagem: 15,
      descricao: 'Ganha 1 item aleatório',
    },
  ];

  for (const opcao of opcoesCassino) {
    await prisma.cassino.upsert({
      where: { nome: opcao.nome },
      update: {
        tipo_recompensa: opcao.tipo_recompensa,
        valor_recompensa: opcao.valor_recompensa,
        chance_porcentagem: opcao.chance_porcentagem,
        descricao: opcao.descricao,
      },
      create: opcao,
    });
  }

  console.log('Povoamento completo concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('Erro durante a execução do seed: ', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });