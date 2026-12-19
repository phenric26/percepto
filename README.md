# Percepto

Um laboratório visual em português para você **entender** redes neurais antes de codá-las. Zero setup — manipule pesos, ativações, gradientes, convoluções, embeddings e atenção direto no navegador.

> **Demo online:** https://percepto-dl.vercel.app/

![Percepto — capa editorial](public/og-image.png)

| Lição 1.1 — Perceptron (Modo aula) | Lição 4.5 — Laboratório de Atenção (Modo aula) |
| :---: | :---: |
| ![Percepto — Lição 1.1 Perceptron](public/preview-perceptron.png) | ![Percepto — Lição 4.5 Transformer Lab](public/preview-transformer.png) |

---

## Proposta pedagógica

Cada lição segue um template estruturado em **5 blocos** (documentado em [`AGENTS.md`](./AGENTS.md)):

1. **Contexto e problema** — qual limitação real motivou o conceito.
2. **Anatomia visual** — diagramas SVG limpos e cards 3D interativos (`HWC`/`CHW`, `Embeddings`, `Q/K/V`).
3. **Ponte teórica** — equação isolada, papéis de cada variável e rastreio explícito de *shapes*.
4. **Exemplo guiado** — *step walkthroughs* com histórias reais e contraexemplos lado a lado.
5. **Simulador + missão verificável** — prática ativa no navegador com feedback imediato e código PyTorch equivalente (com cópia e exportação `.ipynb` para Colab).

Além disso, a plataforma oferece **roteamento por URL** (`?lesson=resnet&step=1`), **Modo aula** (tela limpa para projeção em sala/gravação), **busca global (`Ctrl+K`) com glossário** e **exportação/importação de progresso em JSON** (sem login).

---

## Mapa do currículo (5 módulos · 42 lições)

| Módulo | Foco | Lições |
| :--- | :--- | :--- |
| **1. Fundamentos & O Neurônio** | Perceptron, Ativações, MLP, GD, Backprop, BCE, Features, Regularização, Otimizadores (`AdamW`), Inicialização (`Xavier`/`He`), LR Schedules, Debug, Matriz de Confusão e Playground | **14** (`1.1` – `1.14`) |
| **2. Visão Computacional (CNNs)** | Tensores RGB (`HWC`/`CHW`), Conv2D, Padding/Stride/Dilation, Campo Receptivo, Pooling/Flatten/Softmax, LeNet-5 → VGG, ResNet, **Transfer Learning** e Laboratório CNN | **9** (`2.1` – `2.9`) |
| **3. Sequências & Embeddings** | Tokenização BPE em bytes, One-Hot vs. Embeddings Densos, Similaridade de Cosseno & Word2Vec, Positional Encoding, RNNs, LSTMs e Laboratório de Sequências | **7** (`3.1` – `3.7`) |
| **4. Attention & Transformers** | Self-Attention (`"banco"`), Q/K/V na mão (`"O gato dorme"`), Multi-Head & Máscara Causal, Bloco Transformer Pre-Norm (`RMSNorm`/`SwiGLU`) e Laboratório de Atenção | **5** (`4.1` – `4.5`) |
| **5. Do Bloco Transformer ao LLM Real** | Amostragem (Temperatura, Top-k, Top-p), KV Cache, **Fine-Tuning (SFT)**, LoRA (`W + (α/r)·B·A`), Quantização (`FP32 → INT4`), **Context Window** e **RAG** | **7** (`5.1` – `5.7`) |

---

## Arquitetura e motores matemáticos

Os simuladores executam matemática real em TypeScript (sem animações falsas), coberta por testes unitários com Vitest:

- `src/engine/math.ts` — funções de ativação, derivadas e utilitários numéricos.
- `src/engine/trainer.ts` & `deepTrainer.ts` — Forward, BCE Loss, Backpropagation, Momentum SGD.
- `src/engine/features.ts` & `metrics.ts` — engenharia de features, matriz de confusão, precisão e recall.
- `src/engine/conv.ts` — convolução 2D, padding, stride, dilation, ReLU e MaxPool.
- `src/engine/seq.ts` — BPE real em bytes UTF-8, similaridade de cosseno e analogias vetoriais.
- `src/engine/transformer.ts` — Scaled Dot-Product Attention, máscara causal, temperatura e estimativa de parâmetros Pre-Norm/SwiGLU.
- `src/engine/llm.ts` — amostragem (`T`/`Top-k`/`Top-p`), KV Cache, LoRA, quantização simétrica (`FP32 → INT4`) e RAG com similaridade de cosseno.

**Stack:** React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · Vitest · Lucide Icons.

---

## Como rodar localmente

```bash
npm install
npm run dev      # inicia servidor de desenvolvimento
npm test         # executa a suíte Vitest
npm run build    # checa tipos (tsc -b) e gera o build em dist/
```

---

## Referências complementares

A lista completa da base técnica, didática, pedagógica e de design editorial está em [`REFERENCES.md`](./REFERENCES.md). Destaques rápidos:

- [`karpathy/nn-zero-to-hero`](https://github.com/karpathy/nn-zero-to-hero) · [`udlbook/udlbook`](https://github.com/udlbook/udlbook) · [`rasbt/stat453-deep-learning-ss21`](https://github.com/rasbt/stat453-deep-learning-ss21) · [`microsoft/AI-For-Beginners`](https://github.com/microsoft/AI-For-Beginners)
- [`poloclub/cnn-explainer`](https://github.com/poloclub/cnn-explainer) · [`vdumoulin/conv_arithmetic`](https://github.com/vdumoulin/conv_arithmetic) · [`cs231n/cs231n.github.io`](https://github.com/cs231n/cs231n.github.io)
- [`karpathy/minbpe`](https://github.com/karpathy/minbpe) · [`tiktokenizer.vercel.app`](https://tiktokenizer.vercel.app) · [`jalammar.github.io/illustrated-word2vec`](https://jalammar.github.io/illustrated-word2vec/) · [`rasbt/LLMs-from-scratch`](https://github.com/rasbt/LLMs-from-scratch)
- [`poloclub/transformer-explainer`](https://github.com/poloclub/transformer-explainer) · [`jalammar.github.io/illustrated-transformer`](https://jalammar.github.io/illustrated-transformer/) · [`harvardnlp/annotated-transformer`](https://github.com/harvardnlp/annotated-transformer) · [3Blue1Brown Attention](https://www.3blue1brown.com/lessons/attention)
- [`distillpub/template`](https://github.com/distillpub/template) · [`edwardtufte/tufte-css`](https://github.com/edwardtufte/tufte-css) · [`ciechanow.ski`](https://ciechanow.ski/)

---

## Checklist rápido pós-deploy

- [x] Atualizar URL de produção (`https://percepto-dl.vercel.app/`).
- [x] Adicionar `og:image` (`1200×630`) em `index.html` e capturas reais no `README.md`.
- [ ] (Opcional) Substituir ou complementar as capturas acima por 1–2 GIFs gravados em vídeo arrastando os sliders ao vivo.
