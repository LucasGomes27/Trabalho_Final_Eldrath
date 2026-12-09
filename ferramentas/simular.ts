import { type ClasseHeroi, PROGRESSAO } from '../src/game/balanceamento.js';
import { EstrategiaHeroiAtenta, EstrategiaHeroiIniciante, type EstrategiaCombate } from '../src/game/ia.js';
import { RegistroDeCombate, BatalhaAutomatica, Duelo, Masmorra, Raid } from '../src/game/batalha.js';
import { FabricaDePersonagens } from '../src/game/jogo.js';

// Calibragem: roda batalhas automáticas com o código real e imprime as taxas de vitória.

const partidas = Number(process.argv[2] ?? 50);
const classes:ClasseHeroi[] = ['Guerreiro', 'Paladino', 'Curandeiro', 'Mago', 'Barbaro', 'Assassino'];
const heroi = (classe:ClasseHeroi, lado:string, nivel:number) => FabricaDePersonagens.criar(classe, `${lado}:${classe}`, classe, nivel);
const porcento = (valor:number) => `${Math.round((valor / partidas) * 100)}%`;

console.log(`\n== Duelos (nível ${PROGRESSAO.nivelDoDuelo}, IA atenta nos dois lados) ==`);
for (let i = 0; i < classes.length; i++) {
    for (let j = i + 1; j < classes.length; j++) {
        const [a, b] = [classes[i], classes[j]];
        const r = new BatalhaAutomatica(
            () => new Duelo(heroi(a, 'A', 2), heroi(b, 'B', 2), new RegistroDeCombate(), new EstrategiaHeroiAtenta(), new EstrategiaHeroiAtenta()),
        ).simular(partidas);
        console.log(`${a} x ${b}: ${a} ${porcento(r.vitoriasDoLadoA)} | ${b} ${porcento(r.vitoriasDoLadoB)} | empate ${porcento(r.empates)} | ${r.mediaDeRodadas.toFixed(1)} rodadas`);
    }
}

const encontros:[string, (ia:EstrategiaCombate) => BatalhaAutomatica][] = [
    ['Raid G+C+M+A (nível 1)', (ia) => new BatalhaAutomatica(() => new Raid(['Guerreiro', 'Curandeiro', 'Mago', 'Assassino'].map((c) => heroi(c as ClasseHeroi, 'H', 1)), new RegistroDeCombate(), () => {}, ia))],
    ['Raid P+C+M+B (nível 1)', (ia) => new BatalhaAutomatica(() => new Raid(['Paladino', 'Curandeiro', 'Mago', 'Barbaro'].map((c) => heroi(c as ClasseHeroi, 'H', 1)), new RegistroDeCombate(), () => {}, ia))],
    ['Masmorra G+C (nível 1)', (ia) => new BatalhaAutomatica(() => new Masmorra([heroi('Guerreiro', 'H', 1), heroi('Curandeiro', 'H', 1)], new RegistroDeCombate(), () => {}, ia))],
    ['Masmorra P+C (nível 1)', (ia) => new BatalhaAutomatica(() => new Masmorra([heroi('Paladino', 'H', 1), heroi('Curandeiro', 'H', 1)], new RegistroDeCombate(), () => {}, ia))],
];
console.log('\n== Encontros (vitória dos heróis: bot iniciante = piso, bot atento = teto) ==');
for (const [nome, criar] of encontros) {
    const piso = criar(new EstrategiaHeroiIniciante()).simular(partidas);
    const teto = criar(new EstrategiaHeroiAtenta()).simular(partidas);
    console.log(`${nome}: iniciante ${porcento(piso.vitoriasDoLadoA)} (${piso.mediaDeRodadas.toFixed(1)} rod.) | atento ${porcento(teto.vitoriasDoLadoA)} (${teto.mediaDeRodadas.toFixed(1)} rod.)`);
}
