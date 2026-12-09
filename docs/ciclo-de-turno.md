# Ciclo de Turno, Status e Hierarquia de Classes

> Regras do motor de turnos, efeitos, fórmulas de combate, exceções e polimorfismo, como implementadas em `src/`.
>
> Versão v0.2, alinhada ao código. Veja também: [Regras dos Modos de Batalha](modos-de-batalha.md).

Este documento descreve as regras da camada de domínio do jogo **Abismo de Eldrath** (Programação Orientada a Objetos, ADS — IFPI). Todos os números de atributos, recargas e durações ficam em `src/balanceamento.ts`. O domínio não acessa a interface: a tela conversa só com a fachada `Jogo`.

## 1. Ordem das Ações e Polimorfismo de Iniciativa

Uma **rodada** é um ciclo em que cada combatente vivo (`estaVivo()`) age uma vez. O `MotorDeTurnos` monta a fila no início de cada rodada a partir do método polimórfico `iniciativa(rodada)`, ajustado pelo ambiente (`Cenario.ajustarIniciativa()`).

- **Ordenação:** do maior para o menor valor de iniciativa.
- **Desempate:** 1º o lado A da batalha (os heróis na Raid e na Masmorra; o desafiante no Duelo); 2º a ordem de cadastro na equipe.
- **Durante a rodada:** quem cai é pulado. O efeito `Provocado` não muda a ordem, só o alvo.
- **Sobrescrita por classe:**
  - `Jogador.iniciativa()`: devolve o atributo encapsulado `_velocidade`. O Paladino (velocidade 3) é o herói mais lento.
  - `Assassino.iniciativa()`: soma +3 na rodada 1 (passiva **Emboscada**).
  - `Inimigo.iniciativa()`: devolve a iniciativa fixa da ficha: Aranha Venenosa 8, Esqueleto 5, Golem de Pedra 2. Os dois chefes, Guardião Caído e Chefe da Raid, têm 10 e agem primeiro.
- **Escuridão da Cripta Sombria:** a cada 3 rodadas, a iniciativa dos combatentes é invertida (os mais lentos agem primeiro). O chefe não é afetado.

## 2. Passo a Passo de um Turno (6 Etapas)

O `MotorDeTurnos` prepara cada turno e para, esperando a ação do jogador (`executarAcao`) ou da máquina (`avancarTurnoIA`):

1. **Início do turno:** combatente derrotado é pulado. A recarga de todas as habilidades dele cai 1 (mínimo 0).
2. **Dano ao longo do tempo:** `Veneno`, `Queimadura` e `Sangramento` causam dano, ignorando a defesa. Se a vida chegar a 0, o combatente cai e o modo confere a vitória.
3. **Stun:** atordoado, o combatente perde a ação, o status é consumido e o turno vai direto para a etapa 6.
4. **Escolha da ação:** o jogador (pela tela) ou a `EstrategiaCombate` escolhe uma habilidade com recarga 0 e um alvo válido, ou o ataque básico, que não tem recarga.
5. **Validação e resolução:** `Habilidade.executar()` (Template Method) valida tudo antes de agir: vida, recarga, regra própria (ex.: custo do Frenesi), alvo e `Provocado`. Depois aplica o efeito com os ganchos do ambiente (`ajustarDano` e `ajustarDuracao`), inicia a recarga e registra no log.
6. **Fim do turno:** a duração dos efeitos do combatente cai 1 e os expirados saem (um efeito aplicado no turno do próprio portador não perde duração nesse turno). O modo avalia `condicaoDeVitoria()`.

## 3. Recargas, Efeitos de Status e Interações

**Recarga:** usada no turno t com recarga N, a habilidade volta no turno t + N do mesmo combatente. A contagem cai na etapa 1, mesmo se ele estiver atordoado. O jogo não usa mana.

