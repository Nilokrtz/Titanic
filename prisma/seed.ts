import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, tipo_topico_questao } from '../src/generated/prisma/client.js';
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
      moedas: 60,
    },
  });

  const catalogoItens = [
    {
      nome: 'Poção de Vida',
      descricao: 'Recupera 30 pontos de vida durante o quiz',
      tipo_efeito: 'CURA',
      valor_efeito: 30,
      preco_moedas: 15,
    },
    {
      nome: 'Cartas (Elimina 2)',
      descricao: 'Elimina 2 alternativas incorretas da questão atual',
      tipo_efeito: 'ELIMINAR_DUAS',
      valor_efeito: 2,
      preco_moedas: 25,
    },
    {
      nome: 'Vale Pulo',
      descricao: 'Pula a questão atual ou adiciona 1 pulo na tentativa ativa',
      tipo_efeito: 'PULO',
      valor_efeito: 1,
      preco_moedas: 20,
    },
    {
      nome: 'Café da Madrugada',
      descricao: 'Recupera 50 pontos de vida no combate',
      tipo_efeito: 'CURA',
      valor_efeito: 50,
      preco_moedas: 35,
    },
    {
      nome: 'Pergaminho da Dica',
      descricao: 'Revela a dica oficial da questão atual',
      tipo_efeito: 'DICA',
      valor_efeito: 1,
      preco_moedas: 10,
    },
    {
      nome: 'XXXXXXXXXXXX',
      descricao: 'Item SUPREMO desbloqueado apenas por conquista secreta',
      tipo_efeito: 'EASTER_EGG',
      valor_efeito: 999,
      preco_moedas: 9999,
    },
  ];

  const itensPorNome = new Map<string, { id: number; nome: string }>();

  for (const dadosItem of catalogoItens) {
    const existente = await prisma.itens.findFirst({
      where: { nome: dadosItem.nome },
    });

    const itemSalvo = existente
      ? await prisma.itens.update({
          where: { id: existente.id },
          data: {
            descricao: dadosItem.descricao,
            tipo_efeito: dadosItem.tipo_efeito,
            valor_efeito: dadosItem.valor_efeito,
            preco_moedas: dadosItem.preco_moedas,
          },
        })
      : await prisma.itens.create({
          data: dadosItem,
        });

    itensPorNome.set(itemSalvo.nome, itemSalvo);
  }

  const totalItensHeroi = await prisma.inventario_itens.count({
    where: { personagem_id: personagemHeroi.id },
  });

  if (totalItensHeroi === 0) {
    const itemPocao = itensPorNome.get('Poção de Vida');
    const itemCartas = itensPorNome.get('Cartas (Elimina 2)');

    if (itemPocao) {
      await prisma.inventario_itens.create({
        data: {
          personagem_id: personagemHeroi.id,
          item_id: itemPocao.id,
          quantidade: 1,
        },
      });
    }

    if (itemCartas) {
      await prisma.inventario_itens.create({
        data: {
          personagem_id: personagemHeroi.id,
          item_id: itemCartas.id,
          quantidade: 1,
        },
      });
    }
  }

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

  const disciplinaFrontend = await prisma.disciplinas.upsert({
    where: { nome: 'Front-end' },
    update: {},
    create: {
      nome: 'Front-end',
      descricao: 'Interfaces web, React, CSS e experiência do usuário',
    },
  });

  const disciplinaDados = await prisma.disciplinas.upsert({
    where: { nome: 'Dados' },
    update: {},
    create: {
      nome: 'Dados',
      descricao: 'Banco de dados relacional, SQL e análise de dados',
    },
  });

  const disciplinaIA = await prisma.disciplinas.upsert({
    where: { nome: 'IA' },
    update: {},
    create: {
      nome: 'IA',
      descricao: 'Inteligência Artificial, aprendizado de máquina e LLMs',
    },
  });

  const disciplinaLogica = await prisma.disciplinas.upsert({
    where: { nome: 'Lógica' },
    update: {},
    create: {
      nome: 'Lógica',
      descricao: 'Algoritmos, estruturas de decisão e raciocínio lógico',
    },
  });

  const sala1 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 316 },
    update: {
      nome: 'Sala - Back-end',
      chefe_nome: 'Sildenir',
      materia_foco: 'back_end',
      xp_recompensa: 100,
      moedas_recompensa: 50,
      dano_base_erro: 10,
      boss_final: false,
      rank_minimo_id: rankEstagiario.id,
      disciplina_id: disciplinaBackend.id,
    },
    create: {
      numero_sala: 316,
      nome: 'Sala - Back-end',
      chefe_nome: 'Sildenir',
      materia_foco: 'back_end',
      xp_recompensa: 100,
      moedas_recompensa: 50,
      dano_base_erro: 10,
      boss_final: false,
      rank_minimo_id: rankEstagiario.id,
      disciplina_id: disciplinaBackend.id,
    },
  });

  const sala2 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 317 },
    update: {
      nome: 'Sala - Segurança',
      chefe_nome: 'Emilio',
      materia_foco: 'seguranca',
      xp_recompensa: 50,
      moedas_recompensa: 50,
      dano_base_erro: 15,
      boss_final: false,
      rank_minimo_id: rankJunior.id,
      disciplina_id: disciplinaSeguranca.id,
    },
    create: {
      numero_sala: 317,
      nome: 'Sala - Segurança',
      chefe_nome: 'Emilio',
      materia_foco: 'seguranca',
      xp_recompensa: 50,
      moedas_recompensa: 50,
      dano_base_erro: 15,
      boss_final: false,
      rank_minimo_id: rankJunior.id,
      disciplina_id: disciplinaSeguranca.id,
    },
  });

  const sala3 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 318 },
    update: {
      nome: 'Sala - Front-end',
      chefe_nome: 'Eduardo',
      materia_foco: 'front_end',
      xp_recompensa: 100,
      moedas_recompensa: 60,
      dano_base_erro: 15,
      boss_final: false,
      rank_minimo_id: rankJunior.id,
      disciplina_id: disciplinaFrontend.id,
    },
    create: {
      numero_sala: 318,
      nome: 'Sala - Front-end',
      chefe_nome: 'Eduardo',
      materia_foco: 'front_end',
      xp_recompensa: 100,
      moedas_recompensa: 60,
      dano_base_erro: 15,
      boss_final: false,
      rank_minimo_id: rankJunior.id,
      disciplina_id: disciplinaFrontend.id,
    },
  });

  const sala4 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 319 },
    update: {
      nome: 'Sala - Dados',
      chefe_nome: 'Eevee',
      materia_foco: 'dados',
      xp_recompensa: 120,
      moedas_recompensa: 70,
      dano_base_erro: 20,
      boss_final: false,
      rank_minimo_id: rankPleno.id,
      disciplina_id: disciplinaDados.id,
    },
    create: {
      numero_sala: 319,
      nome: 'Sala - Dados',
      chefe_nome: 'Eevee',
      materia_foco: 'dados',
      xp_recompensa: 120,
      moedas_recompensa: 70,
      dano_base_erro: 20,
      boss_final: false,
      rank_minimo_id: rankPleno.id,
      disciplina_id: disciplinaDados.id,
    },
  });

  const sala5 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 320 },
    update: {
      nome: 'Sala - IA',
      chefe_nome: 'Gabriel',
      materia_foco: 'ia',
      xp_recompensa: 150,
      moedas_recompensa: 80,
      dano_base_erro: 20,
      boss_final: false,
      rank_minimo_id: rankPleno.id,
      disciplina_id: disciplinaIA.id,
    },
    create: {
      numero_sala: 320,
      nome: 'Sala - IA',
      chefe_nome: 'Gabriel',
      materia_foco: 'ia',
      xp_recompensa: 150,
      moedas_recompensa: 80,
      dano_base_erro: 20,
      boss_final: false,
      rank_minimo_id: rankPleno.id,
      disciplina_id: disciplinaIA.id,
    },
  });

  const sala6 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 321 },
    update: {
      nome: 'Sala - Lógica',
      chefe_nome: 'Cavalo',
      materia_foco: 'logica',
      xp_recompensa: 180,
      moedas_recompensa: 90,
      dano_base_erro: 25,
      boss_final: false,
      rank_minimo_id: rankSenior.id,
      disciplina_id: disciplinaLogica.id,
    },
    create: {
      numero_sala: 321,
      nome: 'Sala - Lógica',
      chefe_nome: 'Cavalo',
      materia_foco: 'logica',
      xp_recompensa: 180,
      moedas_recompensa: 90,
      dano_base_erro: 25,
      boss_final: false,
      rank_minimo_id: rankSenior.id,
      disciplina_id: disciplinaLogica.id,
    },
  });

  const sala7 = await prisma.salas_desafio.upsert({
    where: { numero_sala: 322 },
    update: {
      nome: 'Sala do Boss Final',
      chefe_nome: 'Diego',
      materia_foco: 'logica',
      xp_recompensa: 300,
      moedas_recompensa: 150,
      dano_base_erro: 30,
      boss_final: true,
      rank_minimo_id: rankSenior.id,
      disciplina_id: disciplinaLogica.id,
    },
    create: {
      numero_sala: 322,
      nome: 'Sala do Boss Final',
      chefe_nome: 'Diego',
      materia_foco: 'logica',
      xp_recompensa: 300,
      moedas_recompensa: 150,
      dano_base_erro: 30,
      boss_final: true,
      rank_minimo_id: rankSenior.id,
      disciplina_id: disciplinaLogica.id,
    },
  });

  const questoesPorSala: Array<{
    sala_id: number;
    topico_atributo: tipo_topico_questao;
    enunciado: string;
    opcao_a: string;
    opcao_b: string;
    opcao_c: string;
    opcao_d: string;
    resposta_correta: 'A' | 'B' | 'C' | 'D';
    dica_texto: string;
  }> = [
    // Sala 316 - Back-end (5 questões)
    {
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
    {
      sala_id: sala1.id,
      topico_atributo: 'back_end',
      enunciado: 'Qual código de status HTTP indica que um novo recurso foi criado com sucesso?',
      opcao_a: '200 OK',
      opcao_b: '201 Created',
      opcao_c: '204 No Content',
      opcao_d: '404 Not Found',
      resposta_correta: 'B',
      dica_texto: 'Fica na família 2xx logo após o 200.',
    },
    {
      sala_id: sala1.id,
      topico_atributo: 'back_end',
      enunciado: 'Qual método HTTP é idempotente e costuma atualizar apenas parte de um recurso?',
      opcao_a: 'POST',
      opcao_b: 'CONNECT',
      opcao_c: 'PATCH',
      opcao_d: 'TRACE',
      resposta_correta: 'C',
      dica_texto: 'Lembra a ideia de aplicar um remendo parcial nos campos enviados.',
    },
    {
      sala_id: sala1.id,
      topico_atributo: 'back_end',
      enunciado: 'No NestJS, qual recurso intercepta requisições antes do controller para validar autenticação?',
      opcao_a: 'Guard',
      opcao_b: 'Entity',
      opcao_c: 'Repository',
      opcao_d: 'Migration',
      resposta_correta: 'A',
      dica_texto: 'Seu nome significa literalmente "guardião" de rotas.',
    },
    {
      sala_id: sala1.id,
      topico_atributo: 'back_end',
      enunciado: 'Qual código HTTP representa erro de validação ou sintaxe enviada pelo cliente?',
      opcao_a: '400 Bad Request',
      opcao_b: '401 Unauthorized',
      opcao_c: '403 Forbidden',
      opcao_d: '500 Internal Server Error',
      resposta_correta: 'A',
      dica_texto: 'É o primeiro código da faixa 4xx.',
    },

    // Sala 317 - Segurança (5 questões)
    {
      sala_id: sala2.id,
      topico_atributo: 'seguranca',
      enunciado: 'Para que serve armazenar o hash criptográfico da senha no banco de dados?',
      opcao_a: 'Deixar a senha mais curta',
      opcao_b: 'Impedir que senhas em texto puro sejam lidas em caso de vazamento',
      opcao_c: 'Acelerar o login sem usar rede',
      opcao_d: 'Permitir recuperar a senha original por e-mail',
      resposta_correta: 'B',
      dica_texto: 'Hash é uma função de mão única que protege credenciais.',
    },
    {
      sala_id: sala2.id,
      topico_atributo: 'seguranca',
      enunciado: 'Qual ataque explora campos de entrada não tratados para executar comandos no banco de dados?',
      opcao_a: 'DDoS',
      opcao_b: 'Phishing',
      opcao_c: 'SQL Injection',
      opcao_d: 'Clickjacking',
      resposta_correta: 'C',
      dica_texto: 'Envolve injetar código SQL malicioso em parâmetros.',
    },
    {
      sala_id: sala2.id,
      topico_atributo: 'seguranca',
      enunciado: 'Qual é a diferença principal entre HTTP 401 e HTTP 403?',
      opcao_a: '401 é falta de autenticação válida; 403 é usuário autenticado sem permissão',
      opcao_b: '401 é rota não encontrada; 403 é servidor fora do ar',
      opcao_c: '401 bloqueia apenas POST; 403 bloqueia apenas GET',
      opcao_d: 'Não existe diferença prática entre eles',
      resposta_correta: 'A',
      dica_texto: 'Pense em "quem você é?" (401) versus "você não pode entrar aqui" (403).',
    },
    {
      sala_id: sala2.id,
      topico_atributo: 'seguranca',
      enunciado: 'O que garante o protocolo HTTPS em comparação ao HTTP puro?',
      opcao_a: 'Compressão automática de imagens',
      opcao_b: 'Criptografia e integridade dos dados em trânsito via TLS',
      opcao_c: 'Execução de JavaScript no servidor',
      opcao_d: 'Eliminação da necessidade de autenticação',
      resposta_correta: 'B',
      dica_texto: 'O "S" vem de Secure, usando certificados TLS/SSL.',
    },
    {
      sala_id: sala2.id,
      topico_atributo: 'seguranca',
      enunciado: 'Em um JWT, qual parte é usada para verificar se o token não foi adulterado?',
      opcao_a: 'Header',
      opcao_b: 'Payload',
      opcao_c: 'Signature (Assinatura)',
      opcao_d: 'Query String',
      resposta_correta: 'C',
      dica_texto: 'É a terceira parte do token, gerada com a chave secreta.',
    },

    // Sala 318 - Front-end (5 questões)
    {
      sala_id: sala3.id,
      topico_atributo: 'front_end',
      enunciado: 'No React, qual hook armazena um estado que dispara nova renderização ao ser atualizado?',
      opcao_a: 'useEffect',
      opcao_b: 'useState',
      opcao_c: 'useRef',
      opcao_d: 'useMemo',
      resposta_correta: 'B',
      dica_texto: 'Seu nome indica diretamente "usar estado".',
    },
    {
      sala_id: sala3.id,
      topico_atributo: 'front_end',
      enunciado: 'No JSX, qual atributo substitui o atributo HTML "class"?',
      opcao_a: 'class',
      opcao_b: 'styleName',
      opcao_c: 'className',
      opcao_d: 'cssClass',
      resposta_correta: 'C',
      dica_texto: '"class" é palavra reservada em JavaScript.',
    },
    {
      sala_id: sala3.id,
      topico_atributo: 'front_end',
      enunciado: 'Qual propriedade do CSS Flexbox alinha os itens ao longo do eixo principal?',
      opcao_a: 'align-items',
      opcao_b: 'justify-content',
      opcao_c: 'flex-wrap',
      opcao_d: 'place-self',
      resposta_correta: 'B',
      dica_texto: 'Em linha horizontal padrão, controla o espaçamento da esquerda para a direita.',
    },
    {
      sala_id: sala3.id,
      topico_atributo: 'front_end',
      enunciado: 'Para que serve a prop "key" ao renderizar listas com .map() no React?',
      opcao_a: 'Criptografar os dados exibidos no DOM',
      opcao_b: 'Ajudar o React a identificar cada item alterado, adicionado ou removido',
      opcao_c: 'Definir o atalho de teclado do elemento',
      opcao_d: 'Ordenar o array automaticamente em ordem alfabética',
      resposta_correta: 'B',
      dica_texto: 'É usada na reconciliação do Virtual DOM.',
    },
    {
      sala_id: sala3.id,
      topico_atributo: 'front_end',
      enunciado: 'Qual hook do React é indicado para executar efeitos colaterais como buscar dados após montar o componente?',
      opcao_a: 'useEffect',
      opcao_b: 'useCallback',
      opcao_c: 'useId',
      opcao_d: 'useReducer',
      resposta_correta: 'A',
      dica_texto: 'O nome vem de "side effects".',
    },

    // Sala 319 - Dados (5 questões)
    {
      sala_id: sala4.id,
      topico_atributo: 'dados',
      enunciado: 'Qual comando SQL é usado para consultar registros em uma tabela?',
      opcao_a: 'INSERT',
      opcao_b: 'UPDATE',
      opcao_c: 'SELECT',
      opcao_d: 'DELETE',
      resposta_correta: 'C',
      dica_texto: 'Significa "selecionar" colunas e linhas.',
    },
    {
      sala_id: sala4.id,
      topico_atributo: 'dados',
      enunciado: 'Em SQL, qual cláusula filtra linhas antes de qualquer agrupamento com GROUP BY?',
      opcao_a: 'WHERE',
      opcao_b: 'ORDER BY',
      opcao_c: 'LIMIT',
      opcao_d: 'JOIN',
      resposta_correta: 'A',
      dica_texto: 'Diferente de HAVING, atua registro a registro antes de agrupar.',
    },
    {
      sala_id: sala4.id,
      topico_atributo: 'dados',
      enunciado: 'Qual tipo de relacionamento exige normalmente uma tabela associativa intermediária no modelo relacional?',
      opcao_a: '1:1 (Um para Um)',
      opcao_b: '1:N (Um para Muitos)',
      opcao_c: 'N:N (Muitos para Muitos)',
      opcao_d: 'Auto-referência simples 1:1',
      resposta_correta: 'C',
      dica_texto: 'Exemplo clássico: perfis e permissões.',
    },
    {
      sala_id: sala4.id,
      topico_atributo: 'dados',
      enunciado: 'Para que serve uma chave estrangeira (FOREIGN KEY) em um banco relacional?',
      opcao_a: 'Garantir integridade referencial entre registros de tabelas relacionadas',
      opcao_b: 'Compactar textos longos automaticamente',
      opcao_c: 'Substituir a chave primária por números aleatórios',
      opcao_d: 'Permitir consultas sem índice no disco',
      resposta_correta: 'A',
      dica_texto: 'Impede referências órfãs para IDs que não existem na tabela pai.',
    },
    {
      sala_id: sala4.id,
      topico_atributo: 'dados',
      enunciado: 'Qual medida estatística representa o valor que aparece com maior frequência em um conjunto de dados?',
      opcao_a: 'Média',
      opcao_b: 'Mediana',
      opcao_c: 'Moda',
      opcao_d: 'Variância',
      resposta_correta: 'C',
      dica_texto: 'Lembra o que está "na moda", ou seja, o mais repetido.',
    },

    // Sala 320 - IA (5 questões)
    {
      sala_id: sala5.id,
      topico_atributo: 'ia',
      enunciado: 'Como se chama o fenômeno em que um modelo de linguagem gera uma informação falsa com aparência convincente?',
      opcao_a: 'Alucinação',
      opcao_b: 'Compilação',
      opcao_c: 'Indexação',
      opcao_d: 'Serialização',
      resposta_correta: 'A',
      dica_texto: 'É o termo clássico para respostas inventadas por LLMs.',
    },
    {
      sala_id: sala5.id,
      topico_atributo: 'ia',
      enunciado: 'Como é chamado o conjunto de dados usado para ajustar os parâmetros de um modelo de Machine Learning?',
      opcao_a: 'Dados de Backup',
      opcao_b: 'Dados de Treino',
      opcao_c: 'Dados de Cache',
      opcao_d: 'Dados de Log',
      resposta_correta: 'B',
      dica_texto: 'É a etapa anterior à validação e ao teste.',
    },
    {
      sala_id: sala5.id,
      topico_atributo: 'ia',
      enunciado: 'O que acontece quando um modelo sofre de overfitting (sobreajuste)?',
      opcao_a: 'Ele aprende muito bem os ruídos do treino, mas generaliza mal para dados novos',
      opcao_b: 'Ele não consegue aprender nem os dados de treino',
      opcao_c: 'Ele executa em tempo constante O(1)',
      opcao_d: 'Ele apaga automaticamente os pesos da rede',
      resposta_correta: 'A',
      dica_texto: 'É como decorar a prova sem entender a matéria.',
    },
    {
      sala_id: sala5.id,
      topico_atributo: 'ia',
      enunciado: 'Qual abordagem de aprendizado utiliza dados rotulados com entrada e saída esperada?',
      opcao_a: 'Aprendizado Não Supervisionado',
      opcao_b: 'Aprendizado Supervisionado',
      opcao_c: 'Busca em Largura',
      opcao_d: 'Compressão sem Perdas',
      resposta_correta: 'B',
      dica_texto: 'Os rótulos funcionam como um "supervisor" indicando a resposta correta.',
    },
    {
      sala_id: sala5.id,
      topico_atributo: 'ia',
      enunciado: 'O que significa a técnica RAG (Retrieval-Augmented Generation) em aplicações com LLMs?',
      opcao_a: 'Treinar o modelo do zero a cada pergunta',
      opcao_b: 'Recuperar contexto relevante de uma base externa antes de gerar a resposta',
      opcao_c: 'Converter imagens em áudio em tempo real',
      opcao_d: 'Remover todas as camadas ocultas de uma rede neural',
      resposta_correta: 'B',
      dica_texto: '"Retrieval" significa recuperar documentos para embasar a geração.',
    },

    // Sala 321 - Lógica (5 questões)
    {
      sala_id: sala6.id,
      topico_atributo: 'logica',
      enunciado: 'Em JavaScript, qual é o resultado da expressão booleana (true && false)?',
      opcao_a: 'true',
      opcao_b: 'false',
      opcao_c: 'null',
      opcao_d: 'undefined',
      resposta_correta: 'B',
      dica_texto: 'No operador E (&&), ambos os lados precisam ser verdadeiros.',
    },
    {
      sala_id: sala6.id,
      topico_atributo: 'logica',
      enunciado: 'Quantas vezes o laço "for (let i = 0; i < 3; i++)" executa o seu bloco?',
      opcao_a: '2 vezes',
      opcao_b: '3 vezes',
      opcao_c: '4 vezes',
      opcao_d: 'Infinitas vezes',
      resposta_correta: 'B',
      dica_texto: 'Os valores de i serão 0, 1 e 2.',
    },
    {
      sala_id: sala6.id,
      topico_atributo: 'logica',
      enunciado: 'Qual estrutura de dados segue estritamente o princípio LIFO (Last In, First Out)?',
      opcao_a: 'Fila (Queue)',
      opcao_b: 'Pilha (Stack)',
      opcao_c: 'Tabela Hash',
      opcao_d: 'Grafo Direcionado',
      resposta_correta: 'B',
      dica_texto: 'Pense em uma pilha de pratos: o último colocado é o primeiro a sair.',
    },
    {
      sala_id: sala6.id,
      topico_atributo: 'logica',
      enunciado: 'Qual é a complexidade de tempo da busca binária em um vetor ordenado de N elementos?',
      opcao_a: 'O(1)',
      opcao_b: 'O(log N)',
      opcao_c: 'O(N)',
      opcao_d: 'O(N²)',
      resposta_correta: 'B',
      dica_texto: 'A cada comparação, o espaço de busca cai pela metade.',
    },
    {
      sala_id: sala6.id,
      topico_atributo: 'logica',
      enunciado: 'Qual estrutura de dados segue o princípio FIFO (First In, First Out)?',
      opcao_a: 'Pilha (Stack)',
      opcao_b: 'Fila (Queue)',
      opcao_c: 'Árvore Binária',
      opcao_d: 'Conjunto (Set)',
      resposta_correta: 'B',
      dica_texto: 'O primeiro a entrar é o primeiro a ser atendido.',
    },

    // Sala 322 - Boss Final Diego (5 questões)
    {
      sala_id: sala7.id,
      topico_atributo: 'logica',
      enunciado: 'Em lógica proposicional, quando a negação de (P && Q) é equivalente pela Lei de De Morgan?',
      opcao_a: '(!P && !Q)',
      opcao_b: '(!P || !Q)',
      opcao_c: '(P || Q)',
      opcao_d: '(P && !Q)',
      resposta_correta: 'B',
      dica_texto: 'Ao negar um E, os termos são negados e o operador vira OU.',
    },
    {
      sala_id: sala7.id,
      topico_atributo: 'back_end',
      enunciado: 'Para garantir atomicidade em operações críticas (ex.: debitar moedas e entregar item), o banco deve usar:',
      opcao_a: 'Transação (ACID)',
      opcao_b: 'Console.log assíncrono',
      opcao_c: 'Variável global em memória',
      opcao_d: 'Apenas requisições GET em paralelo',
      resposta_correta: 'A',
      dica_texto: 'Tudo ocorre junto ou tudo é revertido (rollback).',
    },
    {
      sala_id: sala7.id,
      topico_atributo: 'seguranca',
      enunciado: 'Por que regras de saldo e cálculo de dano devem ser validadas no servidor e nunca apenas no cliente?',
      opcao_a: 'Porque o navegador não suporta números inteiros',
      opcao_b: 'Porque requisições vindas do cliente podem ser manipuladas pelo usuário',
      opcao_c: 'Porque o CSS impede cálculos matemáticos',
      opcao_d: 'Para deixar o JSON maior na rede',
      resposta_correta: 'B',
      dica_texto: 'Nunca confie apenas na validação do front-end.',
    },
    {
      sala_id: sala7.id,
      topico_atributo: 'dados',
      enunciado: 'Qual propriedade ACID garante que os dados confirmados por uma transação permaneçam salvos mesmo após queda de energia?',
      opcao_a: 'Atomicidade',
      opcao_b: 'Consistência',
      opcao_c: 'Isolamento',
      opcao_d: 'Durabilidade',
      resposta_correta: 'D',
      dica_texto: 'Refere-se ao "D" da sigla ACID.',
    },
    {
      sala_id: sala7.id,
      topico_atributo: 'logica',
      enunciado: 'Qual é o valor de retorno padrão da função recursiva f(n) = n === 0 ? 1 : n * f(n - 1) para f(4)?',
      opcao_a: '12',
      opcao_b: '16',
      opcao_c: '24',
      opcao_d: '120',
      resposta_correta: 'C',
      dica_texto: 'Essa função calcula o fatorial de 4 (4 × 3 × 2 × 1).',
    },
  ];

  let primeiraQuestaoSala1Id: number | null = null;

  for (const questao of questoesPorSala) {
    const existente = await prisma.quiz_questoes.findFirst({
      where: {
        sala_id: questao.sala_id,
        enunciado: questao.enunciado,
      },
    });

    const salva = existente
      ? await prisma.quiz_questoes.update({
          where: { id: existente.id },
          data: {
            topico_atributo: questao.topico_atributo,
            opcao_a: questao.opcao_a,
            opcao_b: questao.opcao_b,
            opcao_c: questao.opcao_c,
            opcao_d: questao.opcao_d,
            resposta_correta: questao.resposta_correta,
            dica_texto: questao.dica_texto,
          },
        })
      : await prisma.quiz_questoes.create({
          data: questao,
        });

    if (questao.sala_id === sala1.id && primeiraQuestaoSala1Id === null) {
      primeiraQuestaoSala1Id = salva.id;
    }
  }

  const totalTentativasHeroi = await prisma.tentativas_sala.count({
    where: { personagem_id: personagemHeroi.id },
  });

  if (totalTentativasHeroi === 0 && primeiraQuestaoSala1Id !== null) {
    await prisma.tentativas_sala.create({
      data: {
        sala_id: sala1.id,
        personagem_id: personagemHeroi.id,
        questao_atual_id: primeiraQuestaoSala1Id,
        status: 'EM_ANDAMENTO',
        vida_restante: 100,
        acertos: 0,
        erros: 0,
        pulos_restantes: 1,
      },
    });
  }

  const conquistasIniciais = [
    {
      nome: 'Em busca do trabalho infinito',
      descricao: 'Parabens voce finalmente completou a sala do Eevee',
      recompensa: 50,
      tipo_regra: 'VENCER_SALA' as const,
      meta_valor: 1,
      sala_id: sala4.id,
    },
    {
      nome: 'Diploma Desbloqueado (Ou quase...)',
      descricao: 'Derrotou o Final Boss e concluiu sem trancar o curso...',
      recompensa: 150,
      tipo_regra: 'VENCER_ULTIMA_SALA' as const,
      meta_valor: 1,
      sala_id: sala7.id,
    },
    {
      nome: 'MegaBrain Unlocked',
      descricao: 'Parabens voce zerou o jogo sem errar nenhuma questao, voce tem um verdadeiro Big Brain',
      recompensa: 300,
      tipo_regra: 'ZERO_ERROS' as const,
      meta_valor: 1,
      sala_id: sala7.id,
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
      meta_valor: 6,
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