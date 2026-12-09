import { HABILIDADES, INIMIGOS } from '../game/balanceamento.js';
import type { ClasseHeroi, DadosHabilidade } from '../game/balanceamento.js';
import { Jogo, Progressao, RepositorioEmMemoria, RepositorioLocalStorage } from '../game/jogo.js';
import type { AcaoParaTela, ClasseParaTela, ContaParaTela, DadosConta, EstadoDaBatalha, PersonagemParaTela } from '../game/jogo.js';
import type { EventoDeCombate } from '../game/batalha.js';
import type { CharacterData, CharacterId, EldrathGameDataContract, ModeId, RosterValidation } from '../data/game-data.js';
import { createSaveArchive, SaveStore, type CampaignOutcome, type CampaignSave, type PlayerSaveProfile } from '../game/saves.js';

export interface BattleRequestConfig {
    mode: ModeId;
    characters: CharacterData[];
    resume?: boolean;
}

// Progresso de um herói da campanha exibido na tela de resultado.
export interface HeroProgress extends PersonagemParaTela {
    // Nível antes do XP desta batalha.
    nivelAnterior:number;
}

export interface ActiveCampaign {
    profileId:string;
    campaignId:string;
    accountId:string;
}

export interface EldrathGameRuntime {
    balance: { classes: ClasseParaTela[]; habilidades: typeof HABILIDADES; inimigos: typeof INIMIGOS };
    classes(): ClasseParaTela[];
    getState(): EstadoDaBatalha;
    getActions(): AcaoParaTela[];
    getEvents(): EventoDeCombate[];
    validateRoster(mode: ModeId | null, characterIds: CharacterId[]): RosterValidation;
    execute(nome: string, alvoId: string | null): EstadoDaBatalha;
    advanceAI(): EstadoDaBatalha;
    advanceStage(): EstadoDaBatalha;
    getHeroProgress(xpGanho:number): HeroProgress[];
    start(config: BattleRequestConfig): EstadoDaBatalha;
    synchronizeCatalog(): void;
    savesArePersistent(): boolean;
    listSaveProfiles(): PlayerSaveProfile[];
    getSaveProfile(profileId:string): PlayerSaveProfile;
    createSaveProfile(nickname:string): PlayerSaveProfile;
    createCampaign(profileId:string): CampaignSave;
    selectCampaign(profileId:string, campaignId:string): CampaignSave;
    getActiveCampaign(): ActiveCampaign | null;
    exportSave(profileId:string): string;
    importSave(raw:string): PlayerSaveProfile;
}

const CLASSE_POR_ID:Record<string, ClasseHeroi> = {
    guerreiro: 'Guerreiro',
    paladino: 'Paladino',
    curandeiro: 'Curandeiro',
    mago: 'Mago',
    barbaro: 'Barbaro',
    assassino: 'Assassino',
};
const ID_CONTA_LEGADA = 'abismo-de-eldrath-local';
let armazenamento:Storage | null = null;
try {
    armazenamento = window.localStorage;
    armazenamento.getItem('abismo-de-eldrath:saves');
} catch { armazenamento = null; }

let repositorio:RepositorioLocalStorage | RepositorioEmMemoria;
try {
    if (!armazenamento) throw new Error('O armazenamento local não está disponível.');
    repositorio = new RepositorioLocalStorage(armazenamento, 'abismo-de-eldrath:contas');
    repositorio.buscar('__teste_de_armazenamento__');
} catch {
    armazenamento = null;
    repositorio = new RepositorioEmMemoria();
}

const jogo = new Jogo(repositorio);
const saves = new SaveStore(armazenamento);
const eventos:EventoDeCombate[] = [];
jogo.aoRegistrarEvento((evento) => eventos.push(evento));
let campanhaAtiva:ActiveCampaign | null = null;