| Status           | Efeito por turno           | Duração | Cargas | Reaplicação e comportamento                                                                            | Origem               |
|------------------|----------------------------|---------|--------|--------------------------------------------------------------------------------------------------------|----------------------|
| Veneno           | 5 × cargas (ignora defesa) | 3       | Até 3  | Soma 1 carga (teto 3) e renova a duração.                                                              | Assassino, Aranha    |
| Queimadura       | 8 (ignora defesa)          | 2       | 1      | Renova a duração (teto 4). No Covil de Brasas dura +1 turno; o Sopro Flamejante soma +1 a cada uso.    | Mago, Chefe da Raid  |
| Sangramento      | 6 (ignora defesa)          | 3       | 1      | Renova a duração. Corta pela metade a cura recebida. Na Cripta Sombria dura +1 turno.                  | Guerreiro, Esqueleto |
| Atordoado (Stun) | Perde a ação               | 1       | 1      | Não acumula nem renova. Depois de atordoado, o chefe fica imune por 2 turnos.                          | Guerreiro            |
| Provocado        | Alvo forçado               | 2       | 1      | Ataques de alvo único só podem mirar o provocador. Vale o mais recente. Acaba se o provocador cair.    | Guerreiro, Paladino  |
| Redução de dano  | −15% ou −30%               | 2       | 1      | Mantém a maior redução e renova. Grito de Guerra (−15%) e Chamado Sagrado (−30%), só para quem usou.   | Guerreiro, Paladino  |
| Intocável        | Imune a ataques            | 1       | 1      | Bloqueia ataques diretos e em área até o fim do próximo turno do Paladino. Não bloqueia dano contínuo. | Paladino             |
| Frenesi          | +30% de ataque             | 2       | 1      | Custa 10 de vida. Recusado com 10 de vida ou menos.                                                    | Bárbaro              |
| Esquiva          | Desvia 1 ataque            | 1       | 1      | Desvia do próximo ataque direto (não de área nem de dano contínuo) e some.                             | Assassino            |
| Marca da Cinza   | Explode ao expirar         | 2       | 1      | Se não for purificada, causa 25 de dano em todos os aliados vivos do marcado.                          | Chefe da Raid        |

- **Purificar** (Curandeiro) remove Veneno, Queimadura, Sangramento e a Marca da Cinza. Não remove Stun nem Provocado.
- **Provocação:** vale só para ações de alvo único contra inimigos. Ataques em área e curas não são redirecionados.
- **Ambiente:** `Cenario.ajustarDuracao(efeito, turnos)` é chamado quando o efeito é aplicado, antes de a duração ser guardada.
- **Imunidades:** o Golem de Pedra recusa qualquer dano contínuo (`podeReceber()`).

## 4. Fórmulas de Combate, Casos de Borda e Exceções

- **Ataque básico:** dano bruto = Ataque do combatente. **Habilidade de dano:** dano bruto = valor da habilidade (substitui o Ataque).
- **Ordem do cálculo** (`Jogador.atacar()`, Template Method):

```text
1. calcularDano():       bruto × (1 + bônus de ataque dos efeitos) × passivas da classe
2. Cenario.ajustarDano(): × 1,10 para a classe favorecida pelo ambiente
3. − defesa do alvo, com mínimo de 1 (exceto Martelo do Julgamento)
4. receberDano():        × (1 − soma das reduções, no máximo 100%), arredondado para cima uma única vez
```

- **Cura:** cura = ⌈ valor × Esperança (×1,5) × Sangramento (×0,5) ⌉, sem passar da vida máxima.
- **Ignoram a defesa:** o Martelo do Julgamento e os danos contínuos.
- **Reduções somam:** Baluarte (−10%, aura do Paladino nos aliados), Grito de Guerra (−15%) e Chamado Sagrado (−30%).
- **Erro não gasta recarga:** a validação vem antes de qualquer efeito. Se falhar, a habilidade não entra em recarga e o jogador escolhe de novo.
- **Golpe telegrafado:** o chefe anuncia o golpe no fim do turno em que ele ficará pronto. Um Stun no chefe faz ele perder o turno e **adia** o golpe em 1 turno, sem cancelar nem gastar a recarga.

| Exceção                     | Quando é lançada                                                              | Na interface                                              |
|-----------------------------|-------------------------------------------------------------------------------|-----------------------------------------------------------|
| `JogadorDuplicadoError`     | Conta já existente ou segunda personagem da mesma classe na conta.            | Bloqueia o cadastro e mostra a mensagem.                  |
| `JogadorNaoEncontradoError` | Conta, personagem, habilidade ou combatente inexistente.                      | Interrompe a operação e informa o que não foi encontrado. |
| `JogadorDerrotadoError`     | Agir com personagem caído ou mirar alvo com vida 0.                           | Recusa a jogada sem gastar recarga.                       |
| `HabilidadeEmRecargaError`  | Usar habilidade com recarga maior que 0.                                      | Informa os turnos restantes; o botão mostra a recarga.    |
| `BatalhaInvalidaError`      | Equipe incompatível com o modo ou o mesmo personagem nos dois lados do Duelo. | Impede o início e diz o que falta (ex.: tanque).          |
| `AcaoInvalidaError`         | Regra de turno violada (ex.: alvo diferente do provocador, Frenesi sem vida). | Bloqueia a ação e explica a restrição.                    |

Todas herdam de `ArenaError` e ficam em `src/excecoes.ts`.

