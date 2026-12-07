import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTentativasDto } from './dto/create-tentativas_sala.dto.js';
import { FindTentativasQueryDto } from './dto/find-tentativas-query.dto.js';
import { ResponderTentativaDto } from './dto/responder-tentativa.dto.js';
import { TentativasSalaRepository } from './tentativas_sala.repository.js';
import { UpdateTentativasDto } from './dto/update-tentativas_sala.dto.js';
import type { personagens, salas_desafio } from '../generated/prisma/client.js';

@Injectable()
export class TentativasSalaService {
  constructor(private readonly repository: TentativasSalaRepository) {}

  async create(data : CreateTentativasDto, usuarioId: number) {
    if (data.sala_id == null || data.personagem_id == null) {
      throw new BadRequestException('Os IDs da sala e do personagem devem ser informados.');
    }

    const personagem = await this.repository.buscarPersonagemPorId(data.personagem_id);
    if (!personagem) {
      throw new NotFoundException('Personagem informado não foi encontrado.');
    }
    if (personagem.usuario_id !== usuarioId) {
      throw new ForbiddenException('Esse personagem não pertence a você.');
    }

    const sala = await this.repository.buscarSalaPorId(data.sala_id);
    if (!sala) {
      throw new NotFoundException('Sala de desafio informada não foi encontrada.');
    }

    if (Number(personagem.rank_id ?? 0) < Number(sala.rank_minimo_id ?? 0)) {
      throw new BadRequestException('Nível/Ranking insuficiente para acessar esta sala!');
    }

    const jaPassouNessaSala = await this.repository.verificarSeJaFezAFase(personagem.id, sala.id);
    if (jaPassouNessaSala) {
      throw new BadRequestException('Esta sala já foi concluida');
    }

    // F5 ou URL direta: continua a tentativa aberta, sem resetar a vida.
    const emAndamento = await this.repository.buscarTentativaEmAndamento(personagem.id, sala.id);
    if (emAndamento) {
      return emAndamento;
    }

    const primeiraQuestao = await this.repository.buscarProximaQuestao(sala.id);
    if (!primeiraQuestao) {
      throw new BadRequestException('Essa sala ainda não tem questões.');
    }

    const vidaMaxima = Math.min(personagem.vida_maxima ?? 100, 100);
    let vidaInicial = Math.min(personagem.vida_atual ?? vidaMaxima, vidaMaxima);
    if (vidaInicial <= 0) {
      vidaInicial = vidaMaxima;
      await this.repository.atualizarVidaPersonagem(personagem.id, vidaInicial);
    }

    return this.repository.criar({
      ...data,
      questao_atual_id: primeiraQuestao.id,
      vida_restante: vidaInicial,
      status: 'EM_ANDAMENTO',
      acertos: 0,
      erros: 0,
    });
  }

  async findAll(filtros: FindTentativasQueryDto) {
    return this.repository.listarComFiltrosEPaginacao(filtros);
  }
  
  async findById(id: number) {
    const tentativa = await this.repository.buscarPorId(id);
    if (!tentativa) {
      throw new NotFoundException('Tentativa de sala não encontrada.');
    }
    return tentativa;
  }

  async update(id: number, data: UpdateTentativasDto) {
    await this.findById(id);

    if (data.personagem_id !== undefined && data.personagem_id !== null) {
      const personagem = await this.repository.buscarPersonagemPorId(data.personagem_id);
      if (!personagem) {
        throw new NotFoundException('Personagem informado não foi encontrado.');
      }
    }

    if (data.sala_id !== undefined && data.sala_id !== null) {
      const sala = await this.repository.buscarSalaPorId(data.sala_id);
      if (!sala) {
        throw new NotFoundException('Sala de desafio informada não foi encontrada.');
      }
    }

    if (data.vida_restante !== undefined) {
      data.vida_restante = Math.min(data.vida_restante, 100);
    }

    return this.repository.atualizar(id, data);
  }

  async remove(id: number) {
    await this.findById(id);
    await this.repository.remover(id);
    return { mensagem: 'Tentativa de sala removida com sucesso.' };
  }

