export interface ProductionNoteRow {
  signal: { pt: string; en: string };
  watch: { pt: string; en: string };
  action: { pt: string; en: string };
}

export const PRODUCTION_NOTES: Record<string, ProductionNoteRow[]> = {
  backprop: [
    {
      signal: { pt: 'Norma do gradiente = NaN / Inf', en: 'Gradient norm = NaN / Inf' },
      watch: { pt: 'global_grad_norm após loss.backward()', en: 'global_grad_norm after loss.backward()' },
      action: {
        pt: 'Ative gradient clipping (max_norm=1.0), reduza o LR e cheque divisões por zero.',
        en: 'Enable gradient clipping (max_norm=1.0), lower LR, and check divisions by zero.',
      },
    },
    {
      signal: { pt: 'Loss estagnada nas camadas iniciais', en: 'Loss stuck in early layers' },
      watch: { pt: 'Gradiente médio da 1ª camada ≈ 0', en: 'Mean gradient in layer 1 ≈ 0' },
      action: {
        pt: 'Troque Sigmoid interna por ReLU/GELU, confira inicialização He/Xavier ou adicione residuais.',
        en: 'Swap internal Sigmoid for ReLU/GELU, verify He/Xavier init, or add residual skips.',
      },
    },
  ],
  debugging: [
    {
      signal: { pt: 'Loss não cai nem em 16 exemplos', en: 'Loss refuses to drop on 16 samples' },
      watch: { pt: 'Overfit de 1 único batch em 60s', en: 'Single-batch overfit sanity check' },
      action: {
        pt: 'Verifique optimizer.zero_grad(), labels invertidos ou Softmax duplo na CrossEntropyLoss.',
        en: 'Check optimizer.zero_grad(), misaligned labels, or double Softmax in CrossEntropyLoss.',
      },
    },
    {
      signal: { pt: 'Treino 99%, Validação 58%', en: 'Train 99%, Validation 58%' },
      watch: { pt: 'Gap crescente entre Loss de treino e validação', en: 'Widening train vs. val loss gap' },
      action: {
        pt: 'Adicione Weight Decay (AdamW), Dropout, data augmentation ou Early Stopping.',
        en: 'Add Weight Decay (AdamW), Dropout, data augmentation, or Early Stopping.',
      },
    },
  ],
  conv2d: [
    {
      signal: { pt: 'VRAM estoura no batch de imagens', en: 'GPU OOM on image batches' },
      watch: { pt: 'Mapas de ativação [B, C, H, W] nas 2 primeiras camadas', en: 'Activation maps [B, C, H, W] in early layers' },
      action: {
        pt: 'Use Stride=2 na entrada (stem), mixed precision (bf16/fp16) ou reduza a resolução.',
        en: 'Use Stride=2 in the stem, mixed precision (bf16/fp16), or lower input resolution.',
      },
    },
    {
      signal: { pt: 'Acurácia cai ao mover o objeto na foto', en: 'Accuracy drops when object shifts' },
      watch: { pt: 'Predição em imagens com pequeno crop/translação', en: 'Predictions under small crops/shifts' },
      action: {
        pt: 'Evite Flatten gigante; use Global Average Pooling antes da camada Linear final.',
        en: 'Avoid huge Flatten layers; use Global Average Pooling before the final Linear head.',
      },
    },
  ],
  'bpe-tokenization': [
    {
      signal: { pt: 'Custo de API 30–50% maior em PT-BR', en: '30–50% higher API cost on non-English text' },
      watch: { pt: 'Razão tokens / caracteres em produção', en: 'Tokens-per-character ratio in production' },
      action: {
        pt: 'Meça tokens reais com tiktoken antes de estimar preço; remova JSON/espaços redundantes.',
        en: 'Measure real tokens with tiktoken before pricing; trim redundant JSON/whitespace.',
      },
    },
    {
      signal: { pt: 'Modelo erra contas ou códigos curtos', en: 'Model misses short codes or math' },
      watch: { pt: 'Como números/IDs são fatiados em subtokens', en: 'How numbers/IDs split into subtokens' },
      action: {
        pt: 'Deixe formatos padronizados e delegue cálculos exatos para ferramentas (tool calling).',
        en: 'Keep formats consistent and offload exact math to deterministic tools.',
      },
    },
  ],
  'self-attention': [
    {
      signal: { pt: 'Latência explode em prompts longos', en: 'Latency spikes on long prompts' },
      watch: { pt: 'Tempo de prefill (TTFT) vs. tamanho do prompt N', en: 'Prefill latency (TTFT) vs. prompt length N' },
      action: {
        pt: 'Atenção cresce O(N²): use FlashAttention, corte contexto morto ou faça sumarização.',
        en: 'Attention scales O(N²): enable FlashAttention, trim stale context, or summarize.',
      },
    },
    {
      signal: { pt: 'Respostas ignoram instruções no meio do prompt', en: 'Model ignores mid-prompt instructions' },
      watch: { pt: 'Taxa de adesão quando a regra fica no meio (Lost in the Middle)', en: 'Rule adherence when placed mid-context' },
      action: {
        pt: 'Coloque regras críticas no início (system) ou no final do prompt e reduza ruído.',
        en: 'Place critical rules at the very start or end of the prompt and trim noise.',
      },
    },
  ],
  'kv-cache': [
    {
      signal: { pt: 'GPU OOM com vários usuários simultâneos', en: 'GPU OOM under concurrent users' },
      watch: { pt: 'VRAM ocupada pelo KV Cache por requisição ativa', en: 'KV Cache VRAM per active request' },
      action: {
        pt: 'Prefira modelos com GQA (Llama 3 / Qwen), ative PagedAttention (vLLM) ou limite max_tokens.',
        en: 'Prefer GQA models (Llama 3 / Qwen), enable PagedAttention (vLLM), or cap max_tokens.',
      },
    },
    {
      signal: { pt: 'Prefill repetido no mesmo system prompt', en: 'Repeated prefill on identical system prompts' },
      watch: { pt: 'Cache hit rate de prefixo (Prompt Caching)', en: 'Prefix cache hit rate (Prompt Caching)' },
      action: {
        pt: 'Mantenha o prefixo estático no topo do prompt para reaproveitar o KV Cache entre chamadas.',
        en: 'Keep static instructions at the top of the prompt to reuse KV Cache across calls.',
      },
    },
  ],
  lora: [
    {
      signal: { pt: 'Modelo decora estilo mas piora raciocínio geral', en: 'Style improves but general reasoning drops' },
      watch: { pt: 'Avaliação em benchmark geral + tarefa-alvo após SFT', en: 'General + target evals after SFT' },
      action: {
        pt: 'Reduza o rank r (ex.: 16 → 8), baixe o LR e misture 10–20% de dados gerais no treino.',
        en: 'Lower rank r (e.g. 16 → 8), reduce LR, and mix 10–20% general instruction data.',
      },
    },
    {
      signal: { pt: 'Latência extra ao servir adaptador', en: 'Extra latency when serving adapter' },
      watch: { pt: 'Tempo por token com adaptador separado vs. fundido', en: 'Per-token latency unmerged vs. merged' },
      action: {
        pt: 'Se servir apenas 1 adaptador, faça merge dos pesos (W + B·A) antes de subir em produção.',
        en: 'If serving a single adapter, merge weights (W + B·A) before deploying.',
      },
    },
  ],
  quantization: [
    {
      signal: { pt: 'Qualidade cai em raciocínio lógico após INT4', en: 'Reasoning quality drops after INT4' },
      watch: { pt: 'Perplexidade e taxa de acerto em JSON/código (FP16 vs. INT4)', en: 'Perplexity & JSON/code accuracy (FP16 vs. INT4)' },
      action: {
        pt: 'Use quantização consciente de outliers (AWQ/GPTQ/Q4_K_M) ou suba para Q6_K/INT8.',
        en: 'Use outlier-aware quantization (AWQ/GPTQ/Q4_K_M) or step up to Q6_K/INT8.',
      },
    },
    {
      signal: { pt: 'Modelo cabe na VRAM mas gera lento', en: 'Model fits in VRAM but decodes slowly' },
      watch: { pt: 'Largura de banda de memória (GB/s) vs. tokens/s', en: 'Memory bandwidth (GB/s) vs. tokens/s' },
      action: {
        pt: 'Decodificação é memory-bound: INT4 reduz o tráfego de pesos em ~4× e acelera tokens/s.',
        en: 'Decoding is memory-bound: INT4 cuts weight traffic by ~4× and boosts tokens/s.',
      },
    },
  ],
  'rag-context': [
    {
      signal: { pt: 'LLM responde o oposto da política da empresa', en: 'LLM answers the opposite of company policy' },
      watch: { pt: 'Chunks recuperados em perguntas com negação ou exceção', en: 'Retrieved chunks on negated/exception queries' },
      action: {
        pt: 'Combine busca vetorial + BM25 (híbrida), adicione reranker e garanta overlap nos chunks.',
        en: 'Combine vector + BM25 (hybrid), add a reranker, and keep chunk overlap intact.',
      },
    },
    {
      signal: { pt: 'Fatura mensal sobe sem aumento de usuários', en: 'Monthly bill climbs without user growth' },
      watch: { pt: 'Input tokens p50/p95 e Top-k médio por consulta', en: 'Input tokens p50/p95 and average Top-k per query' },
      action: {
        pt: 'Corte Top-k excessivo (ex.: 10 → 4 com reranker) e troque JSON verboso por texto enxuto.',
        en: 'Trim excessive Top-k (e.g. 10 → 4 with reranking) and replace verbose JSON with compact text.',
      },
    },
  ],
};
