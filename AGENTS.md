# Diretriz Pedagógica: Template Universal de Lições (5 Blocos)

Escreva o conteúdo didático da lição mantendo uma progressão lógica sem saltos conceituais.
NUNCA jogue o aluno em uma analogia, sigla ou fórmula antes de explicar qual problema o conceito resolve e mostrar sua anatomia visual.
Não misture teoria pura, diagrama, matemática e exemplo prático no mesmo parágrafo.

## Fundamentos de Ciência da Aprendizagem
Baseado em evidências de design instrucional (*Cognitive Load Theory*, *Dual Coding* e *Explicit Instruction*):

- **Gestão de Carga Cognitiva (Cognitive Load)**: apresente no máximo **1 conceito inédito principal por lição**. Elimine qualquer carga extrínseca (elementos visuais ou matemáticos não usados naquele passo) e quebre contas em passos curtos para respeitar a memória de trabalho.
- **Codificação Dupla (Dual Coding)**: todo conceito central deve combinar **canal verbal** (texto claro) + **canal visual** (diagrama SVG ou simulador) usando exatamente os mesmos rótulos, cores e números.
- **Rigor Alto com Suporte Alto (High Rigor, High Support)**: nunca "emburreça" ou dilua a matemática de Deep Learning para parecer mais fácil. Mantenha o rigor técnico real (pesos, bias, equações, custos e trade-offs) enquanto melhora a **rota de acesso** (analogia física, decomposição passo a passo e visualização).
- **Reforço Espiralado (*Spiral Recall*)**: mesmo quando um conceito já foi explicado em uma lição anterior (como *pesos*, *Loss* ou *ativação*), **relembre brevemente seu papel no novo contexto** sempre que ele reaparecer em uma fórmula nova (ex.: explicar o papel de `w_atual` e `w_novo` e por que a fórmula precisa partir de `w_atual`).
- **Explicitar conexões entre conceitos irmãos**: sempre deixe explícita a relação direta entre métricas e mecanismos (ex.: *Loss = quanto erramos* vs. *Gradiente = bússola para qual lado mexer o peso*; *Loss = guia de treino* vs. *Acurácia = % de acertos*; *atingir o mínimo = gradiente zerar, não necessariamente Loss = 0*).
- **Liberação Gradual (*I Do → We Do → You Do*)**:
  - **Eu faço (*I Do*)** → Blocos 1 a 4 (explicação + *Worked Example* completo pensando em voz alta / *Think-Aloud*).
  - **Fazemos juntos (*We Do*)** → Simulador interativo com roteiro de testes guiados e feedback imediato.
  - **Você faz (*You Do*)** → Missão prática verificável (sem entregar a resposta pronta) ou Laboratório Livre.

## Regras de Ouro (Qualidade Didática)
1. **Detalhamento didático passo a passo extremo**: toda explicação de conceitos, fórmulas e exemplos deve ser extremamente detalhada, didática e passo a passo — conduzindo quem está começando do zero por cada etapa do raciocínio (*Think-Aloud*), sem resumir demais nem pular etapas intermediárias da conta ou da lógica.
2. **Intuição antes da notação & Sem magia nos números**: o aluno precisa ver *por que* o conceito existe antes de ler qualquer equação, e toda lição deve incluir contas feitas na mão com valores pequenos e concretos.
3. **Rastreio explícito de *shapes***: sempre que houver matrizes, vetores ou múltiplas camadas (a partir de MLP, CNNs, Embeddings e Transformers), mostre explicitamente o formato (*shape*) de entrada e saída (ex.: `[2] → [4] → [1]`).
4. **Zero conceitos "jogados"**: todo parâmetro, variável ou benchmark clássico citado (ex.: pesos, bias, função de ativação, OR/AND/XOR, derivada, learning rate) precisa ter explicado **de onde vem**, **qual é o seu papel** e **por que existe** (em vez de uma solução mais simples como `if/else`).
3. **Zero spoilers de lições futuras**: nunca misture conceitos que só serão ensinados depois (ex.: falar de derivada/gradiente/Backpropagation na Lição 1.2). Se o texto precisar dizer *"ignore tal linha do gráfico por enquanto"*, aquele elemento **não pertence** àquele passo.
4. **Escrita fluida, sem perguntas retóricas soltas**: evite jogar perguntas artificiais no meio do texto (como *"Por que precisamos de 2 neurônios?"*); conduza o raciocínio em texto corrido natural (*"Nessa situação, podemos usar 2 neurônios trabalhando juntos porque..."*).
5. **Teoria universal primeiro, exemplo depois**: no Bloco 3, explique o mecanismo geral de qualquer rede neural; só no Bloco 4 aplique esse mecanismo a uma história concreta.
6. **Alinhamento 100% entre história e simulador**: o simulador interativo deve usar **a mesma história, os mesmos nomes de variáveis e os mesmos números** do exemplo guiado (nunca um simulador genérico desconectado da história).
7. **Legibilidade visual (anti-aglutinação)**: nunca esprema contas numéricas longas no meio de parágrafos densos, nunca amontoe processos `(1)...; (2)...; (3)...` em um único parágrafo (separe em `Passo 1`, `Passo 2`, `Passo 3` isolados) e nunca coloque listas com `•` na mesma linha. Use cards individuais com equações monoespaçadas espaçadas e listas `<ul>` com respiro.
8. **Sem duplicação de simuladores**: se o Bloco 4 já traz um simulador interativo completo e alinhado à história, use `hideVisualizer: true` no passo para não duplicar um gráfico matemático redundante logo abaixo. Toda explicação conceitual pertence aos blocos acima do simulador — nunca duplique blocos de teoria abaixo do gráfico.

