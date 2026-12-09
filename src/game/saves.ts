import type { CharacterId, ModeId } from '../data/game-data.js';
import type { DadosConta } from './jogo.js';

export type CampaignStatus = 'new' | 'in-progress' | 'completed';

export interface CampaignSave {
    id:string;
    accountId:string;
    createdAt:string;
    updatedAt:string;
    mode:ModeId | null;
    selectedCharacterIds:CharacterId[];
    currentStage:number;
    totalStages:number;
    accruedXp:number;
    status:CampaignStatus;
    result:string;
    // Desfecho do último combate concluído (campos opcionais para saves antigos).
    outcome?:CampaignOutcome;
    // XP creditado a cada herói quando a campanha foi concluída.
    rewardXp?:number;
}

export type CampaignOutcome = 'victory' | 'defeat' | 'draw';

export interface PlayerSaveProfile {
    id:string;
    nickname:string;
    createdAt:string;
    updatedAt:string;
    campaigns:CampaignSave[];
}

export interface SaveArchive {
    format:'abismo-de-eldrath-save';
    version:1;
    exportedAt:string;
    profile:PlayerSaveProfile;
    accounts:Record<string, DadosConta>;
}

interface SaveIndex {
    version:1;
    profiles:PlayerSaveProfile[];
}

const STORAGE_KEY = 'abismo-de-eldrath:saves';

export function normalizeNickname(nickname:string):string {
    return nickname.normalize('NFKC').trim().toLocaleLowerCase('pt-BR');
}

function copyProfile(profile:PlayerSaveProfile):PlayerSaveProfile {
    return {
        ...profile,
        campaigns: profile.campaigns.map((campaign) => ({
            ...campaign,
            selectedCharacterIds: [...campaign.selectedCharacterIds],
        })),
    };
}

function newId(prefix:string):string {
    const cryptoApi = globalThis.crypto;
    const unique = typeof cryptoApi?.randomUUID === 'function'
        ? cryptoApi.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    return `${prefix}-${unique}`;
}

export class SaveStore {
    private readonly _storage:Storage | null;
    private _memoryData:string | null = null;

    constructor(storage:Storage | null) {
        this._storage = storage;
    }

    public get persistent():boolean {
        return this._storage !== null;
    }

    public listProfiles():PlayerSaveProfile[] {
        return this.read().profiles
            .slice()
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .map(copyProfile);
    }

    public getProfile(profileId:string):PlayerSaveProfile {
        const profile = this.read().profiles.find((item) => item.id === profileId);
        if (!profile) throw new Error('Esse perfil não foi encontrado.');
        return copyProfile(profile);
    }

    public createProfile(nickname:string):PlayerSaveProfile {
        const visibleNickname = nickname.normalize('NFKC').trim();
        if (!visibleNickname) throw new Error('Digite um apelido para criar o jogo.');
        if (visibleNickname.length > 24) throw new Error('O apelido deve ter no máximo 24 caracteres.');
        const id = normalizeNickname(visibleNickname);
        const index = this.read();
        if (index.profiles.some((profile) => profile.id === id)) {
            throw new Error('Esse apelido já tem um save. Carregue o perfil ou crie uma campanha nele.');
        }
        const now = new Date().toISOString();
        const profile:PlayerSaveProfile = { id, nickname: visibleNickname, createdAt: now, updatedAt: now, campaigns: [] };
        index.profiles.push(profile);
        this.write(index);
        return copyProfile(profile);
    }

    public createCampaign(profileId:string):CampaignSave {
        const index = this.read();
        const profile = index.profiles.find((item) => item.id === profileId);
        if (!profile) throw new Error('Carregue um perfil antes de criar uma campanha.');
        const now = new Date().toISOString();
        const id = newId('campanha');
        const campaign:CampaignSave = {
            id,
            accountId: `eldrath-save:${encodeURIComponent(profile.id)}:${id}`,
            createdAt: now,
            updatedAt: now,
            mode: null,
            selectedCharacterIds: [],
            currentStage: 1,
            totalStages: 1,
            accruedXp: 0,
            status: 'new',
            result: '',
        };
        profile.campaigns.push(campaign);
        profile.updatedAt = now;
        this.write(index);
        return { ...campaign, selectedCharacterIds: [] };
    }

    public updateCampaign(profileId:string, campaignId:string, patch:Partial<Omit<CampaignSave, 'id' | 'accountId' | 'createdAt'>>):CampaignSave {
        const index = this.read();
        const profile = index.profiles.find((item) => item.id === profileId);
        const campaign = profile?.campaigns.find((item) => item.id === campaignId);
        if (!profile || !campaign) throw new Error('A campanha selecionada não foi encontrada.');
        Object.assign(campaign, patch);
        campaign.updatedAt = new Date().toISOString();
        profile.updatedAt = campaign.updatedAt;
        this.write(index);
        return { ...campaign, selectedCharacterIds: [...campaign.selectedCharacterIds] };
    }

    public migrateLegacyAccount(accountId:string):void {
        const index = this.read();
        if (index.profiles.some((profile) => profile.campaigns.some((campaign) => campaign.accountId === accountId))) return;
        let nickname = 'Aventureiro legado';
        let suffix = 2;
        while (index.profiles.some((profile) => profile.id === normalizeNickname(nickname))) {
            nickname = `Aventureiro legado ${suffix++}`;
        }
        const now = new Date().toISOString();
        const profile:PlayerSaveProfile = {
            id: normalizeNickname(nickname), nickname, createdAt: now, updatedAt: now,
            campaigns: [{
                id: 'campanha-legada', accountId, createdAt: now, updatedAt: now,
                mode: null, selectedCharacterIds: [], currentStage: 1, totalStages: 1,
                accruedXp: 0, status: 'new', result: '',
            }],
        };
        index.profiles.push(profile);
        this.write(index);
    }

