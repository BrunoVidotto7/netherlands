# Sterrennacht Amsterdam — Documento de Design *(título provisório — nossa decisão)*

**Data:** 2026-11-26  
**Tema:** Site-convite artístico e interativo para morar em Amsterdam com a Zamel, guiado por Vincent van Gogh e arquitetura holandesa  
**Status:** Aprovado  
**Protótipo visual aprovado em sessão:** `.superpowers/brainstorm/66204-1795701107/content/starry-hero-v4.html`  

---

## 1. Intenção e o Porquê

Este projeto é um **convite surpresa de mudança de vida** criado por **Bruno Vidotto** para **Isabela ("Zamel")**. Bruno recebeu uma proposta de trabalho para se mudar para **Amsterdam, Países Baixos**, no **início de fevereiro** — a Zamel já sabe da proposta de emprego, mas **não espera** este site-convite artístico chamando-a para ir **morar junto com ele lá** (*morar, não passear*).

Isabela é **arquiteta**. Enquanto o projeto irmão em `italy/` foi concebido como um códice arquitetônico renascentista em pergaminho claro guiado por Leonardo da Vinci, este novo projeto em `netherlands/` nasce com alma **100% artística e pictórica**, usando **Vincent van Gogh** como eixo central e combinando obras reais do pintor com **fotografias atmosféricas de Amsterdam** e **estudos arquitetônicos interativos em traço dourado** feitos sob medida para o olhar dela.

O arco emocional dispensa fingir segredo sobre o destino — ela já sabe da proposta —, mas constrói uma **crescente poética e íntima**:
1. Abre imerso dentro da pintura viva de ***A Noite Estrelada*** girando em fluxo suave e contínuo atrás da tela inteira, com trechos manuscritos das cartas de Van Gogh ao irmão Theo nas margens.
2. Percorre fachadas dos canais (*Grachtengordel*), pontes levadiças, a intimidade d'*O Quarto em Arles* e os bairros de tijolo de Amsterdam, e as noites no *Terraço do Café*.
3. Atinge o ponto de virada simbólico em ***Amendoeira em Flor*** — pintada por Van Gogh justamente em **fevereiro** como presente por uma vida nova e hoje exposta permanentemente no Museu Van Gogh em Amsterdam.
4. Deságua no **Epílogo (Sala VII)**, onde a moldura de galeria se abre no convite direto para a Zamel morar com Bruno em Amsterdam no início de fevereiro, culminando no clássico **"Sim / Não"** com o botão `"Não"` fugidio e um certificado comemorativo da nova casa.

---

## 2. Objetivos, Não-Objetivos e Anti-Objetivos

