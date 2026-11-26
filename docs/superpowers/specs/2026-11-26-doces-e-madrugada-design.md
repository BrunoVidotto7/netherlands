# Doces & Depois da Meia-Noite — Documento de Design (extensão)

**Data:** 2026-11-26
**Status:** Aprovado pelo Bruno (2026-11-26)
**Estende:** `docs/superpowers/specs/2026-11-26-amsterdam-van-gogh-design.md` (todas as Restrições Globais daquele spec continuam valendo)
**Branch / worktree:** `feat/sterrennacht-amsterdam` em `.worktrees/sterrennacht-amsterdam`

---

## 1. Intenção e o porquê

O site é o convite surpresa do Bruno para a Isabela ("Zamel", arquiteta) morar com ele em Amsterdam a partir do início de fevereiro. As sete salas atuais mostram a cidade como **casa**: canais, pontes, a casa, as noites, fevereiro e o convite.

O Bruno quer **mais dois capítulos** que mostrem a *vida* que eles vão ter lá:

1. **Doces** — "somente os doces famosos de Amsterdam" (palavras dele). Um capítulo de aconchego e cotidiano.
2. **Festas techno e sex positive** — nas palavras dele, "uma dica brincalhona sobre a liberdade de morar lá". Não é algo que eles já vivem juntos e querem celebrar; é uma piscadela leve sobre a cidade livre que os espera.

O público é **uma única pessoa** (a Zamel). Não há créditos de imagem, SEO ou público geral a considerar (decisão do Bruno).

---

## 2. Objetivos, não-objetivos e anti-objetivos

### Objetivos
- Duas salas novas no mesmo idioma visual das demais: medalhões circulares grandes (tamanhos atuais de `MEDALLION_SIZE_CLASSES`), estudos em traço dourado com brilho, céu de *A Noite Estrelada* sempre visível, sem caixas opacas.
- Ordem narrativa (aprovada pelo Bruno):
  `I Abertura · II Fachadas · III Pontes · IV A Casa · V Doces · VI Noites · VII Depois da Meia-Noite · VIII Fevereiro · IX Epílogo`
  - Doces logo depois da Casa (cotidiano, conforto).
  - Depois da Meia-Noite logo depois de "Nossas Noites na Cidade" (continuação natural da noite).
- O epílogo continua sendo a última sala e continua travado até a Zamel chegar em **Fevereiro** (agora Sala VIII).
- A exposição deixa de depender do número 7: adicionar/remover sala no futuro deve exigir só editar a lista de salas e montar o componente.

### Não-objetivos
- Comidas salgadas, bebidas, restaurantes específicos — **só doces**.
- Áudio de qualquer tipo (o site continua silencioso por padrão).
- Créditos/atribuição de imagens.

### Anti-objetivos (falha mesmo que "funcione")
- **Conteúdo explícito.** A sala de festas é sugestão e piscadela, nunca descrição. Nenhuma imagem de pessoas em festas, nenhum corpo, nenhum termo gráfico.
- **Nomes de clubes/festas reais** (abrem e fecham o tempo todo; a dica deve envelhecer bem). Bairros e eventos da cidade (ex.: Amsterdam-Noord, galpões industriais, ADE em outubro) são permitidos.
- **Luz estroboscópica de verdade.** Nada que pisque a ≥ 3 vezes por segundo com variação forte de luminância (WCAG 2.3.1). O "pulso techno" é uma respiração suave de opacidade/escala.
- **Fotos de baixa qualidade.** A Zamel já reclamou de uma foto ruim (Magere Brug). Toda foto nova precisa de fonte ≥ 1600px, nítida, verificada visualmente antes de entrar.
- Clichês holandeses já proibidos no spec original (bandeira, moinho, arco-íris de confete).

---

## 3. Restrições