    public canImportProfile(profile:PlayerSaveProfile):void {
        this.validateProfile(profile);
        if (this.read().profiles.some((item) => item.id === profile.id)) {
            throw new Error('Já existe um perfil com esse apelido neste navegador.');
        }
    }

    public importProfile(profile:PlayerSaveProfile):PlayerSaveProfile {
        this.canImportProfile(profile);
        const index = this.read();
        const imported = copyProfile(profile);
        index.profiles.push(imported);
        this.write(index);
        return copyProfile(imported);
    }

    public static parseArchive(raw:string):SaveArchive {
        let value:unknown;
        try { value = JSON.parse(raw); }
        catch { throw new Error('O arquivo não contém um JSON válido.'); }
        if (!value || typeof value !== 'object') throw new Error('O arquivo de save está inválido.');
        const archive = value as Partial<SaveArchive>;
        if (archive.format !== 'abismo-de-eldrath-save' || archive.version !== 1 || !archive.profile || !archive.accounts || typeof archive.accounts !== 'object') {
            throw new Error('O arquivo não é um save compatível do Abismo de Eldrath.');
        }
        const store = new SaveStore(null);
        store.validateProfile(archive.profile);
        for (const [accountId, account] of Object.entries(archive.accounts)) {
            if (!account || account.id !== accountId || !Array.isArray(account.personagens)) {
                throw new Error('O save contém dados de conta inválidos.');
            }
            const classes = new Set<string>();
            for (const character of account.personagens) {
                if (!character || !['Guerreiro', 'Paladino', 'Curandeiro', 'Mago', 'Barbaro', 'Assassino'].includes(character.classe) ||
                    typeof character.nome !== 'string' || !Number.isFinite(character.xp) || character.xp < 0 || classes.has(character.classe)) {
                    throw new Error('O save contém dados de personagem inválidos.');
                }
                classes.add(character.classe);
            }
        }
        return archive as SaveArchive;
    }

    private read():SaveIndex {
        const raw = this._storage ? this._storage.getItem(STORAGE_KEY) : this._memoryData;
        if (!raw) return { version: 1, profiles: [] };
        let parsed:unknown;
        try { parsed = JSON.parse(raw); }
        catch { throw new Error('Não foi possível ler os saves deste navegador. Os dados originais foram preservados.'); }
        if (!parsed || typeof parsed !== 'object' || (parsed as SaveIndex).version !== 1 || !Array.isArray((parsed as SaveIndex).profiles)) {
            throw new Error('O índice de saves é inválido. Os dados originais foram preservados.');
        }
        return parsed as SaveIndex;
    }

    private write(index:SaveIndex):void {
        const raw = JSON.stringify(index);
        try {
            if (this._storage) this._storage.setItem(STORAGE_KEY, raw);
            else this._memoryData = raw;
        } catch {
            throw new Error('Não foi possível salvar neste navegador. O save anterior foi mantido.');
        }
    }

    private validateProfile(profile:PlayerSaveProfile):void {
        if (!profile || typeof profile.id !== 'string' || typeof profile.nickname !== 'string' ||
            profile.id !== normalizeNickname(profile.nickname) || !Array.isArray(profile.campaigns) ||
            !profile.nickname.trim() || profile.nickname.length > 24 ||
            typeof profile.createdAt !== 'string' || typeof profile.updatedAt !== 'string') {
            throw new Error('O perfil no arquivo de save está inválido.');
        }
        const ids = new Set<string>();
        const accountIds = new Set<string>();
        profile.campaigns.forEach((campaign) => {
            if (!campaign || typeof campaign.id !== 'string' || !campaign.id || ids.has(campaign.id) ||
                typeof campaign.accountId !== 'string' || !campaign.accountId || accountIds.has(campaign.accountId) ||
                typeof campaign.createdAt !== 'string' || typeof campaign.updatedAt !== 'string' ||
                !Array.isArray(campaign.selectedCharacterIds) || campaign.selectedCharacterIds.some((id) =>
                    !['guerreiro', 'mago', 'curandeiro', 'paladino', 'barbaro', 'assassino'].includes(id)) ||
                new Set(campaign.selectedCharacterIds).size !== campaign.selectedCharacterIds.length ||
                !Number.isInteger(campaign.currentStage) || campaign.currentStage < 1 ||
                !Number.isInteger(campaign.totalStages) || campaign.totalStages < 1 || campaign.currentStage > campaign.totalStages ||
                !Number.isFinite(campaign.accruedXp) || campaign.accruedXp < 0 ||
                !['new', 'in-progress', 'completed'].includes(campaign.status) ||
                typeof campaign.result !== 'string' ||
                (campaign.outcome !== undefined && !['victory', 'defeat', 'draw'].includes(campaign.outcome)) ||
                (campaign.rewardXp !== undefined && (!Number.isFinite(campaign.rewardXp) || campaign.rewardXp < 0)) ||
                (campaign.mode !== null && !['duelo', 'raid', 'masmorra'].includes(campaign.mode))) {
                throw new Error('Uma campanha no arquivo de save está inválida.');
            }
            ids.add(campaign.id);
            accountIds.add(campaign.accountId);
        });
    }
}

export function createSaveArchive(profile:PlayerSaveProfile, accounts:Record<string, DadosConta>):SaveArchive {
    return { format: 'abismo-de-eldrath-save', version: 1, exportedAt: new Date().toISOString(), profile: copyProfile(profile), accounts };
}