---

## Contexto desta lição (preencher antes de gerar)
- Título / Tema: [ex.: 1.2 Quebrando a Linearidade — Funções de Ativação]
- Dor que resolve: [ex.: sem não-linearidade, várias camadas lineares equivalem a uma só]
- Analogia física/real: [ex.: mola atrás do botão / temperatura segura de um aquário]
- Variáveis principais: [ex.: z (nota bruta), a (saída ativada), f(z) (filtro)]
- O que o simulador mostra: [ex.: fluxo ao vivo T → N1, N2 → Próximo Neurônio com toggle de ReLU]

---

## Estrutura Obrigatória em 5 Blocos Sequenciais

### Bloco 1 — Contexto e a dor que o conceito resolve (*I Do* · Teoria pura)
- Em 1 a 2 parágrafos curtos, explique **o que é o conceito**, **qual limitação/problema concreto ele resolve** em relação à lição anterior, **qual a melhora obtida** e **quais são as consequências/trade-offs reais** (ex.: mais parâmetros, maior custo de cálculo).
- NÃO antecipe a analogia nem o simulador aqui.

### Bloco 2 — Anatomia Visual (*I Do* · Dual Coding em SVG inline)
- Gere um diagrama esquemático limpo (SVG inline na paleta **Papel Quente Editorial**: fundo `#FBF9F5` transparente direto na página sem card fechado, grafite `#1A1918`, secundário `#625E57`, divisórias `#E6E2DA`, azul `#1D4ED8` apenas para ativação positiva/*Forward*/classe 1 e terracota `#B84A27` apenas para erro/*Backprop*/inativação/classe 0) mostrando o fluxo completo: `entradas → transformação interna → saída indo para o próximo estágio`.
- Quando um conceito for visual/geométrico (como "dobrar o espaço"), inclua quadros visuais comparativos no próprio SVG em vez de tentar explicar só com texto.
- **Atenção ao layout SVG**: garanta largura e padding generosos para que textos em `IBM Plex Mono` nunca encostem ou vazem fora das bordas.
- Abaixo do diagrama, inclua uma legenda curta (1–2 frases) conectando cada elemento visual ao seu símbolo.

### Bloco 3 — A Ponte Teórica (*I Do* · Matemática, papéis e origem)
- Apresente a equação ou regra principal destacada em bloco próprio.
- Explique de forma universal:
  - **De onde vêm** os parâmetros (aprendidos no treino vs. dados externos vs. escolhas de arquitetura) e **como interagem entre si**.
  - **Qual é o papel distinto** de cada componente (evitando ambiguidades como confundir bias com função de ativação).
  - **De onde vêm os cenários/benchmarks** usados na lição (ex.: lógica booleana, datasets clássicos) e por que foram escolhidos.