try {
    if (jogo.temConta(ID_CONTA_LEGADA)) saves.migrateLegacyAccount(ID_CONTA_LEGADA);
} catch { /* Uma falha de migração não apaga o save antigo. */ }

function classeDoPersonagem(id:string):ClasseHeroi {
    const classe = CLASSE_POR_ID[id];
    if (!classe) throw new Error('Classe desconhecida: ' + id);
    return classe;
}

function garantirConta(idConta:string, personagens:CharacterData[]):void {
    let conta:ContaParaTela;
    try {
        conta = jogo.abrirConta(idConta);
    } catch {
        conta = jogo.criarConta(idConta);
    }
    const cadastrados = new Set(conta.personagens.map((personagem) => personagem.classe));
    personagens.forEach((personagem) => {
        const classe = classeDoPersonagem(personagem.id);
        if (!cadastrados.has(classe)) {
            jogo.cadastrarPersonagem(idConta, classe, personagem.name);
            cadastrados.add(classe);
        }
    });
}

function activeCampaignData():{ profile:PlayerSaveProfile; campaign:CampaignSave } {
    if (!campanhaAtiva) throw new Error('Carregue ou crie um jogo antes de iniciar a campanha.');
    const profile = saves.getProfile(campanhaAtiva.profileId);
    const campaign = profile.campaigns.find((item) => item.id === campanhaAtiva?.campaignId);
    if (!campaign) throw new Error('A campanha ativa não foi encontrada.');
    return { profile, campaign };
}

function desfechoDaBatalha(estado:EstadoDaBatalha):CampaignOutcome | undefined {
    if (!estado.resultado) return undefined;
    if (estado.resultado.ladoVencedor === 0) return 'victory';
    return estado.resultado.ladoVencedor === null ? 'draw' : 'defeat';
}

