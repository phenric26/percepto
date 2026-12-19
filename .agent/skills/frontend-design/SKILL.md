---
name: frontend-design
description: Diretriz obrigatória de direção de arte editorial científica para o Deep Learning Visual (inspirada em Distill.pub, Tufte CSS e Bartosz Ciechanowski). Use sempre ao criar ou refatorar UI, CSS, SVGs, walkthroughs e simuladores.
---

# Direção de Arte — Editorial Científico em Papel Quente

Esta plataforma é uma **publicação científica interativa** sobre Deep Learning — não um dashboard SaaS, não uma landing page de startup, não um template gerado por IA. O objetivo visual é o nível de calma, clareza e rigor editorial de **Distill.pub**, **Tufte CSS** e **Bartosz Ciechanowski (`ciechanow.ski`)**.

## 1. Referências Estruturais Obrigatórias

- **`distillpub/template` (Distill.pub):** coluna de leitura estreita (`max-w-[65ch]`) sem caixas em volta da teoria; diagramas SVG, walkthroughs e simuladores expandindo para largura maior (`max-w-4xl`) para criar ritmo de revista.
- **`edwardtufte/tufte-css` (Edward Tufte):** tipografia editorial clássica, notas discretas, linhas horizontais finas (`border-t` / `border-b`) em vez de cards fechados, espaço em branco generoso.
- **`ciechanow.ski` (Bartosz Ciechanowski):** simuladores e SVGs integrados diretamente no fundo de papel da página, sem retângulos cinzas ou sombras prendendo o canvas.

## 2. Sistema Visual (Tokens Fixos)

### Tipografia
Carregada via Google Fonts em `index.html`:
- **Títulos (`--font-display`):** `Newsreader` (serifada editorial, `tracking-tight`). Nunca use `Inter`, `Roboto` ou `Space Grotesk` para títulos.
- **Corpo (`--font-sans`):** `IBM Plex Sans` (`leading-[1.72]`, medida máxima `65ch`).
- **Equações, números, labels e controles (`--font-mono`):** `IBM Plex Mono` com `font-variant-numeric: tabular-nums` (evita tremor nos números ao arrastar sliders).

### Paleta (Papel Quente Editorial)
Definida como variáveis CSS / `@theme` em `src/index.css`:
- **Fundo principal (`--paper`):** `#FBF9F5` (nunca `#FFFFFF` puro).
- **Superfície sutil (`--paper-subtle`):** `#F3EFE8` (uso discreto em hover, sidebar ou faixa de apoio — nunca para criar caixas aninhadas).
- **Texto principal (`--ink`):** `#1A1918` (grafite profundo, nunca `#000000` puro).
- **Texto secundário / labels (`--ink-muted`):** `#625E57`.
- **Linhas divisórias finas (`--rule`):** `#E6E2DA`.
- **Cores semânticas (uso estritamente restrito):**
  - **Azul cobalto (`--signal-pos` / `#1D4ED8`):** exclusivamente ativação positiva, *Forward Pass* e classe 1.
  - **Terracota (`--signal-neg` / `#B84A27`):** exclusivamente erro, *Backpropagation*, inativação, bias negativo / freio e classe 0.
  - **Nunca** use azul ou terracota para enfeitar bordas, botões genéricos, etiquetas decorativas ou títulos inteiros. Ações primárias neutras usam grafite `#1A1918` sobre papel quente (ou texto sublinhado/borda inferior).

## 3. Regras Rígidas Anti-Caixas (Anti-Nesting)

1. **PROIBIDO aninhar bordas fechadas (`border` dentro de `border`).** No máximo **1 nível** de contorno visual por seção — e apenas quando realmente necessário para delimitar um canvas interativo ou input.
2. **Texto, teoria e exemplos guiados ficam direto no fundo `#FBF9F5`.** Nunca envolva parágrafos, teorias ou walkthroughs em cards cinzas/brancos fechados.
3. **Ritmo de revista:** trave prosa em `max-w-[65ch]`; permita que SVGs, tabelas abertas, walkthroughs e simuladores respirem em `max-w-4xl`.
4. **Equações e passos matemáticos:** use apenas recuo (`pl-4`) + uma única linha vertical fina à esquerda (`border-l-2 border-[#E6E2DA]` ou `border-[#1A1918]/25`). **Sem** retângulo fechado e **sem** divisórias horizontais (`divide-y`) entre cada linha de fórmula.
5. **Múltiplos casos/exemplos** (ex.: `Caso (0,0)`, `Caso (1,0)`): separe com espaço em branco (`gap-8` / `mt-8`), uma única linha fina no topo (`border-t border-[#E6E2DA]`) ou colunas abertas no desktop.
6. **Zero sombras decorativas (`shadow-*`)** em cards, figuras, barras de controle e simuladores. Sombras são reservadas apenas a modais flutuantes (`CommandPalette`) e thumbs de slider.
7. **Sem cromo de template de IA:**
   - Nada de rótulos `ALL-CAPS` com `tracking-widest` acima de títulos.
   - Nada de `rounded-xl` genérico repetido em todos os blocos.
   - Nada de gradientes ou pontos de grade decorativos (`.bg-lab-stage` pontilhado) em volta de simuladores.
   - Nada de cores de destaque em uma única palavra dentro do título.

## 4. Microcopy, Acessibilidade e Movimento

- Escreva sempre em português natural, voz ativa e *sentence case* (`Copiar link`, `Modo aula`, `Buscar lição ou termo`, `Etapa anterior`, `Próxima etapa`).
- Mantenha `:focus-visible` visível para teclado e respeite `@media (prefers-reduced-motion: reduce)`.
- Use transições curtas apenas em resposta a ações do usuário (arrastar slider, trocar etapa, abrir acordeão).

## 5. Checklist de Revisão Antes de Entregar UI

- [ ] Existe algum `border` fechado dentro de outro `border` fechado? (Se sim, remova.)
- [ ] Sobrou `#FFFFFF` puro, `#000000` puro ou `bg-white` / `text-black` nos componentes refatorados?
- [ ] Sobrou `#0044FF` ou `#D92638` usados como enfeite de UI fora da semântica?
- [ ] Sobrou algum `shadow-*` fora de modal flutuante ou slider?
- [ ] O texto está em `max-w-[65ch]` e SVGs/simuladores expandem até `max-w-4xl`?
- [ ] Números dinâmicos em sliders e tabelas usam `IBM Plex Mono` + `tabular-nums`?
- [ ] Há algum rótulo `uppercase` desnecessário?
