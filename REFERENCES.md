# Referências Oficiais do Projeto (Base Técnica, Didática e Visual)

Este documento centraliza as referências oficiais que orientam o conteúdo técnico, o rastreio de *shapes*, a pedagogia e a direção de arte editorial do **Percepto**.

---

### 1. Conteúdo Base — Fundamentos de Deep Learning (Cap. 01: Perceptron → MLP → Backprop)
- [`karpathy/nn-zero-to-hero`](https://github.com/karpathy/nn-zero-to-hero) — Construção do zero (`micrograd`, backpropagation e evolução até GPT em PyTorch).
- [`udlbook/udlbook`](https://github.com/udlbook/udlbook) — *Understanding Deep Learning* (Simon J.D. Prince); progressão visual de redes rasas até Transformers.
- [`rasbt/stat453-deep-learning-ss21`](https://github.com/rasbt/stat453-deep-learning-ss21) — Progressão prática em PyTorch (Perceptron → MLP → CNNs → Arquiteturas modernas).
- [`microsoft/AI-For-Beginners`](https://github.com/microsoft/AI-For-Beginners) — Lições curtas e visuais em PT-BR (Perceptron → MLP → CNNs → NLP).
- [`labmlai/annotated_deep_learning_paper_implementations`](https://github.com/labmlai/annotated_deep_learning_paper_implementations) — Implementações comentadas lado a lado com artigos.
- [`fastai/fastbook`](https://github.com/fastai/fastbook) e [`pytorch/tutorials`](https://github.com/pytorch/tutorials) — Exemplos práticos top-down e notebooks oficiais.

### 2. Capítulo 02 — Visão Computacional & CNNs
- [`poloclub/cnn-explainer`](https://github.com/poloclub/cnn-explainer) — Referência principal de simulador interativo de CNNs no navegador (kernel deslizando, ReLU, Pooling).
- [`vdumoulin/conv_arithmetic`](https://github.com/vdumoulin/conv_arithmetic) — Referência geométrica e visual para `padding`, `stride` e convoluções.
- [`cs231n/cs231n.github.io`](https://github.com/cs231n/cs231n.github.io) — Notas de aula para explicar por que MLPs falham com imagens e o cálculo de dimensões de saída.
- [`rasbt/stat453-deep-learning-ss21`](https://github.com/rasbt/stat453-deep-learning-ss21) — Rastreio de *shapes* `[B, C, H, W]` e arquiteturas em PyTorch.

### 3. Capítulo 03 — Sequências, Tokenização e Embeddings
- [`karpathy/minbpe`](https://github.com/karpathy/minbpe) — Algoritmo Byte Pair Encoding (BPE) limpo para exemplos de tokenização feitos na mão.
- [`tiktokenizer.vercel.app`](https://tiktokenizer.vercel.app) — Referência visual para destacar tokens e IDs numéricos lado a lado.
- [`jalammar.github.io/illustrated-word2vec`](https://jalammar.github.io/illustrated-word2vec/) (*The Illustrated Word2Vec*) — Referência visual para embeddings e proximidade geométrica.
- [`rasbt/LLMs-from-scratch`](https://github.com/rasbt/LLMs-from-scratch) (Cap. 2) — Ponte `Texto → Token IDs → nn.Embedding → Positional Embeddings` com rastreio de *shapes*.
- [`colah.github.io/posts/2015-08-Understanding-LSTMs`](https://colah.github.io/posts/2015-08-Understanding-LSTMs/) — Fluxo sequencial e o limite de memória que motiva Attention.

### 4. Capítulo 04 — Attention & Transformers
- [`poloclub/transformer-explainer`](https://github.com/poloclub/transformer-explainer) — Referência principal de simulador interativo de Transformers (`Q, K, V`, Softmax, Multi-Head).
- [`jalammar.github.io/illustrated-transformer`](https://jalammar.github.io/illustrated-transformer/) (*The Illustrated Transformer*) — Referência visual para diagramas estáticos de `Q, K, V`.
- [`harvardnlp/annotated-transformer`](https://github.com/harvardnlp/annotated-transformer) — Ordem real das operações do bloco Transformer (`Attention + Residual + LayerNorm + FFN`).
- [`karpathy/nn-zero-to-hero`](https://github.com/karpathy/nn-zero-to-hero) (*Let's build GPT: from scratch*) — Evolução da média simples até `Q, K, V`, escala por `√d_k` e máscara causal.
- [`rasbt/LLMs-from-scratch`](https://github.com/rasbt/LLMs-from-scratch) (Cap. 3) — Rastreio de *shapes* de Self-Attention até Multi-Head Attention.
- [*3Blue1Brown — Attention in transformers, step-by-step*](https://www.3blue1brown.com/lessons/attention) — Analogia geométrica de *Query*, *Key* e *Value*.

### 5. Referências de Design, Tipografia & Anti-Template
- [`distillpub/template`](https://github.com/distillpub/template) (Distill.pub) — Coluna de leitura estreita, zero caixas na teoria e gráficos com largura expandida.
- [`edwardtufte/tufte-css`](https://github.com/edwardtufte/tufte-css) — Tipografia editorial de livro técnico, linhas divisórias finas e espaço em branco.
- [`ciechanow.ski`](https://ciechanow.ski/) — Simuladores e SVGs integrados diretamente no fundo da página.
- [`anthropics/skills`](https://github.com/anthropics/skills) (`frontend-design`) — Direção de arte, contraste e hierarquia antes de escrever CSS/JSX.
- [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — Consistência de tokens de design (`MASTER.md`).
- [`plugin87/ux-ui-agent-skills`](https://github.com/plugin87/ux-ui-agent-skills) — Revisão crítica de hierarquia visual e acessibilidade.

### 6. Referências de Pedagogia & Agent Skills
- [`jasonli0226/lesson-design-skill`](https://github.com/jasonli0226/lesson-design-skill) — Estruturação de lições HTML com diagramas SVG e exemplos resolvidos.
- [`GarethManning/education-agent-skills`](https://github.com/GarethManning/education-agent-skills) — Biblioteca de *scaffolding* e design instrucional.
- [`eai-org/agent-toolkit`](https://github.com/eai-org/agent-toolkit) (`generate-lessons/SKILL.md`) — Aulas curtas e limpas com tipografia inspirada em Tufte.
- [`static-var/guided-learning`](https://github.com/static-var/guided-learning) — Blocos curtos e progressivos sem paredes de texto.