- Todas as **Restrições Globais** do plano original (paleta por tokens, tipografia, formas orgânicas, responsivo 375px → 1440px+, `prefers-reduced-motion`, `Pausar céu`, build estático).
- Imagens locais em `public/images/*.webp`, geradas com `cwebp` (q ≈ 84), largura máx. 1600px (retrato até 1680px de altura), **recortadas em quadrado em torno do assunto** quando o assunto não estiver centralizado — o medalhão usa `object-cover` centralizado.
- Fontes de imagem: Wikimedia Commons (domínio público ou qualquer CC, inclusive CC BY/BY-SA). Usar `User-Agent` genérico e `sleep 1` entre chamadas (o Commons devolve 429).
- **Sem créditos de imagem** (decisão do Bruno: o site é só para a Zamel ver, não é publicado para o público). Licenças CC BY/BY-SA são aceitas sem linha de créditos.
- **Fallback quando uma foto não passa no crivo de qualidade** *(decisão do Claude)*, nesta ordem:
  1. Outra foto no Commons (outro ângulo, outra resolução).
  2. Unsplash ou Pexels (licenças livres).
  3. Foto nítida abaixo de 1600px, desde que o lado menor tenha ≥ 1000px após o recorte quadrado.
  4. **Doces:** trocar o doce por outro doce famoso de Amsterdam/Holanda vendido na cidade (ordem de preferência: speculaas, hagelslag, drop) e avisar o Bruno no relatório. **Depois da Meia-Noite:** se não houver foto noturna de Noord sem pessoas, trocar o segundo medalhão por um medalhão só com o pulso dourado sobre o céu (sem foto).
  - Toda imagem escolhida é **conferida visualmente** (renderizar uma miniatura e olhar) antes do commit.
- Qualidade: subagente de `code-quality-reviewer` revisa cada tarefa (regra global do projeto).

---

## 4. Abordagens consideradas

| # | Abordagem | Troca | Decisão |
|---|---|---|---|
| 1 | **Generalizar o número de salas** e então adicionar as duas | Um pouco mais de trabalho agora; contagem, trava do epílogo e lookup de salas passam a derivar da lista | **Escolhida** (decisão do Claude; o Bruno delegou o "como") |
| 2 | Trocar 7 por 9 manualmente em cada lugar | Mais rápido, mas números espalhados; a trava do epílogo é fácil de quebrar sem perceber | Descartada |
| 3 | Salas como subcapítulos (IV-b, V-b) sem renumerar | Menos mudança, mas contador e pontos de navegação incoerentes, perde a ordem I→IX | Descartada |

**Tingimento do céu da sala de festas:** feito **dentro do shader** de *A Noite Estrelada*, como o tingimento de amêndoa de Fevereiro (nova uniform), e não como camada CSS por cima — transição suave e consistente com o que já existe. (Decisão do Claude.)

---

## 5. O que foi decidido

### 5.1 Generalização das salas (pré-requisito)

Acoplamentos atuais ao número 7 que precisam sumir:

- `src/content/rooms.ts`: `RoomId = 1 | … | 7` e `roman: 'I' | … | 'VII'`.
- `src/lib/navigationState.ts`: `EPILOGUE_UNLOCK_ROOM = 6`, `EPILOGUE_ROOM = 7`.
- Componentes que pegam sala por índice: `ROOMS[0]` … `ROOMS[6]` em cada `Sala*.tsx`, `App.tsx` (`ROOMS[1]`, `ROOMS[6]`).
- `GalleryChrome` (contador `SALA X / VII`, pontos laterais).
- `src/lib/exhibitionChoreography.ts`: segmentos do fundo por slug (`abertura`, `fevereiro`, `epilogo`) — já é por slug, bom; continua.
- Testes que assumem 7 salas: `content.test.ts`, `GalleryChrome.test.tsx`, `SalaVIIEpilogue.test.tsx`, `App.test.tsx`, `exhibitionChoreography.test.ts`.

Comportamento desejado:
- Salas referenciadas **por slug**, não por índice (ex.: um helper `getRoom(slug)`).
- Epílogo = **última** sala da lista; sala que destrava = a sala de slug `fevereiro`. A regra "destrava ao chegar em Fevereiro ou depois e nunca mais trava" permanece.
- Contador `SALA {roman} / {roman da última}`.
- `roman` e `id` coerentes com a posição (I…IX); um teste garante isso.
- Os nomes de arquivo/componente das salas existentes (`SalaVCafeNights`, `SalaVIAlmondBlossom`, `SalaVIIEpilogue`) **podem** ser renomeados para refletir a nova numeração ou para nomes sem número; fica a critério do construtor, desde que consistente.

