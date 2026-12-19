import { Lesson } from '../types/curriculum';
import { MINI_GPT_PYTORCH_CODE } from '../engine/miniGpt';

export const MODULE_5_LESSONS: Lesson[] = [
  {
    id: 'llm-sampling',
    moduleId: 'module-5',
    number: '5.1',
    title: 'Amostragem Autoregressiva: Temperatura, Top-k e Top-p',
    subtitle: 'Como os logits do último bloco viram a próxima palavra sem soar robótico nem incoerente.',
    duration: '5 min',
    visualizer: 'llm-sampling',
    pytorchCode: [
      '# logits: [vocab_size]',
      'logits = logits / temperature',
      'top_vals, top_idx = torch.topk(logits, k=top_k)',
      'probs = torch.softmax(top_vals, dim=-1)',
      '# Top-p (nucleus): mantém o menor grupo com soma >= top_p',
      'next_token = top_idx[torch.multinomial(probs, num_samples=1)]',
    ],
    steps: [
      {
        id: 'samp-1',
        title: 'Escolhendo a próxima palavra a partir dos logits',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'No Módulo 4 vimos o Bloco Transformer produzir um vetor final para a última posição da frase. Multiplicando esse vetor pela matriz de saída (LM Head), obtemos um logit bruto para cada palavra do vocabulário. A dor que surge agora é de decisão: escolher sempre a palavra de maior nota (greedy) gera textos repetitivos, enquanto sortear totalmente ao acaso gera frases sem sentido.',
            'Os controles de Temperatura, Top-k e Top-p resolvem esse dilema equilibrando fidelidade e diversidade na hora de gerar cada token. O trade-off é direto: filtros rígidos tornam a resposta previsível e segura (bom para código e extração de dados), enquanto filtros abertos aumentam criatividade e também o risco de alucinação.',
          ],
          anatomyType: 'llm-sampling',
          anatomyCaption:
            'Os logits brutos são escalados pela Temperatura (T), filtrados por Top-k e Top-p (nucleus) e normalizados via Softmax antes do sorteio do próximo token.',
          equation: 'Shape: [V] → [k] → 1 token   |   pᵢ = exp(zᵢ / T) / ∑ exp(zⱼ / T)',
          theory: [
            'Cada controle atua em uma etapa bem definida da fila de amostragem:',
            '• Temperatura (T): divide os logits antes do Softmax. Valores menores que 1 acentuam a diferença entre o 1º colocado e o resto; valores maiores que 1 aproximam as barras.',
            '• Top-k: corta a cauda mantendo apenas os k candidatos mais bem pontuados.',
            '• Top-p (nucleus): em vez de um número fixo k, soma probabilidades do topo para baixo e para assim que atinge a massa p (ex.: 90%). Em contextos óbvios mantém 1–2 palavras; em contextos abertos mantém várias.',
          ],
          guidedExample: {
            title: 'Ajustando Temperatura, Top-k e Top-p ao vivo',
            intro:
              'Explore os presets Greedy, Equilibrado e Criativo abaixo ou arraste os sliders para ver quais palavras sobrevivem ao corte e como a probabilidade é renormalizada para somar 100%:',
            interactiveDemo: 'sampling-walkthrough',
            dictionary: [
              'Logit (zᵢ) = pontuação bruta atribuída pelo modelo antes do Softmax',
              'T = Temperatura (> 0); quanto menor, mais concentrada a escolha',
              'Top-k / Top-p = filtros que removem tokens improváveis antes do sorteio',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Em uma tarefa de gerar código JSON estrito, qual combinação tende a falhar menos?',
          options: [
            'Temperatura baixa (ex.: 0.1–0.3) ou Greedy (Top-k = 1)',
            'Temperatura alta (ex.: 2.0) sem filtro Top-k',
            'Top-p = 0.99 com Temperatura 1.8',
          ],
          correctIndex: 0,
          explanation:
            'Estruturas rígidas exigem alta probabilidade no token sintaticamente correto. Temperatura baixa evita sortear símbolos raros que quebram o JSON.',
        },
        codeHighlight: [2, 3, 4, 6],
      },
    ],
  },
  {
    id: 'kv-cache',
    moduleId: 'module-5',
    number: '5.2',
    title: 'KV Cache: Por Que LLMs Não Recalculam Tudo',
    subtitle: 'Trocando computação quadrática redundante por memória VRAM ao gerar token por token.',
    duration: '6 min',
    visualizer: 'kv-cache',
    pytorchCode: [
      '# Em cada passo de decodificação (apenas 1 token novo x_t):',
      'q_t = x_t @ W_q                        # [1, d_kv]',
      'k_t, v_t = x_t @ W_k, x_t @ W_v        # calcula só o novo!',
      'K_cache = torch.cat([K_cache, k_t], dim=0)',
      'V_cache = torch.cat([V_cache, v_t], dim=0)',
      'attn = softmax((q_t @ K_cache.T) / math.sqrt(d_k)) @ V_cache',
    ],
    steps: [
      {
        id: 'kv-1',
        title: 'Reaproveitando Keys e Values do passado',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Em um modelo autoregressivo com Máscara Causal (Lição 4.3), os tokens passados nunca olham para os tokens futuros. Sem otimização, porém, toda vez que o modelo gera uma nova palavra ele recalcula Q, K e V de toda a frase desde o início — desperdiçando enorme poder de GPU.',
            'O KV Cache resolve isso guardando em memória VRAM as matrizes K e V já calculadas em cada camada. A cada novo token, o modelo projeta apenas o token recém-criado e anexa no cache. O trade-off é clássico de engenharia: velocidade brutal de geração em troca de consumo crescente de VRAM conforme a conversa aumenta.',
          ],
          anatomyType: 'kv-cache',
          anatomyCaption:
            'Em vez de recomputar K e V de toda a sequência [1..t], o modelo projeta apenas x_t e concatena k_t e v_t ao cache já salvo na GPU.',
          equation: 'Memória = 2 · L · n_kv · d_head · T · bytes   |   Custo K/V: O(T²) → O(T)',
          theory: [
            'Entender essa fórmula explica por que modelos modernos usam Grouped-Query Attention (menos cabeças KV que cabeças Q) e quantização de cache:',
            '• O fator 2 vem de guardar tanto K quanto V para cada token.',
            '• L é o número de camadas Transformer empilhadas.',
            '• n_kv · d_head define o tamanho do vetor salvo por camada e por token.',
            '• T é o comprimento total da sequência; dobrar a janela de contexto dobra exatamente o tamanho do KV Cache por usuário.',
          ],
          guidedExample: {
            title: 'Simulador de economia de cálculo vs. custo de VRAM',
            intro:
              'Arraste o tamanho da sequência (T) e o número de camadas (L) abaixo para comparar quantas projeções K/V são economizadas e quanta memória o cache exige:',
            interactiveDemo: 'kv-cache-walkthrough',
            dictionary: [
              'Sem cache: T·(T+1)/2 projeções K/V acumuladas',
              'Com cache: exatamente T projeções K/V (1 por token gerado)',
              'bytes = 2 em FP16/BF16, 1 em FP8/INT8',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Se um usuário dobra a conversa de 2.048 para 4.096 tokens, o que acontece com o KV Cache dele?',
          options: [
            'Dobra exatamente (crescimento linear em T)',
            'Fica igual, pois os pesos do modelo não mudam',
            'Cai pela metade graças à Máscara Causal',
          ],
          correctIndex: 0,
          explanation:
            'Cada token adicional gera um novo par (k_t, v_t) em todas as L camadas; logo o tamanho do cache cresce linearmente com T.',
        },
        codeHighlight: [3, 4, 5, 6],
      },
    ],
  },
  {
    id: 'fine-tuning-sft',
    moduleId: 'module-5',
    number: '5.3',
    title: 'Fine-Tuning (SFT): Do Modelo Base ao Assistente',
    subtitle: 'Como um completador de texto vira um assistente útil — e por que o treino completo estoura a VRAM.',
    duration: '6 min',
    visualizer: 'fine-tuning-sft',
    pytorchCode: [
      '# Supervised Fine-Tuning (SFT): calcula a loss só nos tokens da resposta',
      'logits = model(input_ids)                     # [B, T, V]',
      'loss = F.cross_entropy(logits.view(-1, V), labels.view(-1), ignore_index=-100)',
      'loss.backward()                               # exige gradientes para TODOS os pesos',
      'optimizer.step()                              # AdamW guarda m, v e pesos em FP32',
    ],
    steps: [
      {
        id: 'sft-1',
        title: 'Por que um LLM pré-treinado ainda não sabe conversar',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Depois do pré-treino em trilhões de tokens da internet, um LLM é apenas um excelente completador de texto: se você envia uma pergunta, ele pode simplesmente continuar escrevendo outras perguntas parecidas em vez de responder. A dor que o Supervised Fine-Tuning (SFT) resolve é ensinar o formato de conversa útil sem precisar repetir o pré-treino bilionário.',
            'No SFT, aplicamos Transfer Learning (Lição 2.8) ao modelo base usando milhares de pares [Instrução → Resposta], calculando a Cross-Entropy Loss apenas sobre os tokens da resposta (mascarando a instrução com ignore_index = -100). O trade-off do Full Fine-Tuning são dois custos pesados: risco de catastrophic forgetting (esquecer habilidades gerais se o learning rate for alto) e consumo brutal de memória VRAM — cerca de 16 bytes por parâmetro no AdamW em mixed precision.',
          ],
          anatomyType: 'fine-tuning-sft',
          anatomyCaption:
            'O modelo base recebe pares [Instrução → Resposta]; a Loss atua apenas nos tokens de resposta, atualizando os pesos para seguir instruções.',
          equation: 'VRAM (Full SFT) ≈ 16 bytes/param   |   Pesos (2B) + Grads (2B) + AdamW FP32 (12B)',
          theory: [
            'Entender para onde vai a memória no Full Fine-Tuning explica toda a engenharia moderna de LLMs:',
            '• Pesos em FP16/BF16: 2 bytes por parâmetro (ex.: 16 GB para 8B).',
            '• Gradientes em FP16/BF16: mais 2 bytes por parâmetro (+16 GB).',
            '• Estados do AdamW (pesos mestres FP32 + médias m e v em FP32): 12 bytes por parâmetro (+96 GB!).',
            '• Resultado: um modelo 8B que roda em 16 GB de inferência exige ~128 GB só para estados de treino — motivando diretamente o LoRA na Lição 5.4.',
          ],
          guidedExample: {
            title: 'Modelo Base vs. SFT e calculadora de VRAM do Full Fine-Tuning',
            intro:
              'Compare abaixo como o modelo base e o modelo pós-SFT reagem à mesma pergunta e teste quanto de VRAM o Full Fine-Tuning exige em 3B, 8B e 70B:',
            interactiveDemo: 'sft-walkthrough',
            dictionary: [
              'SFT = Supervised Fine-Tuning sobre pares curados de Instrução → Resposta',
              'ignore_index = -100 faz a Loss ignorar os tokens da pergunta e punir só erros na resposta',
              'Catastrophic forgetting = perda de conhecimento prévio ao ajustar pesos agressivamente',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Por que o Full Fine-Tuning com AdamW em mixed precision exige cerca de 8× mais VRAM do que apenas rodar o modelo em inferência FP16?',
          options: [
            'Porque duplica o tamanho do vocabulário BPE',
            'Porque além dos pesos (2B), precisa guardar gradientes (2B) e estados do AdamW em FP32 (12B)',
            'Porque a Máscara Causal desativa o KV Cache',
          ],
          correctIndex: 1,
          explanation:
            'Inferência FP16 usa ~2 bytes/parâmetro; já o treino completo com AdamW precisa de ~16 bytes/parâmetro (pesos + gradientes + cópia FP32 + momentos m e v).',
        },
        codeHighlight: [2, 3, 4, 5],
      },
    ],
  },
  {
    id: 'lora',
    moduleId: 'module-5',
    number: '5.4',
    title: 'Fine-Tuning Eficiente com LoRA',
    subtitle: 'Adaptando bilhões de parâmetros treinando apenas duas matrizes finas A e B.',
    duration: '6 min',
    visualizer: 'lora',
    pytorchCode: [
      '# W congelada: [d_out, d_in]  (requires_grad = False)',
      'A = nn.Parameter(torch.randn(r, d_in) * 0.01)',
      'B = nn.Parameter(torch.zeros(d_out, r))',
      'scale = alpha / r',
      'y = x @ W.T + scale * (x @ A.T @ B.T)',
    ],
    steps: [
      {
        id: 'lora-1',
        title: 'Por que não reajustar todos os bilhões de pesos?',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Ajustar um LLM de 8B parâmetros com Fine-Tuning completo exige guardar gradientes e estados do otimizador AdamW para todos os pesos — dezenas de gigabytes de VRAM só para adaptar o modelo a uma tarefa específica. Além disso, cada cliente exigiria uma cópia inteira de 16 GB do modelo.',
            'A técnica LoRA (Low-Rank Adaptation) parte de uma observação prática: o ajuste necessário ΔW vive em uma dimensão muito menor (posto baixo r). Ela congela a matriz original W e aprende apenas duas matrizes finas B e A cuja multiplicação B·A aproxima ΔW. O ganho é enorme em memória e custo; o trade-off é que um rank r pequeno demais limita adaptações muito distantes do pré-treino.',
          ],
          anatomyType: 'lora',
          anatomyCaption:
            'A matriz original W permanece congelada (sem gradientes). O desvio aprendido é fatorado em B [d×r] e A [r×d], somado à saída com fator α/r.',
          equation: 'Shape: [d, d] ≈ [d, r] · [r, d]   |   h = W·x + (α / r) · B·A·x',
          theory: [
            'Observe por que B começa zerada e A com ruído gaussiano pequeno: no passo zero do treino, B·A = 0, então o modelo adaptado se comporta exatamente igual ao modelo base pré-treinado, evitando destruir conhecimento logo no início.',
            '• Params totais de W: d × d (ex.: 4096 × 4096 = 16,78M).',
            '• Params do LoRA: r × (d + d). Com r = 8, são apenas 65.536 parâmetros — menos de 0,4%!',
            '• Em inferência, podemos fundir W_final = W + (α/r)·B·A, resultando em zero latência extra.',
          ],
          guidedExample: {
            title: 'Calculadora visual de rank r e redução de parâmetros',
            intro:
              'Mude a dimensão d e arraste o posto r para ver como B e A encolhem perto de W e acompanhe a fração real de parâmetros treináveis:',
            interactiveDemo: 'lora-walkthrough',
            dictionary: [
              'W = matriz congelada original [d × d]',
              'r = rank (posto baixo, tipicamente 4, 8, 16 ou 32)',
              'α/r = fator de escala que controla a força do adaptador LoRA',
            ],
            calculations: [],
          },
        },
        codeHighlight: [1, 2, 3, 5],
      },
    ],
  },
  {
    id: 'quantization',
    moduleId: 'module-5',
    number: '5.5',
    title: 'Quantização: Como um LLM Cabe em um Notebook',
    subtitle: 'Reduzindo pesos de FP32 para FP16, INT8 e INT4 e medindo o erro de reconstrução.',
    duration: '5 min',
    visualizer: 'quantization',
    pytorchCode: [
      '# Quantização simétrica simples por tensor:',
      'q_max = 7  # INT4 com sinal (-7..+7)',
      'scale = w.abs().max() / q_max',
      'w_q = torch.clamp(torch.round(w / scale), -q_max, q_max).to(torch.int8)',
      'w_hat = w_q.float() * scale  # reconstrução aproximada',
    ],
    steps: [
      {
        id: 'quant-1',
        title: 'Menos bits por peso, muito menos memória',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Em precisão total (FP32 = 4 bytes por número), apenas os pesos de um modelo de 8B parâmetros ocupam 32 GB de memória — inviável em grande parte dos notebooks e GPUs domésticas.',
            'A quantização reduz o número de bits usados para armazenar cada peso (FP16 = 2 bytes, INT8 = 1 byte, INT4 = 0,5 byte), usando um fator de escala s para mapear números contínuos em inteiros compactos. O ganho em memória e banda é de 2× a 8×; o trade-off é um pequeno erro de arredondamento (Δ) que pode degradar raciocínios sutis se feito sem cuidado.',
          ],
          anatomyType: 'quantization',
          anatomyCaption:
            'Cada peso contínuo w é dividido pela escala s e arredondado para uma grade discreta de inteiros (127 níveis em INT8, 7 níveis positivos em INT4).',
          equation: 's = max(|w|) / q_max   |   q = round(w / s)   |   ŵ = q · s',
          theory: [
            'A quantização simétrica guarda apenas 1 número em ponto flutuante (a escala s) para cada bloco ou tensor inteiro de pesos:',
            '• FP32 (4 bytes): referência completa (~32 GB para 8B params).',
            '• FP16 / BF16 (2 bytes): padrão de treino e inferência moderna (~16 GB para 8B).',
            '• INT8 (1 byte): 255 níveis inteiros, perda quase imperceptível (~8 GB para 8B).',
            '• INT4 (0,5 byte): 15 níveis inteiros (−7..+7); cabe facilmente em laptops (~4 GB para 8B), mas apresenta erro médio (MAE) maior.',
          ],
          guidedExample: {
            title: 'Quantizando pesos reais em FP32, FP16, INT8 e INT4',
            intro:
              'Alterne entre os formatos e tamanhos de modelo (8B, 14B, 70B) abaixo para comparar a economia real de memória e o erro |Δ| em cada peso:',
            interactiveDemo: 'quantization-walkthrough',
            dictionary: [
              's = fator de escala que mapeia o maior valor |w| ao inteiro máximo q_max',
              'MAE = média de |w − ŵ| (erro de reconstrução após voltar para float)',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Ao sair de FP16 (2 bytes) para INT4 (0,5 byte), quanto cai aproximadamente o espaço ocupado pelos pesos?',
          options: [
            'Cai 4× (de ~16 GB para ~4 GB em um modelo 8B)',
            'Cai 2× (de ~16 GB para ~8 GB)',
            'Fica quase igual por causa da escala s',
          ],
          correctIndex: 0,
          explanation:
            'Cada peso usa 4 vezes menos bits (16 → 4). Como a escala s é compartilhada entre blocos inteiros de pesos, o overhead extra é minúsculo.',
        },
        codeHighlight: [2, 3, 4, 5],
      },
    ],
  },
  {
    id: 'context-window',
    moduleId: 'module-5',
    number: '5.6',
    title: 'Janela de Contexto (Context Window): A Memória Curta do LLM',
    subtitle: 'O que entra na conta de tokens, por que o limite existe e o que acontece quando o prompt estoura.',
    duration: '5 min',
    visualizer: 'context-window',
    pytorchCode: [
      '# O limite da janela inclui TUDO: system + histórico + docs + resposta',
      'max_context = model.config.max_position_embeddings  # ex.: 8192 ou 128000',
      'input_tokens = tokenizer.encode(system + history + docs)',
      'remaining_for_reply = max_context - len(input_tokens)',
      'assert remaining_for_reply > 0, "Prompt estourou a Context Window!"',
    ],
    steps: [
      {
        id: 'cw-1',
        title: 'Por que um LLM não consegue ler todos os seus documentos de uma vez',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Antes de falar em conectar um LLM aos documentos da sua empresa, precisamos entender a restrição física que governa toda conversa com um modelo de linguagem: a Janela de Contexto (Context Window). Pense nela como a "mesa de trabalho" finita do modelo — tudo o que o LLM consegue enxergar para gerar a próxima palavra precisa caber em cima dessa mesa ao mesmo tempo.',
            'Essa mesa tem um limite fixo de tokens (como 4k, 8k, 32k ou 128k) por dois motivos diretos que você já estudou: a matriz de Self-Attention cresce como T × T (Lição 4.2) e o KV Cache cresce linearmente em VRAM a cada token extra (Lição 5.2). O trade-off de tentar entupir a janela é real: além de aumentar custo e latência, informações enterradas no meio de prompts gigantes sofrem queda de precisão (fenômeno conhecido como Lost in the Middle).',
          ],
          anatomyType: 'context-window',
          anatomyCaption:
            'A Context Window é o orçamento total de tokens compartilhado entre System Prompt, Histórico, Documentos colados e a própria Resposta gerada.',
          equation: 'tokens(System) + tokens(Histórico) + tokens(Docs) + tokens(Resposta) ≤ T_max',
          theory: [
            'Um erro muito comum é achar que a Context Window mede apenas o tamanho da sua pergunta atual. Na realidade, quatro blocos disputam exatamente o mesmo espaço:',
            '• System Prompt: as instruções fixas de comportamento e regras do assistente.',
            '• Histórico da conversa: todas as perguntas e respostas anteriores que o chat reenvia a cada turno.',
            '• Documentos ou trechos colados: qualquer texto extra que você passa para o modelo ler.',
            '• Espaço reservado para a resposta: cada token que o modelo gera também ocupa a mesa — se a entrada já consumiu 100%, não sobra espaço nem para responder.',
            'Quando a soma passa de T_max, o sistema precisa truncar (cortar) mensagens antigas ou pedaços dos documentos — e o modelo simplesmente deixa de saber que aquilo existiu.',
          ],
          guidedExample: {
            title: 'Simulador da Context Window: distribuindo o orçamento de tokens',
            intro:
              'Arraste os sliders de Histórico, Documentos colados e Espaço para resposta abaixo e teste estourar uma janela de 4k tokens para ver quando ocorre truncamento:',
            interactiveDemo: 'context-window-walkthrough',
            dictionary: [
              'T_max = limite máximo de tokens que cabem na janela de contexto do modelo',
              'Truncamento = descarte automático do que excede T_max',
              'Lost in the Middle = queda de atenção em trechos perdidos no meio de prompts muito longos',
            ],
            calculations: [],
          },
        },
        prediction: {
          question: 'O que entra na contagem total de tokens da Context Window de um LLM?',
          options: [
            'Apenas a última pergunta digitada pelo usuário',
            'System prompt + histórico reenviado + documentos colados + a própria resposta gerada',
            'Apenas os documentos PDF anexados',
          ],
          correctIndex: 1,
          explanation:
            'O LLM não tem memória oculta fora do prompt: a cada turno ele reprocessa todo o texto visível na mesa, e cada novo token gerado também consome esse limite.',
        },
        codeHighlight: [2, 3, 4, 5],
      },
    ],
  },
  {
    id: 'rag-context',
    moduleId: 'module-5',
    number: '5.7',
    title: 'RAG (Retrieval-Augmented Generation): Como Funciona Passo a Passo',
    subtitle: 'Dando memória externa ao LLM em 2 fases: indexação offline em banco vetorial e busca semântica na hora da pergunta.',
    duration: '7 min',
    visualizer: 'rag-context',
    pytorchCode: [
      '# FASE 1 (Offline): fatiar documentos e salvar embeddings no banco vetorial',
      'doc_embs = embed_model.encode(chunks)         # [N_chunks, d]',
      '',
      '# FASE 2 (Online): pergunta vira vetor -> busca por cosseno -> Top-k no prompt',
      'query_emb = embed_model.encode(question)      # [1, d]',
      'scores = F.cosine_similarity(query_emb, doc_embs, dim=-1)',
      'top_idx = torch.topk(scores, k=top_k).indices',
      'context = "\\n".join([chunks[i] for i in top_idx])',
      'prompt = f"Responda usando apenas o contexto:\\n{context}\\n\\nPergunta: {question}"',
    ],
    steps: [
      {
        id: 'rag-1',
        title: 'Como o RAG busca apenas o que importa antes do LLM responder',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Na Lição 5.6 vimos que não dá para colar uma biblioteca inteira de PDFs dentro da Context Window. Ao mesmo tempo, os pesos de um LLM ficam congelados na data em que o treino terminou — ele não conhece manuais internos, contratos ou dados atualizados hoje, e tende a alucinar quando perguntado sobre fatos que não viu.',
            'O RAG (Retrieval-Augmented Generation, ou Geração Aumentada por Recuperação) resolve isso separando "onde o conhecimento fica guardado" (fora do modelo, em uma base buscável) de "quem redige a resposta" (o LLM). Em vez de mandar 500 páginas no prompt, um buscador semântico seleciona apenas os 2 ou 3 parágrafos realmente relevantes para aquela pergunta e coloca só esses trechos na Context Window. O trade-off é claro: a qualidade final passa a depender da busca — se o trecho certo não for recuperado, o LLM não terá a informação na mesa para responder.',
          ],
          anatomyType: 'rag-context',
          anatomyCaption:
            'O RAG opera em duas fases: offline (cima) os documentos viram chunks e embeddings em um banco vetorial; online (baixo) a pergunta busca os Top-k trechos para montar o prompt aumentado.',
          equation: 'Fase 1 (Offline): Docs → Chunks → Embeddings   |   Fase 2 (Online): cos(q, d) → Top-k → Prompt → LLM',
          theory: [
            'Para entender RAG sem mistério, acompanhe as duas fases completamente separadas:',
            'Passo 1 — Fase Offline · Chunking (fatiar): antes de qualquer usuário perguntar, pegamos documentos longos (PDFs, páginas, manuais) e cortamos em trechos menores chamados chunks (ex.: parágrafos de 200–400 tokens). Fatiar evita trazer 40 páginas quando só 1 parágrafo responde à dúvida.',
            'Passo 2 — Fase Offline · Indexação Vetorial: cada chunk passa por um modelo de Embeddings (Lição 3.2) e vira um vetor numérico que captura seu significado. Guardamos o texto do chunk junto com seu vetor em um Banco Vetorial.',
            'Passo 3 — Fase Online · Busca Semântica (Retrieval): quando o usuário faz uma pergunta, ela passa pelo mesmo modelo de Embeddings e vira o vetor q. Calculamos a Similaridade de Cosseno (Lição 3.3) entre q e os vetores salvos, pegando apenas os Top-k trechos mais parecidos que cabem no orçamento da Context Window.',
            'Passo 4 — Fase Online · Geração Aumentada (Augmented Generation): colamos os Top-k trechos recuperados junto da pergunta no prompt ("Use apenas os trechos abaixo e cite a fonte...") e enviamos ao LLM, que usa Atenção (Módulo 4) e Amostragem (Lição 5.1) para redigir a resposta ancorada nos fatos.',
            'Quando escolher Prompting vs. RAG vs. Fine-Tuning / LoRA na prática?\n• Prompting direto: quando a informação é pequena e já cabe limpa na Context Window.\n• RAG (esta lição): quando você precisa de fatos privados, documentos longos ou dados que mudam todo dia (com citação de fonte).\n• Fine-Tuning / LoRA (Lições 5.3 e 5.4): quando você quer mudar estilo, formato, tom ou comportamento do modelo — não para tentar memorizar um banco de dados vivo.',
          ],
          guidedExample: {
            title: 'Percorra as 4 etapas do RAG ao vivo (Indexação → Busca → Prompt)',
            intro:
              'Navegue pelas 4 etapas abaixo para ver primeiro os chunks e embeddings salvos no banco vetorial (offline), depois a pergunta virando vetor q, a busca por cosseno respeitando o orçamento de tokens e, por fim, o prompt exato enviado ao LLM:',
            interactiveDemo: 'rag-walkthrough',
            dictionary: [
              'Chunk = trecho curto recortado de um documento maior',
              'Banco Vetorial = índice que guarda cada chunk junto com seu vetor de embedding',
              'cos(q, d) = similaridade de cosseno entre a pergunta q e o trecho d',
              'Prompt aumentado = prompt final montado com [trechos recuperados + pergunta]',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'No RAG, em que momento os documentos da empresa são fatiados (chunking) e transformados em embeddings?',
          options: [
            'Antes das perguntas, na Fase Offline de indexação no banco vetorial',
            'Somente depois que o LLM gera a resposta',
            'Durante o pré-treino do LLM na GPU',
          ],
          correctIndex: 0,
          explanation:
            'Indexar os documentos offline permite que, na hora da pergunta (online), o sistema apenas transforme a pergunta em vetor q e faça uma busca rápida por cosseno.',
        },
        codeHighlight: [2, 5, 6, 7, 9],
      },
    ],
  },
  // =========================================================================
  // 5.8 — Projeto Capstone: Treine seu Mini-GPT no Navegador
  // =========================================================================
  {
    id: 'mini-gpt',
    moduleId: 'module-5',
    number: '5.8',
    title: 'Capstone: Treine seu Mini-GPT',
    subtitle: 'Junte Embeddings, Contexto, Cross-Entropy e Amostragem treinando ao vivo',
    visualizer: 'mini-gpt-lab',
    duration: '12 min',
    pytorchCode: MINI_GPT_PYTORCH_CODE.split('\n'),
    steps: [
      {
        id: 'mini-gpt-1',
        title: 'Do ruído aleatório à geração de texto',
        body: '',
        blocks: {
          context: [
            'Ao longo de toda a trilha, vimos cada peça separada: Embeddings (3.2), Janela de Contexto (5.6), Máscara Causal (4.3), Cross-Entropy Loss (1.4), Backpropagation (1.5) e Amostragem com Temperatura + Top-p (5.1).',
            'Neste projeto final, inspirado em "Let\'s build GPT: from scratch" (Andrej Karpathy) e "Build a Large Language Model (From Scratch)" (Sebastian Raschka), todas essas peças rodam juntas em um modelo autoregressivo real treinável direto no seu navegador — sem GPU e sem setup.',
          ],
          anatomyType: 'transformer-block',
          anatomyCaption:
            'Fluxo completo do Mini-GPT: janela de contexto [T] → tabela de embeddings [T, d] → projeção linear para logits [V] → Softmax + Cross-Entropy Loss no treino e amostragem (T, Top-p) na geração.',
          equation: 'x[1..T] → E[T, d] → Logits[V] → Softmax → L = -log P(alvo)',
          theory: [
            'Antes do primeiro passo de treino, os pesos são aleatórios: para um vocabulário de V caracteres, o modelo chuta quase uniformemente (1/V), produzindo uma Cross-Entropy Loss inicial próxima de ln(V) ≈ 3.0.',
            'A cada passo de SGD, o modelo lê janelas de T = 4 caracteres, prevê o 5º caractere, calcula o erro (probs − one_hot(alvo)) e atualiza tanto a matriz de saída W quanto a tabela de Embeddings E via Backpropagation.',
            'Na geração, o modelo trabalha de forma autoregressiva: sorteia 1 caractere com Temperatura e Top-p, desloca a janela 1 posição para a direita e repete o processo.',
          ],
          guidedExample: {
            title: 'O que observar durante o treino ao vivo abaixo',
            intro:
              'Escolha um dos 3 mini-corpora em português (Versos curtos, Nomes brasileiros ou Mini-código Python) e acompanhe a transição do modelo em três fases:',
            dictionary: [
              'Passo 0 (Loss ≈ 3.0) = saída puramente aleatória, sem sílabas nem espaços corretos',
              'Passos 25–80 (Loss ≈ 1.2) = o modelo aprende vogais, consoantes, quebras de linha e prefixos comuns',
              'Passos 100+ (Loss < 0.8) = o modelo gera palavras inteiras e estrutura sintática coerente do corpus',
            ],
            calculations: [],
          },
          simulatorBridge:
            'No laboratório abaixo, aperte "Treinar Mini-GPT" e observe a curva de Loss cair em tempo real:\n• Teste alterar a Temperatura (0.2 vs 1.8) e Top-p depois de treinar para ver a diferença entre memorização fiel e criatividade caótica.\n• Troque para "Mini-código Python" e veja o modelo aprender "def", parênteses e "return" do zero.\n• Clique em "Baixar .ipynb (PyTorch Colab)" para levar a versão completa com Multi-Head Self-Attention para o Google Colab.',
        },
        mission: {
          id: 'mission-mini-gpt-train',
          objective:
            'Treine o Mini-GPT por pelo menos 80 passos até reduzir a Cross-Entropy Loss abaixo de 50% do valor inicial.',
        },
        prediction: {
          question:
            'Se o vocabulário tem V = 25 caracteres e os pesos começam aleatórios (chute uniforme 1/25), qual será aproximadamente a Cross-Entropy Loss inicial?',
          options: [
            'ln(25) ≈ 3.22',
            '0.00 (sem erro antes de treinar)',
            '25.0 (igual ao tamanho do vocabulário)',
          ],
          correctIndex: 0,
          explanation:
            'No chute uniforme P(alvo) = 1/V, a Cross-Entropy é -log(1/V) = ln(V). Esse é o teste de sanidade clássico que Karpathy ensina antes de rodar qualquer treino de LLM.',
        },
        codeHighlight: [22, 23, 35, 36, 41],
      },
    ],
  },
];