### Objetivos
- **Fundo vivo contínuo de *A Noite Estrelada*:** A pintura real de Van Gogh ocupa o plano de fundo em tela cheia (`position: fixed; inset: 0`) do início ao fim da jornada, com suas pinceladas fluindo em espiral no **ritmo Suave** aprovado no protótipo `starry-hero-v4.html`, reagindo ao movimento do cursor/toque e permanecendo viva atrás de todas as salas durante o scroll.
- **Tipografia flutuante e legível sem caixas:** Título monumental da abertura (`Bodoni Moda`) legível sobre o céu estrelado graças a peso ajustado (`font-weight: 500`, `font-optical-sizing: none`) e uma névoa noturna radial elíptica invisível e sem bordas atrás do bloco central — zero retângulos opacos ou caixas atrás do texto.
- **Formas orgânicas e circulares:** Zero cards retangulares, grades quadradas ou cantos secos. Todas as pinturas (de Van Gogh e mestres holandeses clássicos) e as fotografias reais de Amsterdam entram em **medalhões circulares (`border-radius: 50%`)** com auras sutis, movimento orgânico leve e filetes orbitais dourados.
- **Arquitetura como linguagem íntima:** Cada sala oferece uma micro-interação arquitetônica significativa em SVG dourado fino desenhado diretamente sobre o medalhão (as 4 empenas clássicas e a inclinação *op vlucht* das casas de canal, o contrapeso da ponte levadiça *ophaalbrug*, as linhas de perspectiva assimétricas d'*O Quarto em Arles* e os bairros de tijolo).
- **Equilíbrio entre arte e cidade real:** Integrar fotografias reais de Amsterdam (tratadas com tonalização noturna/quente para fundir organicamente com o azul da Prússia e o ocre das pinturas) em diálogo direto com as telas de Van Gogh.
- **Experiência fluida e pré-carregada:** Preloader noturno garantindo fontes prontas, imagens locais carregadas e mapa vetorial (*Structure Tensor*) pré-computado antes da abertura, com teto de segurança (~5s).
- **Convite interativo à prova de falhas:** Botão `"Não"` fugidio seguro tanto em desktop (proximidade do mouse + `mouseenter`) quanto em mobile (`pointerdown` / `touchstart` / `click` sem disparar recusa), dentro de arena orgânica arredondada, encerrando em celebração poética de pétalas de amendoeira + faíscas estelares douradas e placa comemorativa editável.

### Não-Objetivos
- Sem servidor backend, banco de dados, autenticação, envio de formulário por e-mail ou persistência remota.
- Sem APIs externas em tempo de execução, mapas interativos pesados ou busca dinâmica de fotos em runtime.
- Sem motor 3D de câmera contínua (Three.js / React Three Fiber).
- Sem reprodução automática de áudio obrigatória *(nossa decisão — preserva a serenidade da abertura e evita bloqueios de autoplay em navegadores mobile)*.

### Anti-Objetivos (O que faria o projeto falhar mesmo funcionando tecnicamente)
- **Layout quadrado / encaixotado:** Cards retangulares, grades rígidas ou molduras duras (rejeitado explicitamente durante a exploração visual).
- **Fundo estático ou bloqueado nas seções inferiores:** Qualquer seção com fundo sólido opaco que esconda ou interrompa o céu estrelado em movimento ao rolar.
- **Movimento rápido ou enjoativo:** Velocidade excessiva nas espirais (a cadência **Suave** foi aprovada explicitamente em contraste com ritmos mais rápidos).
- **Abertura ilegível:** Título `Bodoni Moda` sumindo sobre regiões claras das estrelas ou nuvens da pintura.
- **Clichês turísticos holandeses:** Bandeira laranja/vermelha/branca/azul, moinhos cartoon, tulipas genéricas ou confete colorido de festa.
- **Botão `"Não"` quebrado no celular:** Botão que só foge no `:hover`, sai da tela ou sobrepõe o botão `"Sim"` em telas estreitas (`375px`).

---

## 3. Restrições

- **Projeto independente:** Será criado em diretório próprio (`/Users/brunovidotto/Documents/bruno/projects/netherlands`), sem alterar nenhum arquivo de `italy/`. O `.gitignore` deve ignorar `.superpowers/`, `node_modules/` e `dist/`.
- **Dispositivos e performance:** Responsivo e fluido de `375px` a `1440px+`, alvo de `60fps` em desktop e fluidez confortável em mobile. `devicePixelRatio` limitado a `2`; camada de pinceladas vivas em Canvas 2D adaptativa (`~600` filetes em desktop, `~280` em telas `< 768px`, ou pausada automaticamente quando fora de necessidade).
- **Preloading e confiabilidade de ativos:** Todas as pinturas em domínio público e fotografias de Amsterdam serão baixadas, otimizadas em WebP/JPEG e empacotadas localmente em `public/images/`. O preloader aguarda `document.fonts.ready`, o carregamento das imagens locais e o cálculo inicial do `Structure Tensor`, mas possui **timeout de segurança (~5s)** e tratamento individual de erro para nunca travar a entrada.
- **Fallback sem WebGL e `prefers-reduced-motion`:**
  - Se o contexto WebGL não estiver disponível, o fundo exibe a imagem estática local de *A Noite Estrelada* com respiração CSS sutil e preserva a camada 2D quando possível.
  - Se `prefers-reduced-motion: reduce` estiver ativo no sistema, a animação inicia congelada em quadro estático elegante e as 4 cartas manuscritas nas margens da Sala I aparecem completas de imediato; além disso, o topo exibe um controle discreto (`Pausar céu` / `Animar céu`) *(nossa decisão)* para conforto de leitura e inspeção.
- **Idioma e copy editável:** Toda a narrativa, interface e legendas em **português brasileiro** natural e poético, preservando títulos originais de obras e termos técnicos arquitetônicos holandeses/franceses (`Grachtengordel`, *trapgevel*, *klokgevel*, *halsgevel*, *tuitgevel*, *op vlucht*, *ophaalbrug*). Todos os nomes, data (`Início de Fevereiro`), parágrafos do convite, frases do botão `"Não"` e nota final de Bruno ficam centralizados em `src/content/personal.ts` para edição fácil.
- **Build e deploy:** Aplicação estática pura (`dist/`) publicável em Vercel, Netlify ou GitHub Pages sem dependências de servidor.

---

## 4. Abordagens Consideradas

### Abordagem 1 — Base React/Vite/Lenis/GSAP + Motor WebGL Nativo (*Structure Tensor* + Streamlines + Canvas 2D Impasto) *(Escolhida)*
- **Como funciona:** React 19 + TypeScript + Vite + Tailwind CSS v4, com **Lenis** (scroll inercial) e **GSAP + ScrollTrigger** (rastreamento de salas, revelação de títulos e animações de traço SVG), combinados ao motor WebGL nativo sem dependências pesadas validado em `starry-hero-v4.html` (extração client-side do *Structure Tensor* da pintura, shader GLSL de advecção curva RK2 em 4 passos + crossfade espacialmente escalonado + camada 2D de filetes de tinta viva com as cores reais do quadro).
- **Trade-offs:** Carregamento leve e rápido no navegador, `60fps` estáveis, controle cirúrgico da cadência **Suave**, nitidez máxima para tipografia editorial e estudos arquitetônicos em SVG, zero risco de bloat WebGL em mobile. Não oferece câmera 3D navegando entre salas — o que favorece a elegância e a legibilidade de galeria.

### Abordagem 2 — Palco 3D Contínuo em Three.js / React Three Fiber *(Descartada)*
- **Como funciona:** Toda a exposição montada em cena WebGL 3D única com câmera deslocando-se em profundidade entre quadros e textos.
- **Trade-offs:** Adiciona centenas de kilobytes de runtime 3D, dificulta nitidez tipográfica e interação tátil com diagramas arquitetônicos em telas pequenas, além de maior consumo de bateria no Safari mobile sem melhorar a fluidez das pinceladas d'*A Noite Estrelada*.

### Abordagem 3 — Vídeos em Loop Pré-Renderizados + CSS *(Descartada)*
- **Como funciona:** Substituir o shader em tempo real por arquivos MP4/WebM em loop no fundo e transições CSS simples.
- **Trade-offs:** Perde a interatividade com o cursor/toque agitando o céu, acrescenta vários megabytes de peso inicial, sofre bloqueios de economia de bateria em iOS/Android e denuncia a emenda do loop.

**Por que a Abordagem 1 venceu:** Entrega exatamente o efeito fluido aprovado ao vivo por Bruno no navegador, com peso mínimo, total nitidez para as formas circulares e desenhos arquitetônicos da Zamel e confiabilidade absoluta em desktop e mobile.

---

## 5. Sistema Visual — "Noite de Amsterdam — Galeria Fluida" *(nossa decisão de nome do sistema)*

Sintetiza as referências de `italy/inspiration` (`structured` pelas vinhetas circulares e serifa de grande escala, `oryz` pelos fundos noturnos profundos e linhas tracejadas, `lad-lab` pela navegação vertical minimalista em pontos na borda direita e cenas em tela cheia, `amrit place` pela cerimônia editorial e assinatura manuscrita pessoal) traduzidas para a paleta noturna e luminosa de Van Gogh.

### Paleta de Cores

| Token | Valor | Papel |
|---|---|---|
| `--color-midnight` | `#081020` | Fundo base noturno (azul-noite profundo da tela e fallback do WebGL) |
| `--color-prussian` | `#132548` | Azul da Prússia atmosférico (halo sutil de transição e profundidade) |
| `--color-almond-tint` | `#1d4956` | Matiz turquesa sutil misturado suavemente no véu do fundo durante a Sala VI (*Amendoeira em Flor*) |
| `--color-cream` | `#f5ecda` | Tipografia principal, títulos monumentais, contornos sutis e texto sobre o céu noturno |
| `--color-cream-muted` | `rgba(245, 236, 218, 0.78)` | Parágrafos de apoio, coordenadas, legendas secundárias e notas de rodapé |
| `--color-gold` | `#f0c259` | Acento luminoso principal: estrelas, anéis orbitais, traços arquitetônicos, estado ativo e botão `"Sim"` |
| `--color-amber` | `#df8b42` | Acento quente secundário (*Terraço do Café*): brilho de lanternas, destaques quentes e faíscas |
| `--color-hairline` | `rgba(240, 194, 89, 0.28)` | Anéis orbitais finos (`1px`), eixos de perspectiva e separadores sutis |
| `--color-glass-dark` | `rgba(8, 16, 32, 0.72)` | Superfície translúcida com blur (`backdrop-filter: blur(14px)`) exclusiva da barra superior e pílulas flutuantes |

### Tipografia
- **Display e Títulos das Salas:** `Bodoni Moda` (`font-optical-sizing: none`, `font-variation-settings: 'opsz' 11`, peso `500` para garantir hastes legíveis sobre o fundo animado — *nossa decisão baseada no feedback de legibilidade do título "Sob o Céu em Espiral"*), acompanhada de `Cormorant Garamond` itálico (pesos `400`/`500`) para subtítulos poéticos e citações.
- **Corpo, Metadados e Controles:** `DM Sans` (pesos `400`/`500`) — `15–17px` com `line-height: 1.6` para leitura confortável dos textos de cada sala; micro-rótulos em caixa alta espaçada (`10–12px`, `letter-spacing: 0.16em`) para coordenadas e numeração romana (`SALA I · VII`).
- **Cartas de Van Gogh nas Margens (Sala I):** `Mrs Saint Delafield` (`400`), escrita à mão com tremor orgânico de pena sobre o céu noturno (sem espelhamento — ao contrário de Da Vinci, Van Gogh escrevia da esquerda para a direita em caligrafia cursiva inclinada).
- **Assinatura Pessoal Final (Sala VII):** `Bad Script` (`400`), reservada exclusivamente à dedicatória e assinatura de **Bruno Vidotto** na placa comemorativa após o `"Sim"`.

### Gramática Orgânica & Navegação Segura contra Spoiler *(nossa decisão)*
- **Medalhões Circulares:** Obras e fotos de Amsterdam são apresentadas em círculos (`border-radius: 50%`) envoltos por anel fino dourado (`1px solid rgba(240, 194, 89, 0.36)`) e halo externo sutil — nunca em retângulos com sombra pesada.
- **Integração Cromática das Fotos Reais:** Toda fotografia urbana de Amsterdam recebe tratamento visual coeso (vinheta radial interna para derreter nas bordas do círculo + ajuste suave de contraste/temperatura, ex.: `brightness(0.92) contrast(1.06) saturate(0.94)` com sutil tom azulado/âmbar) para conversar naturalmente com as telas a óleo.
- **Controles em Pílula Arredondada (`border-radius: 999px`):** Todos os botões interativos, seletores de estudo arquitetônico e o CTA de entrada usam bordas arredondadas orgânicas com transições suaves de brilho dourado — zero botões retangulares duros.
- **Chrome Persistente Minimalista:**
  - Barra superior translúcida discreta: marca à esquerda (`AMSTERDAM · VAN GOGH`), indicador de sala + linha de progresso `1px` + pílula discreta `Pausar céu` / `Animar céu` à direita.
  - Margem direita (desktop `md+`): 7 pontos circulares verticais (`lad-lab`). Pontos `I` a `VI` permitem navegar livremente entre as salas; o ponto `VII · Epílogo` começa apagado e **bloqueado** até a Zamel chegar naturalmente à Sala VI/VII, preservando o impacto da virada pessoal do convite.

---

## 6. Motor da Pintura Viva *(Especificação Técnica do Protótipo `starry-hero-v4.html`)*

O plano de fundo vivo roda continuamente em tela cheia (`position: fixed; inset: 0`), compartilhado por todas as salas:

1. **Extração do *Structure Tensor* no Cliente (`256×203` px):**
   - Carrega a textura local de *A Noite Estrelada* em canvas offscreen `256×203` e calcula luminância e derivadas parciais de Sobel (`Ix`, `Iy`).
   - Monta os componentes do tensor estrutural (`Sxx`, `Syy`, `Sxy`) e aplica 2 passagens de *box blur* separável (`radius = 4`).
   - Extrai o autovetor menor (`theta = 0.5 * atan2(2*Sxy, Sxx - Syy) + PI/2`), alinhado diretamente ao longo de cada pincelada real da obra.
   - **Desambiguação de Sinal (Sign Disambiguation):** Alinha o sentido (`±1`) de cada vetor contra um campo guia analítico suave dos vórtices reais d'*A Noite Estrelada* (redemoinho central em `(0.47, 0.36)` sentido horário, vórtice companheiro `(0.61, 0.44)` anti-horário, redemoinho esquerdo `(0.29, 0.37)`, halo da lua `(0.86, 0.17)`, halo de Vênus `(0.34, 0.56)`, estrelas superiores e corrente ondulada em S pelo céu). Mistura `78%` da orientação real da pincelada com `22%` do guia suave e aplica 1 passagem final de suavização.
   - **Máscaras de Proteção:** `skyMask = smoothstep(0.73, 0.54, v)` preserva o vilarejo e as colinas estáveis na base; `cypressProtect` atenua a região escura do cipreste em primeiro plano à esquerda (que ganha apenas um leve balanço de brisa separado).
   - Empacota `(flowX, flowY, weight)` em textura WebGL `RGBA8` (`uFlowTex`).

2. **Camada 1 — WebGL Streamline Advection Shader:**
   - Mapeamento `cover` que preserva a proporção exata da obra em qualquer tela + zoom sutil com o scroll (`1.0 + uScrollDim * 0.08`).
   - **Traçado Curvo RK2 em 4 Passos (`traceStreamline`):** Segue a curvatura real das pinceladas sem esticar retas, somando um vórtice interativo suave na posição atual do cursor/toque (`uPointer`).
   - **Dual-Phase Crossfade Escalonado no Espaço:** Deslocamento de fase espacial de baixa frequência (`phaseShift`) impede que todo o céu pulse sincronizado, gerando fluxo líquido contínuo e sem emendas.
   - **Cadência Padrão Aprovada ("Suave"):** `cycle = 6.2s`, `amp = 0.062`, `particleSpeed = 0.00050` *(ligeiramente refinada a partir do preset "Suave" aprovado no navegador)*.
   - **Respiração Estelar + Véu Cromático por Scroll:** Pixels amarelo-ocre de estrelas e lua pulsam suavemente; conforme a página rola da Sala I para as Salas II–VII, o uniform `uScrollDim` aplica um véu noturno suave (`0.0` na Sala I → `0.54` nas Salas II–V → mistura sutil com `--color-almond-tint` na Sala VI → `0.62` na Sala VII), mantendo **sempre** o movimento das espirais claramente visível ao fundo.

3. **Camada 2 — Filetes de Tinta Viva & Linhas de Fluxo em Canvas 2D (`#brush-overlay`):**
   - `~600` filetes translúcidos (reduzidos adaptativamente em mobile) nascem nas regiões de céu (`weight > 0.35`), leem a cor RGB real da pintura naquela coordenada e deslizam sobre o mesmo campo vetorial e sobre a mesma transformação inversa de `cover` + zoom, deixando rastros curvos curtos com opacidade senoidal suave (`sin(life * PI)`).
   - **Modo opcional `Ver Linhas de Fluxo` *(nossa decisão)*:** Quando ativado na Sala I, o mesmo `#brush-overlay` (reaproveitando `flowData.flowX`/`flowY` e a mesma projeção `cover` + zoom, sem nova camada de renderização) desenha sutilmente anéis concêntricos dourados nos centros dos principais vórtices e curvas de corrente finas em `#f0c259` (`opacity ~0.28`, pausadas junto quando `Pausar céu` estiver ativo e atenuadas pelo scroll conforme `uScrollDim`).

---

## 7. Fluxo da Experiência e Especificação das 7 Salas

### Estágio 0 — Preloader Noturno
- Cortina `#081020` em tela cheia.
- Espiral estelar dourada em SVG desenhada progressivamente (`0° → 360°`) acompanhada de contador numérico limpo (`00 → 100`) e legendas discretas (`PREPARANDO A TELA`, `ALINHANDO AS PINCELADAS`).
- Aguarda `document.fonts.ready`, o pré-carregamento das imagens locais (`public/images/`) e o cálculo do `Structure Tensor`, com fallback garantido por **timeout máximo (~5s)** e tolerância a erro individual por imagem.

### Sala I — Abertura: *A Noite Estrelada* (1889) · Sob o Céu em Espiral
- **Atmosfera:** Abertura em tela cheia (`100svh`), pintura fluindo em brilho pleno (`uScrollDim = 0.0`) no ritmo **Suave**.
- **Legibilidade sem caixas:** Atrás do bloco central de texto, aplica-se um gradiente elíptico radial suave e totalmente sem bordas (`radial-gradient(ellipse 68% 52% at 50% 48%, rgba(8,16,32,0.72) 0%, rgba(8,16,32,0.34) 55%, transparent 100%)`), acompanhado de peso `500` em `Bodoni Moda` e sombra noturna difusa — deixando `"SOB O CÉU EM ESPIRAL"` perfeitamente nítido sem nenhuma caixa visível.
- **Cartas de Van Gogh nas Margens *(inspirado nas margens de Da Vinci em `italy/`)*:** Após o levantamento do preloader, **apenas** 4 trechos manuscritos autênticos de cartas de Vincent van Gogh para Theo aparecem sendo escritos lentamente à mão (`Mrs Saint Delafield`) nos cantos/margens do céu noturno (~14s para preencher e parar; faixas topo/base no mobile), **sem desenhos extras nas margens** *(nossa decisão — como a pintura real já preenche a tela inteira, desenhos adicionais poluiriam o céu)*. Passar o mouse (desktop) ou tocar (mobile) revela em crossfade suave a tradução em português.
- **Controles:** Pílula principal **`Entrar na Exposição ↓`** (rola suavemente para a Sala II) e pílula secundária **`Ver Linhas de Fluxo`** (ativa a visualização sutil em `#brush-overlay` dos anéis dos vórtices e curvas douradas do campo vetorial sobre o céu).

### Sala II — As Fachadas dos Canais (*Grachtengordel* · Arquitetura de Amsterdam)
- **Tema:** O olhar da arquiteta encontra a cidade real. As casas estreitas e inclinadas dos canais de Amsterdam, nascidas do imposto por largura de fachada e do içamento de móveis pelos ganchos do sótão.
- **Composição Orgânica:** Diálogo entre **dois medalhões circulares** flutuando sobre o céu vivo:
  1. **Foto real de Amsterdam** (casas históricas refletidas nas águas escuras do canal *Herengracht* / *Keizersgracht* ao entardecer/noite).
  2. **Pintura clássica holandesa de Amsterdam** (ex.: Gerrit Berckheyde, *A Curva Dourada do Herengracht*, ou Vermeer, *A Ruela* — domínio público).
- **Interação Arquitetônica:** Seletor em pílulas arredondadas das **4 Empenas Clássicas de Amsterdam** (**`Trapgevel · Degrau`**, **`Klokgevel · Sino`**, **`Halsgevel · Pescoço`**, **`Tuitgevel · Bico`**) + botão **`Inclinação op vlucht`** — cada clique desenha em SVG dourado sobre o medalhão o perfil correspondente, o gancho de içamento (*hijsbalk*) e a explicação arquitetônica da inclinação frontal da fachada.

### Sala III — Pontes sobre a Água (*A Ponte Langlois*, Van Gogh 1888 × *Magere Brug*, Amsterdam)
- **Tema:** Mesmo vivendo no sul da França, Van Gogh pintou a ponte levadiça de Langlois com saudade explícita da engenharia e da luz da sua terra natal holandesa.
- **Composição Orgânica:** Medalhão central com a pintura real ***A Ponte Langlois em Arles*** em conversa com um medalhão satélite trazendo **fotografia real iluminada à noite da *Magere Brug*** (a icônica ponte levadiça de madeira branca sobre o rio Amstel em Amsterdam).
- **Interação Arquitetônica:** Pílula **`Acionar o Contrapeso`** — anima em SVG dourado sobre a pintura/foto o esquema estrutural de alavanca e equilíbrio de uma ponte levadiça holandesa (*ophaalbrug*), mostrando o portal superior, as vigas de balanço (*balans*) e as correntes de tração levantando o tabuleiro sobre o canal.

### Sala IV — A Casa que a Gente Escolhe (*O Quarto em Arles* & *A Casa Amarela* × Tijolos de Amsterdam)
- **Tema:** A virada temática de admirar a cidade para **construir morada dentro dela**. *O Quarto em Arles* (cuja versão definitiva está no Museu Van Gogh em Amsterdam) é uma das plantas em perspectiva mais famosas da história da arte — um refúgio íntimo pintado para acolher quem chega.
- **Composição Orgânica:** Medalhão principal com ***O Quarto em Arles*** (1888/1889) acompanhado de **dois medalhões fotográficos reais de Amsterdam**: janelas e tijolos quentes do bairro **Jordaan** e a alvenaria expressiva da **Escola de Amsterdam (*Amsterdamse School*)**.
- **Interação Arquitetônica:** Pílula **`Ver a Perspectiva de Vincent`** — anima em SVG dourado sobre *O Quarto* os eixos de fuga assimétricos, as paredes em trapézio e a inclinação afetiva dos planos que fazem o cômodo parecer abraçar quem entra, conectando com as proporções íntimas das moradas de tijolo em Amsterdam.

### Sala V — Nossas Noites na Cidade (*Terraço do Café à Noite*, Van Gogh 1888 × Canais Acesos)
- **Tema:** A vida cotidiana depois do expediente: bicicletas na ponte, cafés acesos sob o frio gentil de fevereiro e caminhadas sem pressa de volta para casa.
- **Composição Orgânica:** Medalhão luminoso com ***Terraço do Café à Noite*** dialogando com **fotografia real da hora azul / noite nos canais e cafés de Amsterdam** com luz quente refletindo na água.
- **Interação Sensorial:** Pílula **`Acender a Luz do Café`** — expande uma aura âmbar quente pulsante sobre o medalhão e alterna 3 vinhetas curtas da rotina real de morar em Amsterdam (o café da esquina aceso às 17h no inverno, a volta de bicicleta pela margem iluminada, a sensação de não ter voo de volta marcado).

### Sala VI — Fevereiro: O Recomeço (*Amendoeira em Flor*, Van Gogh — Fevereiro de 1890, Museu Van Gogh, Amsterdam)
- **Tema:** O elo emocional e factual perfeito com o convite. Van Gogh pintou ***Amendoeira em Flor*** em **fevereiro de 1890**, para celebrar uma vida nova chegando — e essa tela hoje repousa permanentemente em **Amsterdam**.
- **Atmosfera & Composição Orgânica:** Conforme a Zamel entra na Sala VI, o véu do céu em movimento ao fundo ganha um matiz turquesa suave (`--color-almond-tint`) e pétalas brancas e douradas flutuam delicadamente pela tela. No centro, o medalhão de ***Amendoeira em Flor*** conversa com uma **fotografia real de árvores e canais de Amsterdam no fim do inverno / Museumplein**.
- **Interação de Transição:** Pílula **`Abrir a Carta de Fevereiro`** — desenrola uma nota poética com traço cursivo suave que faz a ponte direta do museu para a vida real (*"Ele pintou esse quadro em fevereiro para celebrar uma vida nova. E é exatamente em fevereiro que a nossa começa em Amsterdam..."*) e oferece um atalho suave até a Sala VII. *(Nossa decisão, seguindo o mesmo padrão de `italy/`)*: a Sala VII permanece montada no fluxo contínuo de scroll (evitando recálculos de altura no Lenis/ScrollTrigger ou becos sem saída ao rolar), enquanto o ponto `VII · Epílogo` na barra lateral direita permanece bloqueado até a leitura chegar naturalmente à Sala VI/VII.

### Sala VII — Epílogo: O Convite para a Zamel (`Amsterdam · Início de Fevereiro`)
- **Ato 1 — A Declaração Pessoal:**
  - Sobretítulo: `NOTA PESSOAL · INÍCIO DE FEVEREIRO`
  - Título em `Bodoni Moda`: **`Zamel,`**
  - Parágrafos em `Cormorant Garamond` itálico (`src/content/personal.ts`) falando abertamente sobre a proposta de trabalho que ela já conhece — e revelando que o plano só faz sentido se essa nova fase em Amsterdam começar com os dois morando juntos desde o início de fevereiro.
  - Um **diagrama orbital orgânico animado em SVG dourado** traça a travessia: `BRASIL` ─── `INÍCIO DE FEVEREIRO` ─── `AMSTERDAM · NOSSA CASA`.
- **Ato 2 — O Convite ("Sim" / "Não"):**
  - Pergunta central em serifa itálica: **`"Você aceita morar comigo em Amsterdam?"`**
  - Arena orgânica delimitada com bordas totalmente arredondadas (`border-radius: 999px` em desktop / `48px` em mobile, anel dourado sutil e fundo translúcido — zero caixa quadrada):
    - **`Sim`** — pílula luminosa dourada (`#f0c259` com texto `#081020`), que cresce discretamente a cada tentativa frustrada no `"Não"`.
    - **`Não`** — pílula contorno creme (`1px solid rgba(245, 236, 218, 0.72)`).
  - **Mecânica do `"Não"` fugidio (Desktop & Mobile):**
    - Em desktop (`mouse`): detecção de proximidade (raio `24px`) + `mouseenter` dispara deslocamento elástico imediato para nova coordenada válida `(x, y)` dentro da elipse/arena segura.
    - Em touch/mobile: `pointerdown` / `touchstart` / `click` (com proteção contra toque duplicado) faz o botão saltar imediatamente, impedindo qualquer estado de recusa.
    - Cálculo seguro de colisão: garante margem interna da arena, distância mínima da caixa do botão `"Sim"` (nunca sobrepõe `"Sim"`) e salto mínimo de `48px`.
    - Legendas crescentes abaixo da arena (7 frases bem-humoradas unindo Van Gogh e arquitetura holandesa, ex.: *"Essa empena não passou na vistoria do Grachtengordel."*, *"A Ponte Langlois já levantou — só falta você atravessar."*, *"A perspectiva d'O Quarto em Arles já tem o seu lado da cama."*, *"A Amendoeira de fevereiro já floresceu em Amsterdam."*, *"Erro de cálculo na planta da nossa casa nova."*).
- **Ato 3 — Pós-Aceite (`"Convite Aceito"`):**
  - Ao clicar em **`Sim`**, uma celebração refinada de **pétalas de amendoeira + faíscas estelares douradas** sobe suavemente em canvas sobre o céu em espiral.
  - Revela um **Certificado / Placa Orgânica de Nova Morada** (moldura dupla arredondada em anel/pílula ampla com cantos suaves, sobre fundo azul-noite translúcido com filetes dourados):
    - Selo dourado: **`MUDANÇA APROVADA`** *(nossa decisão)*
    - Título: **`AMSTERDAM · NOSSA CASA`**
    - Ficha técnica afetiva:
      - **Destino:** `Amsterdam, Países Baixos`
      - **Chegada:** `Início de Fevereiro`
      - **Moradores:** `Bruno Vidotto & Isabela (Zamel)`
      - **Ponto de Partida:** `Museu Van Gogh · Grachtengordel`
      - **Status:** `Nova vida aprovada por unanimidade`
    - Citação pessoal manuscrita em `Bad Script` + assinatura `— Bruno Vidotto` (editável em `src/content/personal.ts`).
    - Pílula discreta ao final: **`Rever a Exposição`** (rola suavemente de volta ao topo da Sala I).

---

## 8. Decisões Assumidas por Nossa Conta *(Para conferência do Bruno)*

Todas as escolhas abaixo foram preenchidas para manter coesão artística e técnica — você pode alterar qualquer uma antes de irmos para o plano de implementação:
1. **Título interno / marca superior:** `AMSTERDAM · VAN GOGH` (e título de design `Sterrennacht Amsterdam`), evitando entregar a surpresa de moradia logo no cabeçalho.
2. **Controle de movimento acessível:** Pílula discreta `Pausar céu` / `Animar céu` na barra superior para acessibilidade e conforto em leitura longa, mantendo `prefers-reduced-motion` respeitado.
3. **Sem autoplay de áudio:** Mantido silencioso por padrão para não sofrer bloqueio dos navegadores nem quebrar o silêncio contemplativo.
4. **Solução de legibilidade na Sala I:** `Bodoni Moda` ajustada com `font-weight: 500` + `font-optical-sizing: none` sobre névoa radial noturna sem bordas, resolvendo o contraste sem introduzir nenhuma caixa retangular.
5. **Seleção de obras + fotos locais:** Combinação das 4 obras já validadas de Van Gogh + *A Ponte Langlois* + pintura clássica dos canais de Amsterdam + 6–8 fotografias reais atmosféricas de Amsterdam (canais à noite, *Magere Brug*, fachadas do Jordaan/*Amsterdamse School*, cafés iluminados e árvores de inverno/fevereiro), todas baixadas e empacotadas em `public/images/`.
6. **Data no Epílogo:** Mantida como `"Início de Fevereiro"` (sem ano fixo), centralizada em `src/content/personal.ts` caso você queira acrescentar o ano depois.
7. **Navegação segura contra spoiler e fluxo contínuo:** A Sala VII permanece montada no fluxo contínuo de scroll (como no projeto `italy/`), enquanto na margem direita os pontos `I–VI` ficam livres e o ponto `VII · Epílogo` permanece bloqueado até ela alcançar naturalmente a Sala VI/VII.
8. **Margens da Sala I focadas nas cartas:** Apenas os 4 trechos manuscritos das cartas ao Theo aparecem nas margens (sem desenhos extras de contorno competindo com *A Noite Estrelada* viva ao fundo).
9. **Visualização `Ver Linhas de Fluxo`:** Reaproveita o mesmo `#brush-overlay` (sem nova camada gráfica) para desenhar sutilmente os anéis dos vórtices e linhas douradas do campo vetorial quando ativada.

---

## 9. O que Fica a Cargo da Implementação

- Criação do projeto independente em `/Users/brunovidotto/Documents/bruno/projects/netherlands` (`package.json`, Vite, React 19, TypeScript, Tailwind CSS v4, Lenis, GSAP, Vitest).
- Download, licenciamento (domínio público / Unsplash livre), recorte e otimização em WebP/JPEG de todas as obras e fotografias reais de Amsterdam em `public/images/`.
- Portagem limpa e tipada do motor WebGL + *Structure Tensor* + Canvas 2D do protótipo `starry-hero-v4.html` para módulos React/TS (`src/lib/starryFlowField.ts`, `src/components/StarryBackdrop.tsx`), incluindo adaptatividade mobile e limpeza rigorosa de recursos WebGL/rAF no unmount.
- Portagem e adaptação do sistema de escrita cursiva nas margens da Sala I (cartas reais de Van Gogh ao Theo com tradução em hover/toque).
- Criação dos componentes SVG arquitetônicos dourados para as Salas II, III, IV e VII.
- Clamping responsivo (`clamp()`), arena arredondada do `"Não"` fugidio segura em mobile/desktop, e suíte de testes unitários/de componente (cálculo do *Structure Tensor* e desambiguação de sinal, timeout do preloader, alternância das interações arquitetônicas, trava de spoiler do Epílogo e geometria sem colisão do botão `"Não"`).