  async CalcularDanoBaseadoNaEspecializacao(data: ResponderTentativaDto): Promise<number> {
    
    const personagem = await this.repository.buscarPersonagemPorTentativaId(data.id);
    const sala = await this.repository.buscarSalaPorTentativaId(data.id);
    
    if (!personagem) {
      throw new NotFoundException('Personagem informado não foi encontrado.');
    }
    if (personagem.especializacao_id == null) {
      throw new BadRequestException('O personagem não possui especialização.');
    }
    
    const ranking = personagem?.rank_id;
    if (ranking == null || !ranking) {
      throw new BadRequestException('O personagem não possui ranking definido.');
    }

    const especilizacaoDoUsuario = await this.repository.buscarEspecializacaoPorId(personagem.especializacao_id);
    const questao = await this.repository.buscarQuestaoPorId(data.questao_id);
    let dano = (sala?.dano_base_erro || 5) * ranking;

    if (!questao) {
      throw new NotFoundException('Questão informada não foi encontrada.');
    }
    
    if (questao.sala_id !== sala?.id) {
      throw new BadRequestException('Essa questão não pertence à sala da tentativa.');
    }
    
    if(data.alternativa_escolhida === questao.resposta_correta){
      console.log({ message: 'Resposta certa' });
      return 0;
    }

    if(especilizacaoDoUsuario?.atributo_penalidade === questao.topico_atributo){
        dano = dano * 2;
        console.log({message: 'Resposta errada, você recebeu uma penalidade de dobro de dano'});
    }
    else{
        console.log({message: 'Resposta errada, porém sem penalidade de dano.'});
    }
    return dano;
  }

  async LogicaJogo(data: ResponderTentativaDto){
    const personagem = await this.repository.buscarPersonagemPorTentativaId(data.id);
    const sala = await this.repository.buscarSalaPorTentativaId(data.id);
    const tentativa = await this.repository.buscarPorId(data.id);
    const ranking =  Number(personagem?.rank_id);
    
    if (!tentativa) {
      throw new NotFoundException('Tentativa não encontrada.');
    }

    if (!sala) {
      throw new NotFoundException('Sala não encontrada.');
    }

    if (!personagem) {
      throw new NotFoundException('Personagem não encontrado.');
    }

    const jaPassouNessaSala = await this.repository.verificarSeJaFezAFase(personagem.id, sala.id, tentativa.id);
    if (jaPassouNessaSala) {
      throw new BadRequestException('Esta sala já foi concluida');
    }

    if (ranking < Number(sala?.rank_minimo_id)) {
      throw new ForbiddenException('Nível/Ranking insuficiente para acessar esta sala!');
    }

    if (tentativa?.status === 'DERROTA') {
      if ((sala?.chefe_nome)?.includes('Diego')) {
        await this.repository.deletarInventarioDoPersonagemId(personagem.id);
        throw new BadRequestException('O Boss Diego derrotou você e destruiu seus itens!');
      }

      return { message: 'Você foi derrotado' };
    } 
    else if (tentativa?.status === 'EM_ANDAMENTO') {
      if (tentativa.questao_atual_id && data.questao_id !== tentativa.questao_atual_id) {
        throw new BadRequestException('Responda a questão atual da tentativa.');
      }

      const dano = await this.CalcularDanoBaseadoNaEspecializacao(data);
      const tentativaAtualizada = await this.verificaSeUsuarioEstaVivo(data, dano);

      const vidaMaxima = Math.min(personagem.vida_maxima ?? 100, 100);
      const vidaDoHud =
        tentativaAtualizada.status === 'DERROTA' ? vidaMaxima : tentativaAtualizada.vida_restante;
      await this.repository.atualizarVidaPersonagem(personagem.id, vidaDoHud);
      const progresso = {
        dano_sofrido: dano,
        vida_restante: tentativaAtualizada.vida_restante,
        status: tentativaAtualizada.status,
        questao_atual_id: tentativaAtualizada.questao_atual_id,
        acertos: tentativaAtualizada.acertos,
        erros: tentativaAtualizada.erros,
      };

      if (tentativaAtualizada.status === 'VITORIA') {
        await this.darRecompensa(personagem, sala, tentativa.id);
        return { message: 'Parabéns você venceu a fase', ...progresso };
      }

      if (tentativaAtualizada.status === 'DERROTA' && sala.boss_final) {
        await this.repository.deletarInventarioDoPersonagemId(personagem.id);
        return { message: 'O Boss Diego derrotou você e destruiu seus itens!', ...progresso };
      }

      return { message: 'Resposta processada com sucesso', ...progresso };
    } 
    else if (tentativa?.status === 'VITORIA') {
      if (tentativa.finalizado_em) {
        throw new BadRequestException('Esta sala já foi concluida');
      }
      await this.darRecompensa(personagem, sala, tentativa.id);
      return {message: 'Parabéns você venceu a fase'}
    }
    else{
      return {message: 'Status tentativas incorreto'}
    }
  }

