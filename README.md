# Abismo de Eldrath

Jogo de batalha por turnos em TypeScript, HTML e CSS, feito para o trabalho **Arena de Batalha 2.0** da disciplina de Programação Orientada a Objetos (ADS, IFPI, Prof. Ely).

## 1. Identificação da equipe

| Integrante | GitHub | Responsabilidade |
| --- | --- | --- |
| Lucas Gomes | [@LucasGomes27](https://github.com/LucasGomes27) | Mecânicas de jogo |
| Francisco Breno | [@Brenocof](https://github.com/Brenocof) | Arquitetura |
| Francisco do Nascimento Neto | [@on3to](https://github.com/on3to) | Interface |
| Sarah Vitória Arcangelo de Sousa | [@SarahArc](https://github.com/SarahArc) | Qualidade (QA) |

## 2. Descrição do jogo

Abismo de Eldrath é um *dungeon crawler* de fantasia sombria em turnos. O jogador cria um perfil, monta uma equipe de heróis e enfrenta duelos, masmorras e uma raid contra um chefe. A cada turno ele escolhe uma habilidade e um alvo. As habilidades não gastam mana: cada uma tem uma **recarga em turnos**, então a decisão é *quando* usar cada uma.

Os chefes anunciam o golpe mais forte com um turno de antecedência, e cada papel da equipe tem uma resposta: o tanque desvia ou adia o golpe, o Curandeiro remove a Marca da Cinza e os heróis de dano aceleram a luta.

O projeto evolui o exercício de revisão marcado com a tag `baseline`. As regras do jogo (domínio) ficam separadas da interface: a tela conversa só com a fachada `Jogo`.

## 3. Funcionalidades

**Personagens.** Seis classes de herói herdam da classe abstrata `Personagem`, que herda de `Jogador`. Os atributos são privados (`_vida`, `_ataque`, `_defesa`, `_velocidade`) e acessados por get/set. Cada classe tem uma passiva implementada por sobrescrita de método:

| Classe | Papel | Passiva | Método sobrescrito |
| --- | --- | --- | --- |
| Guerreiro | Tanque e controle | Contra-ataque | `receberDano()` |
| Paladino | Tanque e dano sagrado | Baluarte | `reducaoConcedidaAosAliados()` |
| Curandeiro | Suporte | Esperança | `curar()` |
| Mago | Dano mágico | Pavio Curto | `calcularDano()` |
| Bárbaro | Dano físico | Dor é Poder | `receberDano()` e `calcularDano()` |
| Assassino | Dano explosivo | Emboscada e Pelas Costas | `iniciativa()` e `calcularDano()` |

**Inimigos.** Esqueleto, Aranha Venenosa e Golem de Pedra herdam de `Inimigo`; Guardião Caído e o chefe da Raid herdam de `Chefe`. Cada um tem um comportamento próprio. O Esqueleto se reagrupa uma vez por luta, o Golem é imune a dano contínuo e os chefes telegrafam o golpe forte e ficam imunes ao Stun depois de atordoados. Os inimigos escolhem o alvo por um sistema de ameaça, e a provocação força o alvo.

**Habilidades e status.** Cada classe tem 3 habilidades: 2 desde o nível 1 e a 3ª liberada no nível 2. Os status são Veneno, Queimadura, Sangramento, Atordoado (Stun), Provocado, Redução de dano, Intocável, Frenesi, Esquiva e Marca da Cinza.

**Modos de batalha.** Todos são subclasses de `ModoBatalha`:

- **Duelo:** 1 contra 1, o jogador contra a IA. Os personagens entram no nível máximo e não ganham XP.
- **Raid:** 4 heróis de classes diferentes (1 tanque, o Curandeiro e 2 de dano) contra o chefe da Raid, no Covil de Brasas.
- **Masmorra:** 2 heróis atravessam a Cripta Sombria em 3 estágios (1-1, 1-2 e o Guardião Caído no 1-3). A vida é mantida entre estágios, e quem cai volta com 25% da vida.
- **Batalha automática (terminal):** `ferramentas/simular.ts` coloca a IA para jogar pelos heróis e roda lotes de partidas, usadas para calibrar o balanceamento.

**Progressão e perfis.** Perfis por apelido e campanhas salvos no navegador (`localStorage`), com exportação e importação do save. Masmorra e Raid dão XP. Com 5 XP o herói chega ao nível 2 e libera a 3ª habilidade.

**Exceções.** Todas herdam de `ArenaError`: `JogadorDuplicadoError`, `JogadorNaoEncontradoError`, `JogadorDerrotadoError`, `HabilidadeEmRecargaError`, `BatalhaInvalidaError` e `AcaoInvalidaError`. Cada uma traz uma mensagem pronta para a tela.

**Interface.** Telas de perfil, campanha, escolha de modo e mapa, seleção de heróis, preparação e arena. A arena mostra a fila de turnos, a vida e os status de cada combatente, a recarga de cada habilidade, os avisos do chefe e do ambiente, o log de combate e o resultado. Há animações com spritesheets e trilha sonora por área, com volume e mudo.

As regras completas estão em [docs/ciclo-de-turno.md](docs/ciclo-de-turno.md) e [docs/modos-de-batalha.md](docs/modos-de-batalha.md). O diagrama de classes está em [docs/diagrama-classes.puml](docs/diagrama-classes.puml).

## 4. Diferenciais criativos

- **Ambiente por modo.** Cada modo acontece num ambiente que muda as regras, para os dois lados. Cada ambiente é uma subclasse de `Cenario`:
  - **Cripta Sombria (Masmorra):** o Sangramento dura +1 turno, o Assassino causa +10% de dano e, a cada 3 rodadas, a escuridão inverte a ordem dos turnos.
  - **Covil de Brasas (Raid):** a Queimadura dura +1 turno, o Mago causa +10% de dano e, a cada 4 rodadas, uma erupção atinge todos, com aviso uma rodada antes.
  - **Arena de Areia Negra (Duelo):** neutra de propósito, para não desequilibrar o 1 contra 1.
- **Chefe legível.** O golpe forte é anunciado na tela com alvo e dano. O Stun adia o golpe em 1 turno, a provocação desvia e só o Purificar remove a Marca da Cinza. Cada papel da equipe tem uma resposta que só ele dá.
- **Passivas como comportamento.** Cada passiva é um método sobrescrito, e não só um número diferente. Por exemplo, a iniciativa é um método, e o Assassino o sobrescreve para abrir a primeira rodada.
- **Balanceamento medido.** O simulador roda o código real com dois bots, um iniciante e um atento, e a taxa de vitória de cada um orientou os ajustes de números.
- **Trilha sonora original.** Faixas geradas por código, sem amostras de terceiros, uma por área (Portões, Arena, Cripta e Covil), com transição suave entre elas.

## 5. Contribuições

| Integrante | GitHub | Responsabilidade | Principais contribuições |
| --- | --- | --- | --- |
| Lucas Gomes | [@LucasGomes27](https://github.com/LucasGomes27) | Mecânicas de jogo | Desenho das regras: ciclo de turno, recargas, status, iniciativa, passivas das 6 classes, inimigos e chefes, modos, progressão e ambientes. Ficha de balanceamento, calibrada com simulações. Números em `src/game/balanceamento.ts`. Documentação em `docs/ciclo-de-turno.md` e `docs/modos-de-batalha.md`. Trilha sonora (faixas e gerador). |
| Francisco Breno | [@Brenocof](https://github.com/Brenocof) | Arquitetura | Análise da hierarquia de classes e dos relacionamentos entre componentes. Diagrama de classes UML (`docs/diagrama-classes.puml`). Análise da fachada `Jogo` e do gerenciamento de contas, persistência e criação de personagens (`src/game/jogo.ts`, `src/game/personagens.ts`). |
| Francisco do Nascimento Neto | [@on3to](https://github.com/on3to) | Interface | Fluxo de navegação e telas, HUD e layout das arenas, animações de combate com os spritesheets originais. Correção da sobreposição da interface sobre o chefe na Raid. Integração da trilha sonora (`src/ui/trilhas.ts`, `assets/audio/`) com transição, volume, mudo e preferências salvas. |
| Sarah Vitória Arcangelo de Sousa | [@SarahArc](https://github.com/SarahArc) | Qualidade (QA) | Configuração do ambiente (`package.json`, `tsconfig.json`, `.gitignore`, `@types/node`). Hierarquia de exceções em `src/game/excecoes.ts` (`ArenaError` e 6 subclasses). Suíte de 18 testes automatizados em `testes/testes.ts`, sem frameworks externos. |

## 6. Utilização de IA

A equipe usou o Claude (Anthropic), no chat e no Claude Code. Cada resultado foi conferido contra o código, os testes ou o jogo rodando antes de entrar no projeto. Os prompts aparecem resumidos, com a mesma intenção do pedido original.

| Integrante | Prompt utilizado | Resultado obtido | Validação ou alterações |
| --- | --- | --- | --- |
| Lucas Gomes | "Crie 3 passivas únicas e inovadoras que casem com os requisitos do professor. O Bárbaro não deve ser uma subclasse do Guerreiro: trabalhamos com classes que atuam em conjunto, não com subclasses." | A IA, que antes tinha proposto o Bárbaro herdando do Guerreiro, reorganizou as 6 classes como irmãs sob `Personagem` e sugeriu passivas implementadas por sobrescrita de método. | Recusei a sub-herança proposta pela IA e conferi que as 6 classes herdam direto de `Personagem`. Escolhi Contra-ataque (Guerreiro, `receberDano()`), Dor é Poder (Bárbaro), Esperança (Curandeiro, `curar()`) e Pavio Curto (Mago, `calcularDano()`). |
| Lucas Gomes | "Substitua a Imposição de Mãos do Paladino por uma habilidade ofensiva que o torne bom em alguns duelos, e simule os 15 confrontos 1x1 entre as 6 classes." | A IA criou o Martelo do Julgamento (24 de dano, recarga 4, ignora defesa). A simulação mostrou o Bárbaro vencendo de 90% a 100% dos duelos com a passiva Dor é Poder. | Rejeitei o Bárbaro dominante: limitamos o Dor é Poder a 15% da carga, com carga máxima 15, e repetimos a simulação. O Bárbaro caiu para 40% de vitórias e o Paladino subiu para 60%. Os parâmetros foram para a ficha e para `src/balanceamento.ts`. |
| Francisco Breno | "Analise a hierarquia de classes do projeto Abismo de Eldrath, considerando principalmente o arquivo `src/personagens.ts`. Identifique a organização das classes, suas relações de herança e as responsabilidades de cada nível [...] Explique como abstração, herança, encapsulamento e polimorfismo estão representados." | Visão da hierarquia: a classe base `Jogador`, suas especializações e os relacionamentos entre os tipos de combatente. | As relações de herança e as responsabilidades foram confrontadas com o código de `src/personagens.ts`. |
| Francisco Breno | "Analise o arquivo `src/jogo.ts`. Identifique as responsabilidades da classe `Jogo` e explique sua função como fachada (Facade). Analise também `Conta`, `Progressao`, `FabricaDePersonagens` e `RepositorioDeContas` [...] Identifique os relacionamentos que devem estar no diagrama UML." | Responsabilidades da fachada `Jogo` e relações entre contas, criação de personagens, progressão e armazenamento. | Classes, interfaces e métodos foram conferidos em `src/jogo.ts` e comparados com `docs/diagrama-classes.puml`, para o diagrama refletir o código existente. |
| Francisco do Nascimento Neto | Integrar ao combate um fluxo completo de navegação e animações usando obrigatoriamente os spritesheets originais: personagens de curta distância avançam para atacar e voltam, e o Mago lança um projétil no chefe. Preservar regras, balanceamento e identidade visual. | Fluxo de telas e animações de combate com os sprites e mapas originais. | Testado no jogo: uma batalha da Raid a 1280 × 720 mostrou o projétil do Mago. Na mesma investigação, a interface que cobria o chefe foi movida para o cabeçalho e para o log. |
| Francisco do Nascimento Neto | Integrar as trilhas sonoras: seis faixas por área (Portões, Arena, Cripta, Guardião, Covil e Fase de Ira), em loop, com transição suave, volume, mudo, preferências salvas e uma faixa por vez. | Gerenciador de áudio com um único `HTMLAudioElement`, transição em fade e espera pela primeira interação do jogador (bloqueio de autoplay do navegador). | Testados a compilação, o carregamento das 6 faixas (HTTP 200), a troca entre Portões, Arena, Covil e Cripta, o volume, o mudo e a persistência após recarregar. As faixas do Guardião e da Fase de Ira ainda não foram vistas em batalha. |
| Sarah Vitória Arcangelo de Sousa | "Implemente o módulo `src/excecoes.ts` [...] criando uma hierarquia de exceções de regra de negócio com mensagens prontas para exibição na tela. Crie uma classe base abstrata `ArenaError` que estenda `Error` [...] e 6 subclasses concretas." | `ArenaError` com `this.name = new.target.name` e as 6 exceções, como `HabilidadeEmRecargaError`, com o atributo privado `_turnosRestantes` e um getter. | Conferidos a herança, o encapsulamento de `_turnosRestantes` e a compatibilidade exata das mensagens com os testes. |
| Sarah Vitória Arcangelo de Sousa | "Crie o arquivo `testes/testes.ts` para validar as regras de domínio [...] sem frameworks externos, apenas `node:assert/strict` [...] com um mini executor (`cenario()` e `executarTodos()`)", cobrindo exceções, habilidades, passivas, status, modos, progressão e ambientes. | Suíte com 18 cenários (14 do roteiro e 4 extras). | Os 18 passaram com `npx tsx testes/testes.ts`. As assinaturas e os valores de balanceamento foram conferidos contra `src/`, e o `tsconfig.json` foi ajustado com `@types/node`. |

## 7. Como executar

Requisitos: Node.js 18 ou mais recente. Os scripts de build são PowerShell (Windows).

```bash
npm install                          # instala TypeScript e tsx
./scripts/build-engine.ps1           # compila src/ e gera assets/js/game.js
./scripts/run-game.ps1               # abre o jogo num servidor local
npm test                             # roda os 18 testes (ou: npx tsx testes/testes.ts)
npx tsx ferramentas/simular.ts 50    # opcional: batalhas automáticas para balanceamento
```

Sem PowerShell, depois do build basta servir a pasta por HTTP (`python -m http.server`) e abrir `index.html`. Pelo `file://`, o navegador bloqueia os módulos. A interface carrega o Tailwind e as fontes por CDN, então precisa de internet.

**Testes.** O `npm test` imprime `OK` ou `FALHOU` para cada cenário e termina com "18 de 18 cenários passaram." Os cenários cobrem:

- as 6 exceções (cadastro duplicado, ID inexistente, personagem derrotado, habilidade em recarga, batalha inválida);
- habilidades e passivas (Grito de Guerra, limite de cura, Purificar, Esperança, Emboscada, Stun adiando o golpe do chefe);
- modos e progressão (composição da Raid, 5 XP da Masmorra salvos);
- ambientes (Sangramento na Cripta, erupção do Covil, escuridão, bônus de classe, aviso na tela).

## 8. Publicação

Aplicação publicada: [link do GitHub Pages](https://github.com/LucasGomes27/Trabalho_Final_Eldrath)

Versões marcadas no Git: `baseline` (Inicio do projeto) e `v1.0.0` (entrega final).