### 5.2 Sala V · Doces (`#doces`)

- **Eyebrow / tag:** algo como `STROOPWAFEL & COMPANHIA`.
- **Título** (proposta): *Doces de Amsterdam* · **Subtítulo:** referência à natureza-morta de Van Gogh × doces da cidade.
- **Pintura:** natureza-morta de Van Gogh com maçãs (ex.: *Natureza-Morta com Cesto de Maçãs*, 1885 ou 1887 — domínio público), aceno ao appeltaart. Medalhão `md` ou `lg`, tom `painting`.
- **Os cinco doces** (fotos reais, tom `photo`):
  1. **Stroopwafel** — wafel fininho com xarope de caramelo.
  2. **Poffertjes** — mini-panquecas com manteiga e açúcar de confeiteiro.
  3. **Appeltaart** — torta de maçã alta, de treliça, com chantilly.
  4. **Oliebollen** — bolinhos fritos de Ano-Novo com açúcar.
  5. **Tompouce** — mil-folhas com cobertura rosa (laranja no Dia do Rei).
- **Interação** (no espírito do catálogo de empenas da Sala II): um seletor de cinco pílulas arredondadas (`rounded-full`); o medalhão grande mostra a foto do doce escolhido com **seu estudo dourado** desenhado por cima, e abaixo aparece uma legenda aconchegante de uma linha.
  - Estudos dourados por doce (exemplos): a grade do stroopwafel em círculo; as cúpulas dos poffertjes; a treliça do appeltaart; a esfera com pontinhos de açúcar do oliebol; as camadas do tompouce.
  - Traços com `.golden-line-glow` no grupo estático (sem filtro em elementos animados, regra já estabelecida).
- **Tom da prosa:** cotidiano a dois, cheiro de caramelo, frio lá fora. Português, mesma voz das demais salas.

> **Atualização (26/11, pedido do Bruno):** a sala virou **Comidas de Amsterdam** (`#comidas`, navegação "Comidas"). O oliebol saiu; entraram a **batata frita com parmesão e maionese de trufa** (estilo Fabel Friet). O crookie chegou a entrar, mas saiu a pedido do Bruno. São cinco itens: Stroopwafel, Poffertjes, Appeltaart, Tompouce, Batata frita. Todas as fotos foram trocadas, menos a do tompouce; Bruno autorizou fotos com direitos reservados sem marca d'água, porque o site é privado e offline. Fontes em `public/images/sources.json`.

### 5.3 Sala VII · Depois da Meia-Noite (`#madrugada`)

- **Título** (proposta): *Depois da Meia-Noite*.
- **Pintura:** *O Café Noturno* (Van Gogh, 1888, domínio público) no medalhão `lg`. Van Gogh escreveu que era um lugar "onde se pode arruinar, enlouquecer ou cometer um crime" — ponte perfeita para a noite.
- **Segundo medalhão:** foto **arquitetônica, sem pessoas**, da Amsterdam industrial noturna (ex.: galpões / estaleiro em Amsterdam-Noord à noite). Precisa passar no crivo de qualidade.
- **Céu:** ao atravessar esta sala, *A Noite Estrelada* se tinge com o **vermelho e verde** do *Café Noturno* (nova uniform no shader, ex.: `uNightCafeTint`, curva 0 → pico → 0 ao longo da sala, como `almondTint`). Fora da sala, volta ao normal. Respeita `Pausar céu` e reduced motion (valor aplicado sem animação).
- **Linhas douradas pulsando:** anéis/ondas orbitais dourados que "respiram" num andamento de techno (~124 BPM), **em silêncio**. Apenas `opacity`/`transform` (compositor), nunca `filter` animado; sem flashes (ver anti-objetivos). Param com `paused` ou reduced motion.
- **Texto-piscadela:** prosa curta e leve sobre noites sem hora para acabar, galpões em Noord, a cidade onde **"liberdade, consentimento e zero julgamento"** são regra da casa. Nunca descritivo.
- **Coleção da madrugada (decisão do Bruno, 2026-11-26):** depois do texto, cinco fotos escolhidas por ele, que passam com um clique na foto ou nas setas (contador "1 / 5", volta ao início). Sobre a foto, um ⚤ dourado bem sutil, estático e sem brilho. O medalhão ao lado do Café Noturno passa a ser a foto do canal do Red Light District (De Wallen), no lugar de Noord, e a linha "ADE em outubro · galpões de Noord · a balsa de volta ao amanhecer" sai.
- **Interação opcional** (fica a critério do construtor, se couber bem): um toggle em pílula tipo "Apagar as luzes" que intensifica o pulso dourado e o tingimento — sempre dentro dos limites de segurança.