  async darRecompensa(personagem: personagens, sala: salas_desafio, tentativaId: number) {
    const xpAtual = Number(personagem.xp_atual ?? 0) + sala.xp_recompensa;
    const moedas = Number(personagem.moedas ?? 0) + sala.moedas_recompensa;
    const ranking = await this.checkSeUpou(xpAtual);
    await this.repository.atualizarPersonagem(personagem.id, xpAtual, moedas, ranking);
    await this.repository.finalizarTentativa(tentativaId);
  }
    
  async checkSeUpou(xp: number){
    if(xp >= 300 ){
      return 4;
    }
    if(xp >= 200 ){
      return 3;
    }
    if(xp >= 100 ){
      return 2;
    }
    return 1;  
  }

  async verificaSeUsuarioEstaVivo(data: ResponderTentativaDto, dano: number){
    const tentativa = await this.repository.buscarPorId(data.id)
    let vidaAtual = (tentativa?.vida_restante ?? 0) - dano;
    let statusTentativa = tentativa?.status;
    let questaoAtualId = tentativa?.questao_atual_id;

    if(!statusTentativa){
      throw new ForbiddenException('Status da tentativa não encontrada');
    }

    if(vidaAtual <= 0){
      vidaAtual = 0;
      statusTentativa = 'DERROTA'; 
      console.log({message: 'Acabou  sua vida, você morreu'});
    }
    else if(dano === 0){
      const proximaQuestao = await this.repository.buscarProximaQuestao(Number(tentativa?.sala_id), data.questao_id);
      if(proximaQuestao){
        questaoAtualId = proximaQuestao.id;
      }
      else{
        statusTentativa = 'VITORIA';
      }
    }

    if(vidaAtual > 100){
      vidaAtual = 100;
      console.log({message: 'Você atingiu a vida máxima, sua vida retornou a 100'});
    }

    return this.repository.atualizar(data.id,{
      vida_restante: vidaAtual,
      status: statusTentativa,
      questao_atual_id: questaoAtualId ?? undefined,
      acertos: (tentativa?.acertos ?? 0) + (dano > 0 ? 0 : 1),
      erros: (tentativa?.erros ?? 0) + (dano > 0 ? 1 : 0),
    }); 
  }

  async respostaUsuario(data: ResponderTentativaDto, usuarioId: number){
    const personagem = await this.repository.buscarPersonagemPorTentativaId(data.id);

    if (!personagem) {
      throw new NotFoundException('Personagem informado não foi encontrado.');
    }

    if (personagem.usuario_id !== usuarioId) {
      throw new ForbiddenException('Essa tentativa não pertence a você.');
    }

    return this.LogicaJogo(data);
  }

  async pularQuestao(tentativaId: number, usuarioId: number) {
    const tentativa = await this.findById(tentativaId);
    const personagem = await this.repository.buscarPersonagemPorTentativaId(tentativaId);
    const sala = await this.repository.buscarSalaPorTentativaId(tentativaId);

    if (!personagem) {
      throw new NotFoundException('Personagem informado não foi encontrado.');
    }

    if (personagem.usuario_id !== usuarioId) {
      throw new ForbiddenException('Essa tentativa não pertence a você.');
    }

    if (!sala) {
      throw new NotFoundException('Sala não encontrada.');
    }

    if (tentativa.status !== 'EM_ANDAMENTO') {
      throw new BadRequestException('Só é possível pular questão em uma tentativa em andamento.');
    }

    if ((tentativa.pulos_restantes ?? 0) <= 0) {
      throw new BadRequestException('Você não possui pulos restantes nesta tentativa.');
    }

    const pulosRestantes = (tentativa.pulos_restantes ?? 0) - 1;
    const proximaQuestao = await this.repository.buscarProximaQuestao(
      sala.id,
      tentativa.questao_atual_id ?? 0,
    );

    if (proximaQuestao) {
      const { resposta_correta: _oculta, ...questaoSemResposta } = proximaQuestao;
      await this.repository.atualizar(tentativaId, {
        questao_atual_id: proximaQuestao.id,
        pulos_restantes: pulosRestantes,
      });

      return {
        message: 'Questão pulada com sucesso.',
        pulos_restantes: pulosRestantes,
        status: 'EM_ANDAMENTO',
        proxima_questao: questaoSemResposta,
      };
    }

    await this.repository.atualizar(tentativaId, {
      status: 'VITORIA',
      pulos_restantes: pulosRestantes,
    });
    await this.darRecompensa(personagem, sala, tentativa.id);

    return {
      message: 'Última questão pulada! Parabéns, você venceu a fase.',
      pulos_restantes: pulosRestantes,
      status: 'VITORIA',
      proxima_questao: null,
    };
  }
}

