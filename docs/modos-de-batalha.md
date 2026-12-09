# Regras dos Modos de Batalha, Ambientes e Contratos

> Modos de combate, validação de equipes, estágios, ambientes e testes, como implementados em `src/`.
>
> Versão v0.2, alinhada ao código. Veja também: [Ciclo de Turno, Status e Classes](ciclo-de-turno.md).

Cada modo é uma subclasse da classe abstrata `ModoBatalha`, com suas regras de participantes, validação, ambiente (`Cenario`), fim de luta e experiência (XP). Raid e Masmorra herdam de `Encontro`, que valida a composição e entrega o XP. A tela usa só a fachada `Jogo`.

## 1. Quadro Comparativo dos Modos

| Critério              | Duelo                                                                   | Raid                                                                                   | Masmorra                                                                                  | Batalha automática                                            |
|-----------------------|-------------------------------------------------------------------------|----------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------|---------------------------------------------------------------|
| **Participantes**     | 2 heróis, um de cada lado (jogador ou IA).                              | 4 heróis de classes diferentes: 1 tanque, o Curandeiro e 2 de dano.                    | 2 heróis de classes diferentes, sem papel obrigatório.                                    | Os do modo escolhido.                                         |
| **Adversários**       | O outro herói.                                                          | Chefe da Raid (400 de vida).                                                           | Estágios 1-1 e 1-2 (mobs) e 1-3 (Guardião Caído).                                         | Os do modo escolhido.                                         |
| **Vitória**           | Zerar a vida do rival.                                                  | Zerar a vida do chefe.                                                                 | Vencer o Guardião Caído no 1-3.                                                           | A regra do modo.                                              |
| **Derrota / empate**  | Cair primeiro. Empate se os dois caem juntos ou se chegam a 30 rodadas. | Os 4 heróis caídos ou 30 rodadas sem vencer.                                           | Os 2 heróis caídos no mesmo estágio ou 30 rodadas no estágio.                             | A regra do modo.                                              |
| **XP**                | Nenhum.                                                                 | +5 por herói na vitória; 0 na derrota.                                                 | 1 no 1-1, 2 no 1-2 e 2 no 1-3. Na derrota, os heróis levam o XP dos estágios já vencidos. | Pela tela, igual ao modo. No simulador de lote, nada é salvo. |
| **Ambiente**          | `ArenaNeutra`                                                           | `CovilDeBrasas`                                                                        | `CriptaSombria` nos 3 estágios                                                            | O do modo.                                                    |
| **Erro de validação** | O mesmo personagem nos dois lados.                                      | Diferente de 4, classe repetida, sem tanque, sem Curandeiro ou com menos de 2 de dano. | Diferente de 2 ou classe repetida.                                                        | A do modo.                                                    |

Todos os erros de validação são `BatalhaInvalidaError`, com uma mensagem que diz o que falta (ex.: "falta 1 de tanque, um Curandeiro na equipe").

## 2. Duelo (`Duelo`)

- **Participantes e controle:** dois heróis em lados opostos. Cada lado pode ser um jogador (PvP local) ou uma IA (`ia-iniciante` ou `ia-atenta`). A mesma classe pode aparecer nos dois lados se vier de personagens diferentes; o mesmo personagem nos dois lados lança `BatalhaInvalidaError`.
- **Nível:** os dois entram no nível máximo da v0 (nível 2, com as 3 habilidades), com vida cheia e recargas zeradas, sem depender do progresso da conta.
- **Resultado:**
  - Vitória: a vida do rival chega a 0.
  - Empate: os dois caem no mesmo turno (por exemplo, por dano contínuo).
  - Limite de 30 rodadas: empate.
- **XP:** nenhum, e o nível salvo da conta não muda.

## 3. Raid (`Raid`, Covil de Brasas)

- **Composição:** exatamente 4 heróis de classes diferentes, com 1 tanque (Guerreiro ou Paladino), o Curandeiro e 2 de dano (Mago, Bárbaro ou Assassino).
- **Fluxo:**
  1.  O Chefe da Raid tem iniciativa 10 e age primeiro em toda rodada.
  2.  Ele anuncia o Golpe Esmagador um turno antes, com alvo e dano na tela, e aplica a Marca da Cinza, que explode em 2 turnos se não for purificada.
  3.  A cada 4 rodadas, uma erupção do Covil causa 8 de dano em todos, avisada uma rodada antes.
  4.  Herói caído fica fora até o fim da luta. Não há ressurreição na v0.
- **Resultado:** vitória ao zerar a vida do chefe, com +5 XP para os 4 heróis, vivos ou caídos. Derrota se os 4 caem ou a luta chega a 30 rodadas, sem XP.

## 4. Masmorra (`Masmorra`, Cripta Sombria)

A Masmorra testa duplas em três combates seguidos. Exige 2 heróis de classes diferentes, sem papel obrigatório: a escolha de levar tanque e Curandeiro é do jogador.

| Estágio     | Inimigos                                               | Ambiente        | XP  |
|-------------|--------------------------------------------------------|-----------------|-----|
| 1-1         | Esqueleto (60 de vida) e Aranha Venenosa (45)          | `CriptaSombria` | +1  |
| 1-2         | Esqueleto (60) e Golem de Pedra (100)                  | `CriptaSombria` | +2  |
| 1-3 (chefe) | Guardião Caído (220, com Golpe Devastador telegrafado) | `CriptaSombria` | +2  |