function atualizarProgressoDaCampanha(estado:EstadoDaBatalha):EstadoDaBatalha {
    if (!campanhaAtiva) return estado;
    const { profile, campaign } = activeCampaignData();
    const pendente = estado.estagioPendente;
    // Com um estágio vencido aguardando avanço, o save já aponta para o próximo estágio:
    // recarregar a página retoma dali, sem repetir a luta vencida.
    const stage = pendente ? pendente.proximoEstagio : (estado.estagio?.atual ?? 1);
    const accruedXp = pendente ? pendente.xpAcumulado : (estado.estagio ? estado.estagio.xpAcumulado : campaign.accruedXp);
    const outcome = desfechoDaBatalha(estado);
    try {
        saves.updateCampaign(profile.id, campaign.id, {
            currentStage: stage,
            totalStages: estado.estagio?.total ?? campaign.totalStages,
            accruedXp,
            status: estado.resultado ? 'completed' : 'in-progress',
            result: estado.resultado?.motivo || (pendente ? pendente.motivo : ''),
            ...(outcome ? { outcome, rewardXp: estado.resultado?.xpPorHeroi ?? 0 } : {}),
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        window.dispatchEvent(new CustomEvent('eldrath:save:error', { detail: { message } }));
    }
    return estado;
}

function progressoDosHerois(xpGanho:number):HeroProgress[] {
    if (!campanhaAtiva) return [];
    const { campaign } = activeCampaignData();
    const selecionadas = new Set(campaign.selectedCharacterIds.map((id) => CLASSE_POR_ID[id]));
    const ganho = Math.max(0, xpGanho);
    return jogo.abrirConta(campaign.accountId).personagens
        .filter((personagem) => selecionadas.has(personagem.classe))
        .map((personagem) => ({ ...personagem, nivelAnterior: Progressao.nivelPorXp(Math.max(0, personagem.xp - ganho)) }));
}

function createCampaign(profileId:string):CampaignSave {
    const campaign = saves.createCampaign(profileId);
    campanhaAtiva = { profileId, campaignId: campaign.id, accountId: campaign.accountId };
    try { jogo.criarConta(campaign.accountId); }
    catch (error) { campanhaAtiva = null; throw error; }
    return campaign;
}

function selectCampaign(profileId:string, campaignId:string):CampaignSave {
    const profile = saves.getProfile(profileId);
    const campaign = profile.campaigns.find((item) => item.id === campaignId);
    if (!campaign) throw new Error('A campanha selecionada não foi encontrada.');
    campanhaAtiva = { profileId: profile.id, campaignId: campaign.id, accountId: campaign.accountId };
    return campaign;
}

function exportSave(profileId:string):string {
    const profile = saves.getProfile(profileId);
    const accounts:Record<string, DadosConta> = {};
    profile.campaigns.forEach((campaign) => {
        if (jogo.temConta(campaign.accountId)) accounts[campaign.accountId] = jogo.exportarConta(campaign.accountId);
    });
    return JSON.stringify(createSaveArchive(profile, accounts), null, 2);
}

function importSave(raw:string):PlayerSaveProfile {
    const archive = SaveStore.parseArchive(raw);
    saves.canImportProfile(archive.profile);
    const imported:PlayerSaveProfile = {
        ...archive.profile,
        campaigns: archive.profile.campaigns.map((campaign) => ({
            ...campaign,
            accountId: `eldrath-save:${encodeURIComponent(archive.profile.id)}:${campaign.id}`,
            selectedCharacterIds: [...campaign.selectedCharacterIds],
        })),
    };
    imported.campaigns.forEach((campaign, index) => {
        const source = archive.profile.campaigns[index];
        const account = archive.accounts[source.accountId];
        if (account) jogo.importarConta(account, campaign.accountId);
        else jogo.criarConta(campaign.accountId);
    });
    return saves.importProfile(imported);
}

function sincronizarCatalogo():void {
    const dados:EldrathGameDataContract = window.EldrathGameData;
    if (!dados) return;
    const classes = jogo.listarClasses();
    dados.characters.forEach((personagem) => {
        const ficha = classes.find((item) => item.classe === CLASSE_POR_ID[personagem.id]);
        if (!ficha) return;
        personagem.stats = { hp: ficha.vida, atk: ficha.ataque, def: ficha.defesa, speed: ficha.velocidade };
        personagem.skills = ficha.habilidades.map((habilidade) => {
            const anterior = personagem.skills.find((item) => item.name === habilidade.nome);
            const dadosHabilidade = Object.values(HABILIDADES).find((item:DadosHabilidade) => item.nome === habilidade.nome);
            let valor = anterior?.value || 'Conforme habilidade';
            if (dadosHabilidade) {
                valor = !dadosHabilidade.valor ? 'Efeito de estado' :
                    (/cura/i.test(dadosHabilidade.descricao) ? dadosHabilidade.valor + ' de cura' : dadosHabilidade.valor + ' de dano');
            }
            return {
                name: habilidade.nome,
                unlock: habilidade.nivelDeDesbloqueio <= 1 ? 'Inicial' : 'Nível ' + habilidade.nivelDeDesbloqueio,
                cooldown: habilidade.recarga,
                value: valor,
                target: anterior?.target || 'Conforme descrição',
                effect: habilidade.descricao,
                note: anterior?.note || '',
            };
        });
    });
    Object.entries(INIMIGOS).forEach(([key, inimigo]) => {
        const ficha = dados.enemies.find((item) => item.name === inimigo.nome || (key === 'chefeDaRaid' && item.id === 'eldrath'));
        if (ficha) ficha.stats = { ...ficha.stats, hp: inimigo.vida, atk: inimigo.ataque, def: inimigo.defesa, speed: inimigo.velocidade };
    });
}

function iniciarBatalha(config:BattleRequestConfig):EstadoDaBatalha {
    const { profile, campaign } = activeCampaignData();
    const resume = config.resume === true;
    if (campaign.status === 'completed') throw new Error('Essa campanha foi concluída. Crie uma nova campanha para jogar novamente.');
    if (campaign.status === 'in-progress' && !resume) throw new Error('Carregue a campanha em andamento ou crie uma nova campanha.');
    if (resume && (!campaign.mode || campaign.mode !== config.mode)) throw new Error('O modo salvo não corresponde à campanha selecionada.');
    const accountId = campaign.accountId;
    const personagens = config.characters;
    garantirConta(accountId, personagens);
    eventos.length = 0;
    const selecionados = personagens.map((personagem) => ({ idConta: accountId, classe: classeDoPersonagem(personagem.id) }));
    const stage = resume ? campaign.currentStage : 1;
    const accruedXp = resume ? campaign.accruedXp : 0;
    saves.updateCampaign(profile.id, campaign.id, {
        mode: config.mode,
        selectedCharacterIds: personagens.map((personagem) => personagem.id),
        currentStage: stage,
        totalStages: config.mode === 'masmorra' ? 3 : 1,
        accruedXp,
        status: 'in-progress',
        result: '',
    });
    if (config.mode === 'duelo') {
        if (selecionados.length !== 2) throw new Error('O Duelo precisa de dois personagens.');
        return atualizarProgressoDaCampanha(jogo.iniciarDuelo(selecionados[0], selecionados[1], 'ia-atenta', 'jogador'));
    }
    if (config.mode === 'raid') return atualizarProgressoDaCampanha(jogo.iniciarRaid(accountId, selecionados.map((item) => item.classe), 'jogador'));
    if (config.mode === 'masmorra') return atualizarProgressoDaCampanha(jogo.iniciarMasmorra(accountId, selecionados.map((item) => item.classe), 'jogador', stage, accruedXp, true));
    throw new Error('Modo de batalha desconhecido.');
}

const runtime:EldrathGameRuntime = {
    balance: { classes: jogo.listarClasses(), habilidades: HABILIDADES, inimigos: INIMIGOS },
    classes: () => jogo.listarClasses(),
    getState: () => jogo.estadoDaBatalha(),
    getActions: () => jogo.acoesDisponiveis(),
    getEvents: () => eventos.slice(),
    validateRoster: (mode, characterIds) => {
        if (!mode) return { valid: false, message: 'Escolha um modo para continuar.' };
        if (new Set(characterIds).size !== characterIds.length) return { valid: false, message: 'Não é permitido repetir personagens.' };
        try {
            return jogo.validarComposicao(mode, characterIds.map(classeDoPersonagem));
        } catch (error) {
            return { valid: false, message: error instanceof Error ? error.message : String(error) };
        }
    },
    execute: (nome:string, alvoId:string | null) => atualizarProgressoDaCampanha(jogo.executarAcao(nome, alvoId || null)),
    advanceAI: () => atualizarProgressoDaCampanha(jogo.avancarTurnoIA()),
    advanceStage: () => atualizarProgressoDaCampanha(jogo.avancarEstagio()),
    getHeroProgress: progressoDosHerois,
    start: iniciarBatalha,
    synchronizeCatalog: sincronizarCatalogo,
    savesArePersistent: () => saves.persistent,
    listSaveProfiles: () => saves.listProfiles(),
    getSaveProfile: (profileId:string) => saves.getProfile(profileId),
    createSaveProfile: (nickname:string) => saves.createProfile(nickname),
    createCampaign,
    selectCampaign,
    getActiveCampaign: () => campanhaAtiva ? { ...campanhaAtiva } : null,
    exportSave,
    importSave,
};

sincronizarCatalogo();
window.EldrathGameRuntime = runtime;
window.addEventListener('eldrath:battle:requested', (event:Event) => {
    try {
        const config = (event as CustomEvent).detail;
        const estado = iniciarBatalha(config);
        window.dispatchEvent(new CustomEvent('eldrath:battle:started', { detail: { state: estado } }));
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        window.dispatchEvent(new CustomEvent('eldrath:battle:error', { detail: { message } }));
    }
});