### 5.4 Coreografia e navegação

- Pontos laterais e contador passam a ter 9 salas; o ponto do epílogo (`IX · Epílogo`) começa desabilitado e destrava em Fevereiro (VIII).
- `scrollDim` continua 0 na Abertura, ~0.54 nas salas do meio, ~0.62 no Epílogo — as salas novas herdam o patamar do meio.
- `almondTint` continua só em Fevereiro; `nightCafeTint` só em Depois da Meia-Noite. As funções de nível do fundo continuam **puras** em função do scroll (decisão de revisão anterior: nenhum valor escrito por duas fontes).
- O preloader passa a incluir as imagens novas (via `ALL_PRELOAD_IMAGES`), mantendo o teto de 5s.

### 5.5 A bicicleta dourada na barra de progresso

Pedido do Bruno: "tá faltando as bikes!". Ele escolheu entre três opções (bike na barra de progresso, sala própria, ou ambas) a **bike acompanhando a visita inteira, sem sala própria**.

- A linha fina de progresso da barra superior (`GalleryChrome`, hoje um hairline dourado que cresce com `scrollProgress`) vira um **canal**. Uma pequena **bicicleta holandesa clássica (*omafiets*) em traço dourado** pedala sobre ela, na posição da ponta do progresso, de 0% a 100% do scroll.
- As rodas giram **proporcionalmente à distância percorrida no scroll**, sem animação autônoma. Por isso continua coerente com `prefers-reduced-motion`. Sob reduced motion as rodas podem ficar paradas e a bike só se desloca.
- Opcional, a critério do construtor: a bike vira para a esquerda quando o scroll volta para cima.
- **Desempenho:** a posição usa só `transform`, sem re-render por frame além do que `scrollProgress` já causa (quantizado em 0,005). O brilho dourado (`drop-shadow`) **não** vai no elemento que se move. Pode ir num traço estático, ou o brilho pode ser omitido na bike.
- Decorativa: `aria-hidden`, sem foco, sem capturar cliques. Não pode cobrir o contador `SALA X / IX` nem o botão `Pausar céu`. Em 375px ela é pequena (cerca de 22–28px de largura) e a barra não pode quebrar em duas linhas por causa dela.
- Nada de clichê: é só o traço da bicicleta, sem bandeira, moinho ou tulipa.
- **Barra superior no celular** *(decisão do Claude)*: hoje, em 375px, `AMSTERDAM · VAN GOGH`, `SALA III / VII` e `PAUSAR CÉU` já quebram em duas linhas cada (problema anterior a esta extensão). Como a bike vive nessa barra, a barra é corrigida junto para caber em uma linha no celular, por exemplo com texto menor, contador compacto ou o botão de pausa só com ícone e `aria-label`.

---

## 6. O que fica com o construtor

- Texto final das salas (respeitando o tom de cada uma e os anti-objetivos), legendas dos doces, `alt` das imagens.
- Escolha exata das fotos no Commons (respeitando o crivo de qualidade e o recorte quadrado).
- Layout exato de cada sala (dentro do padrão já existente: empilhado < `xl`, lado a lado ≥ `xl`).
- Desenho exato de cada estudo dourado.
- Renomear ou não os componentes de sala existentes.
- Divisão em tarefas, com TDD e revisão por tarefa, como no plano original.
- Detalhes resolvidos pelo construtor (sinalizados na checagem): se o toggle "Apagar as luzes" pode intensificar o tingimento (sim, desde que os níveis base continuem função pura do scroll e o toggle seja só um multiplicador); como o tingimento do *Café Noturno* e o de amêndoa se misturam na fronteira VII/VIII; incluir o novo tingimento no véu de fallback sem WebGL.
- Atualizar textos que citam a contagem antiga, ex.: "durante seis salas" em `src/content/personal.ts` passa a "oito salas".