## 5. Hierarquia de Classes e Polimorfismo

`Jogador` é a base abstrata de todo combatente, com atributos privados (`_vida`, `_ataque`, `_defesa`, `_velocidade`) e get/set. Os heróis herdam de `Personagem`, que acrescenta nível e libera habilidades; os inimigos herdam de `Inimigo` (tabela de ameaça e estratégia própria) e os chefes de `Chefe`. Cada passiva é uma sobrescrita:

| Classe     | Papel          | Vida / Atq / Def / Vel | Sobrescrita                        | Passiva e habilidades (nível 1 → nível 2)                                                                                                                                                                                 |
|------------|----------------|------------------------|------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Guerreiro  | Tanque         | 110 / 16 / 6 / 5       | `receberDano()`                    | **Contra-ataque:** enquanto provoca algum inimigo, ao sofrer ataque direto ou em área devolve 30% do Ataque do agressor. Grito de Guerra, Golpe Atordoante → Golpe Dilacerante.                                           |
| Paladino   | Tanque         | 115 / 17 / 7 / 3       | `reducaoConcedidaAosAliados()`     | **Baluarte:** enquanto vivo, os aliados recebem 10% menos dano. Chamado Sagrado, Martelo do Julgamento → Intocável.                                                                                                       |
| Curandeiro | Suporte        | 95 / 12 / 4 / 5        | `curar()`                          | **Esperança:** quem está com menos de 30% de vida, aliado ou o próprio Curandeiro, recebe cura ×1,5. Cura, Purificar → Cura em Grupo.                                                                                     |
| Mago       | Dano mágico    | 85 / 12 / 3 / 6        | `calcularDano()`                   | **Pavio Curto:** o Raio Arcano em alvo queimado detona a Queimadura e soma o dano restante dela com +25%. Bola de Fogo, Raio Arcano → Chuva de Meteoros.                                                                  |
| Bárbaro    | Dano físico    | 95 / 16 / 4 / 5        | `receberDano()` e `calcularDano()` | **Dor é Poder:** o dano sofrido vira carga (máximo 15); o próximo ataque causa até +15% com a carga cheia, e a carga é gasta. Acumula com o Frenesi. Golpe Brutal, Frenesi → Redemoinho.                                  |
| Assassino  | Dano explosivo | 90 / 19 / 3 / 9        | `iniciativa()` e `calcularDano()`  | **Emboscada:** +3 de iniciativa na rodada 1. **Pelas Costas:** o Golpe pelas Costas causa ×1,5 se o alvo está atordoado ou se o alvo atual dele não é o Assassino. Golpe pelas Costas, Lâmina Envenenada → Passo Sombrio. |

**Inimigos:** `Esqueleto` sobrescreve `receberDano()` (Reagrupar: volta uma vez por luta com 30% da vida); `GolemDePedra` sobrescreve `podeReceber()`; `AranhaVenenosa` usa a estratégia de menor vida; `Chefe` sobrescreve `calcularDano()` (Fase de Ira) e `podeReceber()` (imunidade ao Stun).

## 6. Mecânicas do Chefe da Raid e Respostas Táticas

O **Chefe da Raid** tem 400 de vida na v0, ataque 20, defesa 7 e iniciativa 10. Os inimigos escolhem o alvo por **sistema de ameaça**: dano causado gera 1 ponto por ponto de dano e cura gera 2. Cada mecânica pede a resposta de um papel:

| Mecânica                     | Comportamento                                                                                                          | Resposta da equipe                                                                      |
|------------------------------|------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| Marca da Cinza (recarga 6)   | Marca um herói. Em 2 turnos do marcado, explode 25 em todos os aliados vivos dele.                                     | Curandeiro usa Purificar no marcado antes da explosão.                                  |
| Golpe Esmagador (recarga 4)  | 50 de dano bruto, anunciado um turno antes com alvo e dano na tela. Mira o provocador; senão, o herói de maior ameaça. | Guerreiro adia o golpe com o Stun; o tanque desvia com Provocar ou anula com Intocável. |
| Sopro Flamejante (recarga 3) | 18 em área e Queimadura que dura +1 turno a cada uso (teto 4).                                                         | Baluarte do Paladino; Cura em Grupo e Purificar do Curandeiro.                          |
| Fase de Ira (passiva)        | Abaixo de 50% da vida, +20% de dano.                                                                                   | Os heróis de dano aceleram o fim enquanto o suporte segura o grupo.                     |

> O nome definitivo do chefe da Raid ainda está em aberto: no código ele é o `ChefeDaRaid`, com o nome exibido "Chefe da Raid".