### Bloco 4 — Exemplo Guiado (*I Do → We Do* · Etapas Visuais Interativas)
A partir de agora, **todo Exemplo Guiado** deve seguir o esquema de **Etapas Visuais Interativas** (como o `MLPStepWalkthrough`), na seguinte sequência interna:
1. **Parágrafo introdutório (`intro`)**: contextualize a história real, apresente a analogia física tangível e explique explicitamente o papel de cada peso/parâmetro.
2. **Dicionário explícito (`dictionary`)**: mapeie cada símbolo e peso para o mundo real antes de qualquer conta.
3. **Stepper Visual Interativo (Etapa 1 → Etapa N)**:
   - Abas clicáveis e botões `Etapa anterior / Próxima etapa` dividindo o raciocínio em momentos isolados (ex.: `1. Entrada` → `2. Camada Oculta` → `3. Ativação` → `4. Saída` → `5. Gráfico / Decisão`).
   - Em cada etapa: **texto explicativo detalhado** + **conta exata daquela etapa** + **diagrama SVG dedicado** iluminando apenas o que está acontecendo naquele momento (ou gráfico da curva no estágio final).
   - **Seletor de casos (incluindo contraexemplo)**: permita alternar entre pelo menos 2 casos (ex.: caso positivo vs. caso negativo, ou com conceito ligado vs. desligado) para ver toda a sequência reagir ao vivo.

### Bloco 5 — Guia do Simulador Abaixo (*We Do → You Do* · `simulatorBridge`, opcional)
- Use quando o simulador principal estiver na seção inferior da página (quando `hideVisualizer` não for `true`).
- Explique **quando e por que usar cada modo/cenário** disponível no simulador e qual a diferença nos resultados (em lista com `• `, um item por linha).
- Finalize com **2 a 3 testes práticos concretos** (com valores específicos para o aluno testar nos sliders/botões), conectando diretamente o Bloco 4 ao simulador logo abaixo, culminando em uma **Missão Prática verificável** (*You Do*) quando aplicável.

---

## Checklist Obrigatória de Conceitos (Todo Módulo / Lição)

Antes de finalizar qualquer lição, garanta que o conteúdo responda de forma explícita e sem saltos lógicos a todas as perguntas abaixo:

### 1. Motivação e Contexto
- [ ] **O que é** o conceito em 1 frase simples (sem jargão que ainda não foi ensinado)?
- [ ] **Qual dor/limitação** da abordagem anterior quebrou e forçou a criação desse conceito?
- [ ] **Onde ele se encaixa** na jornada maior (o que vem antes e o que ele destrava depois)?

### 2. Anatomia e Mecânica (Visual)
- [ ] **Quais são as entradas, a transformação e a saída** (mostradas em diagrama SVG limpo)?
- [ ] **O que cada símbolo/variável faz** em português simples (ex.: `w` = importância/inclinação, `b` = deslocamento/rigor)?
- [ ] Se houver vetores, matrizes ou camadas: **qual é o formato (*shape*)** na entrada e na saída?

### 3. Regra Matemática sem "Magia"
- [ ] A **equação/regra principal** está isolada e legível?
- [ ] Toda variável que aparece na fórmula foi explicada antes ou logo abaixo dela?
- [ ] Existe pelo menos **1 conta feita na mão** com números pequenos e concretos mostrando entrada → operação → saída?

### 4. Exemplo Real e Comparação
- [ ] Há uma **analogia concreta separada da teoria** (dicionário claro: o que significa `0`, `1`, ou os valores reais)?
- [ ] Quando houver variações do conceito (ex.: `OR/AND/XOR`, `ReLU/Sigmoid/Tanh`, `SGD/Adam`), **qual é a diferença prática** entre elas e quando uma falha?

### 5. Conexão com o Gráfico / Simulador
- [ ] O texto explica **como ler o visual abaixo** (eixos, cores, linhas de fronteira, pontos)?
- [ ] Fica claro **o que muda na tela** quando o usuário altera cada controle/slider?
- [ ] Há **1 micro-desafio prático** para o usuário testar (ex.: *"faça X para ver Y quebrar"*)?

### 6. Limites e Próximo Passo
- [ ] **Onde esse conceito falha ou não é suficiente** (preparando o gancho para a próxima lição)?

---