- **Entre estágios:** recargas e efeitos são zerados.
- **Recuperação:** quem termina o estágio vivo recupera 15% da vida máxima. Quem caiu, se o parceiro venceu, volta no estágio seguinte com 25% da vida máxima. Se os dois caem no mesmo estágio, a campanha acaba em derrota.
- **XP e nível:** o XP é entregue ao fim da campanha, com o total dos estágios vencidos (5 na vitória completa). O nível vem do XP salvo na conta: nível 2 com 5 XP, que libera a 3ª habilidade.

## 5. Batalha Automática (`BatalhaAutomatica`)

> A Batalha automática reutiliza o `MotorDeTurnos` e as regras de Duelo, Raid e Masmorra, entregando as ações dos heróis a uma `EstrategiaCombate` (`ia-iniciante` ou `ia-atenta`). Na tela, a partida pode ser assistida turno a turno. Pelo terminal (`ferramentas/simular.ts`), roda lotes de N partidas para calibrar as taxas de vitória. Os bots são determinísticos: partidas iguais dão o mesmo resultado.

## 6. Ambientes (`Cenario`)

Cada modo tem um ambiente fixo, uma subclasse de `Cenario`. O motor chama os ganchos `ajustarDuracao()`, `ajustarDano()`, `ajustarIniciativa()`, `aoIniciarRodada()` e `avisoAtual()`. Cripta e Covil herdam de `CenarioTematico`, que prolonga um efeito e favorece uma classe.

| Ambiente / classe                    | Modo                 | Status e evento                                                                                                       | Bônus de classe         |
|--------------------------------------|----------------------|-----------------------------------------------------------------------------------------------------------------------|-------------------------|
| Arena de Areia Negra (`ArenaNeutra`) | Duelo                | Nenhum, de propósito, para preservar a calibragem 1x1.                                                                | Nenhum.                 |
| Covil de Brasas (`CovilDeBrasas`)    | Raid                 | Queimadura dura +1 turno (2 → 3; o Sopro soma até 4). Erupção de 8 em todos a cada 4 rodadas, avisada 1 rodada antes. | Mago +10% de dano.      |
| Cripta Sombria (`CriptaSombria`)     | Masmorra (1-1 a 1-3) | Sangramento dura +1 turno (3 → 4). Escuridão a cada 3 rodadas inverte a iniciativa (o chefe não é afetado).           | Assassino +10% de dano. |

## 7. Contrato de `ModoBatalha` e Testes

| Membro                            | Responsabilidade                                                              | Especialização                                                                           |
|-----------------------------------|-------------------------------------------------------------------------------|------------------------------------------------------------------------------------------|
| `validarParticipantes()`          | Confere quantidade, classes repetidas e papéis; lança `BatalhaInvalidaError`. | Duelo: mesmo personagem. Raid e Masmorra (`Encontro`): regras de `REGRAS_DE_COMPOSICAO`. |
| `montarPrimeiraLuta()`            | Monta as duas equipes da primeira luta.                                       | Masmorra monta cada estágio na sequência.                                                |
| `cenario` (getter)                | Entrega o ambiente para dano, status e rodadas.                               | Duelo → `ArenaNeutra`; Raid → `CovilDeBrasas`; Masmorra → `CriptaSombria`.               |
| `condicaoDeVitoria()`             | Diz depois de cada turno se a luta acabou e quem venceu.                      | Regra comum: vence quem tem alguém de pé; os dois caídos é empate.                       |
| `resultadoNoLimiteDeRodadas()`    | Resultado ao passar de 30 rodadas.                                            | Duelo: empate. Raid e Masmorra: derrota dos heróis.                                      |
| `aoTerminarLuta()` / `concluir()` | Fecha a luta e entrega o XP.                                                  | Duelo: 0. Raid: 5 na vitória. Masmorra: avança de estágio ou entrega o XP acumulado.     |

**Testes automatizados** (`testes/testes.ts`, rodam com `npm test`; 18 cenários):

1. Conta ou classe duplicada lança `JogadorDuplicadoError` e não duplica.
2. ID inexistente lança `JogadorNaoEncontradoError`.
3. Personagem derrotado que ataca lança `JogadorDerrotadoError` e o alvo não perde vida.
4. Martelo do Julgamento em recarga lança `HabilidadeEmRecargaError` e volta após a recarga.
5. Raid com menos de 4 heróis ou Duelo do personagem contra si lança `BatalhaInvalidaError`.
6. Grito de Guerra provoca por 2 turnos e fica 6 turnos em recarga.
7. Cura em aliado quase cheio para no máximo de vida.
8. Raid sem tanque ou sem Curandeiro lança `BatalhaInvalidaError` dizendo o que falta.
9. Concluir a Masmorra dá 5 XP, sobe ao nível 2 e o nível fica salvo.
10. Sangramento dura 4 turnos na Cripta Sombria e 3 no Duelo.
11. Covil de Brasas: erupção avisada na rodada 3 fere todos na rodada 4.
12. Cripta Sombria: na rodada 3 a ordem se inverte e o chefe não é afetado.
13. Ambiente dá +10% de dano só à classe favorecida e nada no Duelo.
14. A faixa de aviso da tela mostra a erupção da próxima rodada.
15. Extra: Purificar remove Veneno e Sangramento, mas não o Stun.
16. Extra: Esperança dá 50% a mais de cura abaixo de 30% de vida.
17. Extra: o Assassino abre a rodada 1 pela Emboscada.
18. Extra: Stun no chefe adia o golpe anunciado em 1 turno.
