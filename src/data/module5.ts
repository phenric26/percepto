import { Lesson } from '../types/curriculum';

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
    id: 'rag-context',
    moduleId: 'module-5',
    number: '5.6',
    title: 'Context Window e RAG: Dando Memória Externa ao LLM',
    subtitle: 'Por que LLMs alucinam sobre fatos privados e como busca semântica resolve dentro do orçamento de tokens.',
    duration: '6 min',
    visualizer: 'rag-context',
    pytorchCode: [
      '# 1. Similaridade de cosseno entre pergunta e base',
      'scores = F.cosine_similarity(query_emb, doc_embs, dim=-1)',
      'top_idx = torch.topk(scores, k=top_k).indices',
      '# 2. Monta o prompt respeitando o limite da context window',
      'context = "\\n".join([docs[i] for i in top_idx])',
      'prompt = f"Contexto:\\n{context}\\n\\nPergunta: {question}"',
    ],
    steps: [
      {
        id: 'rag-1',
        title: 'Buscando apenas os trechos relevantes para caber na janela',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Os pesos de um LLM congelam o conhecimento do dia em que o treino terminou — ele não conhece seus documentos internos, regras da empresa ou eventos de hoje. Colar a empresa inteira no prompt falha por dois motivos: a janela de contexto (Context Window) tem limite finito de tokens e o custo/latência cresce com cada token extra (como vimos no KV Cache).',
            'O RAG (Retrieval-Augmented Generation) junta Embeddings + Similaridade de Cosseno (Lição 3.3) com o Bloco Transformer (Módulo 4): primeiro busca os Top-k trechos mais próximos da pergunta e depois injeta apenas esses trechos no prompt dentro do orçamento de tokens. O trade-off é depender da qualidade da busca: se o trecho certo não entrar no Top-k ou for cortado pelo orçamento, o modelo ainda pode errar ou inventar.',
          ],
          anatomyType: 'rag-context',
          anatomyCaption:
            'A pergunta vira um embedding comparado por cosseno com os trechos indexados; apenas os Top-k que cabem no orçamento de tokens entram no prompt final.',
          equation: 'cos(q, d) = (q · d) / (‖q‖ · ‖d‖)   |   ∑ tokens(trechos) ≤ orçamento',
          theory: [
            'O ciclo completo do RAG une tudo o que você aprendeu na plataforma:',
            '• Passo 1 — Indexação: documentos são divididos em trechos (chunks) e convertidos em embeddings densos (Lição 3.2).',
            '• Passo 2 — Recuperação: a pergunta vira um vetor q e é comparada por similaridade de cosseno contra cada trecho (Lição 3.3).',
            '• Passo 3 — Orçamento: selecionamos os Top-k trechos até preencher o limite disponível da janela de contexto (Lição 5.2).',
            '• Passo 4 — Geração: o LLM responde usando Atenção (Módulo 4) e Amostragem (Lição 5.1) sobre o contexto injetado.',
            'Quando escolher RAG vs. Fine-Tuning / LoRA na prática?\n• Use Prompting / Contexto quando a instrução é simples e cabe facilmente no prompt.\n• Use RAG (esta lição) quando você precisa de fatos privados, políticas ou dados que mudam todo dia (com fonte auditável).\n• Use Fine-Tuning / LoRA (Lições 5.3 e 5.4) quando você quer ensinar estilo, formato, tom ou comportamento recorrente — nunca para tentar decorar um banco de dados vivo.',
          ],
          guidedExample: {
            title: 'Simulador RAG: busca semântica + orçamento de tokens',
            intro:
              'Alterne a pergunta, aumente ou reduza Top-k e encolha o orçamento da Context Window para observar quais trechos entram no prompt e quais são cortados:',
            interactiveDemo: 'rag-walkthrough',
            dictionary: [
              'cos = similaridade de cosseno entre a pergunta e o trecho (quanto mais perto de 1, mais relevante)',
              'Orçamento = limite de tokens reservado para contexto dentro da Context Window',
            ],
            calculations: [],
          },
        },
        codeHighlight: [2, 3, 5, 6],
      },
    ],
  },
];