## Checklist Pedagógico Pré-Entrega
Antes de considerar qualquer nova lição ou edição pronta, valide também os critérios técnicos e visuais abaixo:
- [ ] **1 conceito principal por lição**: sem sobrecarga cognitiva e sem spoilers de lições futuras.
- [ ] **Dual Coding consistente**: texto, SVG e simulador usam exatamente os mesmos nomes, símbolos, cores e números.
- [ ] **Exemplo Guiado em Etapas Visuais Interativas**: o Bloco 4 usa um stepper interativo (`Etapa 1 → N`) com SVG focado iluminando cada momento, conta isolada da etapa e seletor de casos/contraexemplo?
- [ ] **Rigor preservado**: trade-offs, custos e papel real de cada parâmetro foram explicados sem diluir a técnica.
- [ ] **SVG e formatação limpos**: zero texto vazando de caixas SVG, zero números aglutinados em parágrafos e zero listas com `•` coladas na mesma linha.
- [ ] **Liberação gradual (*I Do → We Do → You Do*)**: a lição conduz da explicação guiada até a experimentação ativa ou missão verificável.
- [ ] **Autossuficiência total (Revisão de Clareza)**: um aluno que nunca viu Deep Learning consegue acompanhar do Bloco 1 ao 5 sem pesquisar nenhum termo fora da página, e **toda variável da fórmula** foi explicada antes ou logo abaixo dela?
- [ ] **Shapes e controles sincronizados**: os *shapes* das camadas estão explícitos (a partir de MLP) e o texto bate exatamente com os controles, labels e cores do simulador?

---

## Diretrizes de Engenharia Prática (Módulos 5+ e Revisões)

Além dos 5 blocos pedagógicos acima, todo novo módulo ou revisão de lição-chave deve incorporar as práticas abaixo para conectar fundamentos matemáticos à engenharia real de IA em produção:

1. **Checkpoint de Revisão ao Final do Módulo:** todo módulo deve encerrar com **3 a 4 questões rápidas de múltipla escolha** (`src/data/moduleCheckpoints.ts`) com feedback imediato e explicação curta, fixando os conceitos centrais (ex.: *Backprop*, *Conv2D*, *Self-Attention*, *LoRA*, *RAG*).
2. **Restrição Física ou Financeira Real (VRAM / $/mês):** sempre que o conceito envolver memória, latência ou volume de tokens (`KV Cache`, `Quantização`, `RAG`, `Batching`, `Context Window`), traduza a matemática em limites reais de hardware ou custo (ex.: *"cabe em uma RTX 3060 de 12 GB ou estoura a VRAM?"* ou *"quanto esse chunk/formato custa em 20k–100k requisições/dia?"*).
3. **Faixa "Onde isso aparece na prática":** em lições-chave, inclua uma mini-tabela editorial aberta de observabilidade/diagnóstico em produção (`Sinal → O que observar → O que fazer`), acompanhada do snippet copiável em PyTorch/Python puro (`CodeBridge`).
4. **Exemplos de Produto Real (não apenas frases abstratas):** nos laboratórios de texto, BPE, Embeddings e RAG, priorize cenários que pareçam sistemas reais (ex.: *política de reembolso*, *log de erro / stack trace*, *documento com negação*), destacando espaços invisíveis e metadados reais de tokenização.
5. **Modo Guiado em Simuladores Densos:** em laboratórios com muitos controles ou matrizes, ofereça um roteiro curto `Passo a passo` (`Play / Próximo`, 3–4 etapas) antes da exploração livre, evitando sobrecarga cognitiva no primeiro contato.
6. **Curadoria Explícita de Tempo e Fontes:** informe tempo estimado por lição e tempo total por módulo na capa, mantendo as referências acadêmicas/frontier sincronizadas em `src/data/references.ts`.

---

## Diretriz de Design de Frontend
Para qualquer criação ou refatoração de UI, layout, tipografia, paleta ou microcopy da interface, leia e siga obrigatoriamente a skill local `.agent/skills/frontend-design/SKILL.md`.

## Referências Oficiais do Projeto
Para consultar a base técnica, didática, pedagógica e visual adotada em cada módulo (e manter as seções *"Ir além e referências"* em `src/data/references.ts` sincronizadas), consulte [`REFERENCES.md`](./REFERENCES.md).
