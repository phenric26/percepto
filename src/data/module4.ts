import { Lesson } from '../types/curriculum';

export const MODULE_4_LESSONS: Lesson[] = [
  // =========================================================================
  // 4.1 — Self-Attention: Como palavras "olham" umas para as outras
  // =========================================================================
  {
    id: 'self-attention',
    moduleId: 'module-4',
    number: '4.1',
    title: 'Self-Attention: Como palavras "olham" umas para as outras',
    subtitle: 'Saindo de vetores isolados para representações guiadas pelo contexto inteiro.',
    duration: '6 min',
    visualizer: 'self-attention',
    pytorchCode: [
      'import torch',
      'import torch.nn.functional as F',
      '',
      '# x: [B, T, d_model] (embeddings + positional encoding)',
      'scores = x @ x.transpose(-2, -1)      # afinidade [B, T, T]',
      'weights = F.softmax(scores, dim=-1)   # pesos que somam 100%',
      'context = weights @ x                 # média ponderada [B, T, d_model]',
    ],
    steps: [
      {
        id: 'sa-1',
        title: 'Por que cada palavra precisa consultar o restante da frase',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'No Módulo 3, construímos uma base sólida: texto cru virou tokens BPE (Lição 3.1), cada token ganhou um vetor denso (Lição 3.2) e recebeu informação de posição (Lição 3.4). Mesmo assim, dois problemas gigantes continuavam abertos. Primeiro, a tabela de embeddings guarda um único vetor fixo por palavra: "banco" entra com exatamente os mesmos números tanto em "Sentei no banco da praça" quanto em "Fui ao banco sacar dinheiro". Segundo, RNNs e LSTMs (Lições 3.5 e 3.6) leem uma palavra por vez da esquerda para a direita, o que impede treinar a frase inteira em paralelo na GPU e faz memórias antigas perderem nitidez.',
            'A Self-Attention (autoatenção) resolve as duas dores ao mesmo tempo: em uma única operação matricial paralela, cada token compara seu próprio vetor com todos os outros tokens da frase, decide quem merece mais atenção (em porcentagens que somam 100%) e reescreve seu vetor como uma mistura ponderada do contexto. O trade-off real é o custo de memória: comparar cada token com todos os outros gera uma grade N × N que cresce ao quadrado conforme a frase fica maior (custo O(n²)).',
          ],
          anatomyType: 'self-attention',
          anatomyCaption:
            'A palavra "banco" consulta os demais tokens da frase. Os arcos mais grossos ("praça" 58% e "Sentei" 24%) enviam a maior parte do sinal para formar o novo vetor contextualizado de "banco".',
          equation: 'Shape: [n, d] → afinidade [n, n] → saída [n, d]   |   contexto_i = Σⱼ αᵢⱼ · vⱼ',
          theory: [
            'Relembrando o papel de um vetor de embedding (Lição 3.2): cada coordenada guarda um traço semântico (como natureza, finanças, ação ou objeto). Em vez de trocar esse vetor por um número novo fixo, a Self-Attention faz uma média ponderada inteligente entre os vetores de todas as palavras presentes na frase.',
            'Passo 1 — Medir afinidade: comparamos o token em foco (índice i) com cada outro token (índice j) usando produto escalar — quanto mais alinhadas as direções (como na Similaridade de Cosseno da Lição 3.3), maior a nota bruta.',
            'Passo 2 — Transformar notas em porcentagens (Softmax): relembrando a Lição 2.5, o Softmax converte qualquer lista de notas brutas em pesos positivos αᵢⱼ que somam exatamente 1.00 (100%). Palavras sem relação recebem fatias próximas de 0%; palavras decisivas recebem fatias grandes.',
            'Passo 3 — Misturar os vetores de conteúdo:\nMATH: contexto_i = Σⱼ αᵢⱼ · vⱼ\nCada token empresta um pedaço do seu significado proporcional ao peso αᵢⱼ. O resultado mantém o mesmo formato [n, d], mas agora "banco" carrega explicitamente a marca de "praça" (ou de "dinheiro").',
            'O ganho de velocidade também é decisivo: ao contrário da RNN (que precisava esperar t = 1 terminar para calcular t = 2), todos os tokens se comparam simultaneamente em uma única multiplicação de matrizes na GPU.',
            'Limite e próximo passo: na versão simplificada acima, usamos o mesmo vetor x para perguntar, responder e entregar conteúdo. Isso limita a flexibilidade — uma palavra não consegue separar "o que procuro" de "o que ofereço". Na Lição 4.2 vamos desdobrar x em três papéis distintos: Queries (Q), Keys (K) e Values (V).',
          ],
          guidedExample: {
            title: 'Desambiguando "banco": praça vs. dinheiro',
            intro:
              'Acompanhe a mesma palavra "banco" (começando com um embedding neutro 50% natureza / 50% financeiro) dentro de duas frases opostas. Percorra as 4 etapas abaixo e alterne entre "Banco da praça" e "Banco financeiro" para ver os arcos e o equilíbrio semântico reagindo ao vivo:',
            interactiveDemo: 'attention-context-walkthrough',
            dictionary: [
              'Embedding inicial de "banco" = [0.50 natureza, 0.50 financeiro] (igual nas duas frases)',
              'αᵢⱼ = peso de atenção dado pelo token "banco" ao token j (soma = 100%)',
              'Vⱼ = vetor de conteúdo que cada token oferece para a soma final',
            ],
            calculations: [],
          },
        },
        codeHighlight: [5, 6, 7],
      },
    ],
  },

  // =========================================================================
  // 4.2 — Queries, Keys e Values (Q, K, V)
  // =========================================================================
  {
    id: 'qkv',
    moduleId: 'module-4',
    number: '4.2',
    title: 'Queries, Keys e Values (Q, K, V)',
    subtitle: 'A mecânica matemática da atenção escalada com conta feita na mão.',
    duration: '7 min',
    visualizer: 'qkv',
    pytorchCode: [
      'import math, torch.nn as nn, torch.nn.functional as F',
      '',
      'class SelfAttention(nn.Module):',
      '    def __init__(self, d_model, d_k):',
      '        super().__init__()',
      '        self.Wq = nn.Linear(d_model, d_k, bias=False)',
      '        self.Wk = nn.Linear(d_model, d_k, bias=False)',
      '        self.Wv = nn.Linear(d_model, d_k, bias=False)',
      '',
      '    def forward(self, x):',
      '        Q, K, V = self.Wq(x), self.Wk(x), self.Wv(x)',
      '        scores = (Q @ K.transpose(-2, -1)) / math.sqrt(K.size(-1))',
      '        weights = F.softmax(scores, dim=-1)',
      '        return weights @ V',
    ],
    steps: [
      {
        id: 'qkv-1',
        title: 'Por que dividimos cada palavra em Query, Key e Value',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Na Lição 4.1 vimos a ideia geral da Self-Attention: cada palavra olha para todas as outras e mistura seus significados. Porém, usar o mesmo vetor x para fazer tudo é rígido demais. Em uma frase como "O gato preto dorme", a palavra "dorme" quer procurar quem faz a ação (um sujeito), mas ela mesma contém a etiqueta de verbo e oferece o conteúdo de estado de repouso. Essas três funções são diferentes e precisam de representações separadas.',
            'Por isso o Transformer original (Attention Is All You Need, 2017) introduziu três matrizes de peso treináveis — W_q, W_k e W_v — que transformam cada token em três vetores especializados: Query (Q), Key (K) e Value (V). Essa é a mesma lógica de uma busca em banco de dados ou biblioteca: você digita uma consulta (Q), compara com as etiquetas dos registros (K) e recupera o conteúdo dos registros mais compatíveis (V).',
          ],
          anatomyType: 'qkv',
          anatomyCaption:
            'Cada embedding x passa por 3 projeções lineares independentes (W_q, W_k, W_v), criando os vetores Query (azul), Key (vermelho) e Value (verde). Clique em cada papel acima para inspecionar os números reais do exemplo "O gato dorme".',
          equation: 'Shape: Q,K,V [n, d_k]   |   Attention(Q, K, V) = Softmax( (Q · Kᵀ) / √d_k ) · V',
          theory: [
            'De onde vêm W_q, W_k e W_v: assim como os pesos w de um Perceptron (Lição 1.1) e os filtros de uma CNN (Lição 2.2), essas três matrizes começam com números aleatórios e são aprendidas automaticamente durante o treinamento via Backpropagation (Lição 1.5). É o treino que ensina a Query de um verbo a se alinhar com a Key de um substantivo.',
            'Passo 1 — Projetar entrada em Q, K e V:\nMATH: Q = X · W_q | K = X · W_k | V = X · W_v\nSe X tem formato [n, d_model] (ex.: 3 tokens com dimensão 2), multiplicá-lo por matrizes [d_model, d_k] devolve três matrizes [n, d_k] — uma Query, uma Key e um Value por token.',
            'Passo 2 — Calcular notas de compatibilidade:\nMATH: Scores = Q · Kᵀ   →   shape [n, n]\nCada linha i representa um token "perguntando" e cada coluna j representa um token "respondendo". Quanto maior o produto escalar entre qᵢ e kⱼ, mais forte é o encaixe.',
            'Passo 3 — Escalar dividindo por √d_k:\nQuando a dimensão d_k é grande (em modelos reais, d_k = 64 ou 128), somar 64 multiplicações faz os scores ficarem enormes (como 25 ou 40). No Softmax, números gigantes geram uma única palavra com 99.9% e todas as outras com 0.0% — a curva fica plana (como vimos na Sigmoid da Lição 1.2) e o gradiente quase desaparece. Dividir por √d_k traz a variância de volta para ~1, preservando gradientes saudáveis durante todo o treino.',
            'Passo 4 — Softmax e mistura dos Values:\nMATH: pesos = Softmax(Scores / √d_k) | saída = pesos · V   →   shape [n, d_k]\nCada linha dos pesos soma 100%, e multiplicá-la por V entrega a mistura contextualizada final.',
            'Limite e próximo passo: uma única tripla (W_q, W_k, W_v) só aprende um tipo de relação de cada vez — e ainda deixa tokens futuros vazarem informação durante a geração de texto. Na Lição 4.3 vamos multiplicar esse mecanismo em várias cabeças paralelas (Multi-Head Attention) e bloquear o futuro com a Máscara Causal.',
          ],
          guidedExample: {
            title: 'Conta completa na mão: "O gato dorme" (d_k = 2)',
            intro:
              'Acompanhe passo a passo uma frase real de 3 palavras com números inteiros pequenos para você conferir cada conta mentalmente. Use os botões no topo para trocar o token em foco ("O", "gato" ou "dorme") e ligue/desligue a escala ÷√2 na Etapa 3 para enxergar o efeito direto no Softmax:',
            interactiveDemo: 'qkv-walkthrough',
            dictionary: [
              'X = ["O": [1,0], "gato": [0,2], "dorme": [1,1]] (shape [3, 2])',
              'W_q = [[1,0],[1,1]]  ·  W_k = [[1,1],[0,1]]  ·  W_v = [[2,0],[0,1]]',
              'd_k = 2  →  fator de escala √d_k = √2 ≈ 1.414',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Por que dividimos o produto escalar Q·Kᵀ por √d_k antes de aplicar o Softmax?',
          options: [
            'Para deixar todos os valores negativos',
            'Para impedir que valores muito grandes empurrem o Softmax para extremos quase planos (gradiente sumindo)',
            'Para transformar a matriz em diagonal',
          ],
          correctIndex: 1,
          explanation:
            'Quando d_k cresce, a variância de Q·Kᵀ cresce junto. Dividir por √d_k mantém os logits em escala equilibrada para o Softmax e o gradiente fluírem.',
        },
        codeHighlight: [6, 7, 8, 11, 12, 13, 14],
      },
    ],
  },

  // =========================================================================
  // 4.3 — Multi-Head Attention e Máscara Causal
  // =========================================================================
  {
    id: 'multi-head',
    moduleId: 'module-4',
    number: '4.3',
    title: 'Multi-Head Attention e Máscara Causal',
    subtitle: 'Vários pontos de vista em paralelo e a trava que impede o modelo de "colar" o futuro.',
    duration: '6 min',
    visualizer: 'multi-head',
    pytorchCode: [
      '# Divide d_model em h cabeças paralelas (d_head = d_model // h)',
      'Q = self.Wq(x).view(B, T, h, d_head).transpose(1, 2)  # [B, h, T, d_head]',
      'K = self.Wk(x).view(B, T, h, d_head).transpose(1, 2)',
      'V = self.Wv(x).view(B, T, h, d_head).transpose(1, 2)',
      '',
      'scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_head)',
      'mask = torch.triu(torch.ones(T, T), diagonal=1).bool()',
      'scores = scores.masked_fill(mask, float("-inf"))       # máscara causal',
      'out = (F.softmax(scores, dim=-1) @ V).transpose(1, 2).contiguous().view(B, T, -1)',
      'return self.Wo(out)                                    # mistura cabeças',
    ],
    steps: [
      {
        id: 'mh-1',
        title: 'Por que uma cabeça só não basta (e por que bloqueamos o futuro)',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Em uma frase real existem várias relações acontecendo ao mesmo tempo: em "O gato preto dorme bem", a palavra "dorme" precisa olhar para "gato" (para concordar com o sujeito), enquanto "preto" também aponta para "gato" (adjetivo), e "bem" modifica "dorme" (modo). Uma única atenção (single-head) é obrigada a espremer todas essas pistas em uma única matriz de pesos N × N — diluindo conexões importantes.',
            'A Multi-Head Attention resolve isso dividindo o vetor d_model em h fatias menores (as "cabeças") que rodam a atenção em paralelo: uma cabeça se especializa em gramática, outra em vizinhos próximos, outra em referências longas. Além disso, em modelos geradores de texto (como GPT e Llama), precisamos garantir que nenhuma palavra consiga olhar para o futuro durante o treinamento — função cumprida pela Máscara Causal.',
          ],
          anatomyType: 'multi-head',
          anatomyCaption:
            'A entrada X é dividida em múltiplas cabeças independentes (cada uma com formato [n, d_head] e sua própria máscara causal). No final, Concat junta todas lado a lado e W_o mistura as descobertas de volta em [n, d_model].',
          equation: 'Shape: [n, d] → h cabeças [n, d/h]   |   MultiHead = Concat(head₁,…,headₕ) · W_o',
          theory: [
            'Passo 1 — split_heads (dividir sem aumentar o custo): em vez de multiplicar a largura da rede por h, dividimos d_model em h pedaços iguais (ex.: d_model = 512 com h = 8 gera 8 cabeças de d_head = 64). O custo total de contas fica praticamente igual ao de uma única cabeça gigante, mas com 8 perspectivas independentes.',
            'Passo 2 — Concat + projeção W_o: depois que cada cabeça calcula seu próprio contexto [n, d_head], colamos as h saídas lado a lado recuperando [n, d_model]. Em seguida, multiplicamos pela matriz aprendida W_o para que as cabeças conversem entre si antes de entregar o resultado ao próximo estágio.',
            'Passo 3 — A Máscara Causal (j > i recebe −∞):\nMATH: score[i, j] = −∞  se j > i | Softmax(−∞) = e^{−∞} / Σ = 0.00\nComo o treinamento processa a frase inteira de uma vez, sem essa trava triangular o token "gato" olharia para "preto" e "dorme" antes de tentar prevê-los — trapaceando na tarefa. Somar −∞ antes do Softmax garante peso exatamente zero para qualquer palavra futura, preservando apenas passado e presente.',
            'Evolução moderna (economizando memória em LLMs grandes):\nMATH: MHA (GPT-2 / BERT) → MQA (PaLM) → GQA (Llama 3 / Qwen 2) → MLA (DeepSeek-V2/V3)\nNo MHA clássico cada cabeça tem seu próprio par K e V. Em modelos atuais com contextos gigantes (128K tokens), guardar K e V de todas as cabeças consome gigabytes de GPU — por isso o GQA (Grouped-Query Attention) compartilha menos pares K/V entre grupos de Queries, reduzindo drasticamente a memória quase sem perder qualidade.',
            'Limite e próximo passo: atenção sozinha ainda é apenas uma mistura linear ponderada de vetores V — faltam normalização estável, conexões residuais para empilhar dezenas de camadas e uma rede não-linear para processar cada token. Na Lição 4.4 juntaremos tudo para montar o Bloco Transformer completo.',
          ],
          guidedExample: {
            title: 'Inspecionando 2 cabeças e a Máscara Causal ao vivo',
            intro:
              'Explore a frase "O gato preto dorme bem". Alterne entre a Cabeça 1 (Gramática) e a Cabeça 2 (Contexto Local) para notar como cada cabeça enxerga uma estrutura diferente, e clique em "Máscara Causal" para assistir à metade superior direita da matriz virar −∞ → 0%:',
            interactiveDemo: 'multi-head-walkthrough',
            dictionary: [
              'Linha i (Q) = palavra que está fazendo a consulta',
              'Coluna j (K) = palavra que está sendo consultada',
              'j > i (triângulo superior) = palavras do futuro (bloqueadas quando Máscara Causal = ON)',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Para impedir a palavra na posição i de olhar para palavras futuras (j > i), que valor entra antes do Softmax?',
          options: ['0', '−∞ (menos infinito), que vira 0% após o Softmax', '+1'],
          correctIndex: 1,
          explanation:
            'Colocar 0 antes do Softmax ainda gera peso positivo (e⁰ = 1). Só −∞ zera completamente a probabilidade (e⁻∞ = 0) e renormaliza as posições passadas para somar 100%.',
        },
        codeHighlight: [2, 7, 8, 9, 10],
      },
    ],
  },

  // =========================================================================
  // 4.4 — O Bloco Transformer Completo
  // =========================================================================
  {
    id: 'transformer-block',
    moduleId: 'module-4',
    number: '4.4',
    title: 'O Bloco Transformer Completo',
    subtitle: 'Unindo Atenção, Normalização, Conexão Residual e FFN — e contando até 8 bilhões de parâmetros.',
    duration: '7 min',
    visualizer: 'transformer-block',
    pytorchCode: [
      'class TransformerBlock(nn.Module):',
      '    def __init__(self, d_model, n_heads, ffn_dim):',
      '        super().__init__()',
      '        self.ln1 = nn.RMSNorm(d_model)              # Pre-Norm 1',
      '        self.attn = MultiHeadAttention(d_model, n_heads)',
      '        self.ln2 = nn.RMSNorm(d_model)              # Pre-Norm 2',
      '        self.ffn = SwiGLU(d_model, ffn_dim)         # MLP por token',
      '',
      '    def forward(self, x):',
      '        x = x + self.attn(self.ln1(x))  # residual 1: troca entre tokens',
      '        x = x + self.ffn(self.ln2(x))   # residual 2: processa cada token',
      '        return x                        # shape [B, T, d_model] preservado!',
    ],
    steps: [
      {
        id: 'tb-1',
        title: 'Juntando todas as peças dos Módulos 1, 2 e 3',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Uma camada de Multi-Head Attention mistura informação entre tokens, mas empilhar dezenas de camadas de atenção puras não funciona bem: os valores podem explodir ou sumir, o gradiente sofre para atravessar dezenas de blocos (mesmo problema que quebrou a VGG-32 na Lição 2.6) e não há uma etapa não-linear dedicada a pensar sobre cada token individualmente.',
            'O Bloco Transformer resolve tudo isso combinando exatamente quatro peças que você já domina desta jornada: Normalização (Pre-LN), Multi-Head Attention (Lição 4.3), Conexões Residuais da ResNet (Lição 2.7) e uma Feed-Forward Network — uma MLP clássica (Lição 1.3) aplicada separadamente a cada token. Como o shape de saída [B, T, d_model] é idêntico ao de entrada, basta empilhar 32, 80 ou 96 desses blocos para construir um LLM de fronteira.',
          ],
          anatomyType: 'transformer-block',
          anatomyCaption:
            'Fluxo Pre-Norm de um bloco Transformer moderno: primeiro normalizamos e aplicamos Atenção (misturando tokens) com atalho residual (+ x); depois normalizamos e aplicamos a FFN (processando cada token) com outro atalho residual (+ h).',
          equation: 'Shape: [B, T, d_model] → [B, T, d_model]   |   h = x + MHA(LN(x))   |   out = h + FFN(LN(h))',
          theory: [
            'A divisão exata de trabalho dentro de cada bloco fica cristalina em dois sub-passos:\n• Sub-camada 1 (MHA): faz os tokens conversarem entre si (comunicação).\n• Sub-camada 2 (FFN): aplica uma MLP d → 4d → d em cada token isolado (computação e memória de fatos).',
            'Pre-Norm vs. Post-Norm: o paper original de 2017 normalizava depois da soma: LN(x + sublayer(x)). Já os modelos modernos usam Pre-Norm: x + sublayer(LN(x)). A diferença parece pequena, mas é decisiva: no Pre-Norm, a autoestrada residual fica completamente desobstruída do início ao fim da rede, estabilizando o treino mesmo em modelos gigantes com dezenas de camadas.',
            'O que mudou de 2017 (Transformer original) para 2026 (Llama 3 / Qwen / DeepSeek):\nMATH: LayerNorm → RMSNorm | ReLU → SwiGLU | Sinusoidal PE → RoPE | MHA → GQA | bias=True → bias=False\nO esqueleto macro continua idêntico ao de 2017; cada troca acima trouxe mais estabilidade, menos uso de memória ou maior velocidade na GPU.',
            'Encoder (BERT) vs. Decoder (GPT / Llama): o Encoder desliga a máscara causal para ler frases inteiras de uma só vez (ideal para busca semântica, classificação e embeddings). O Decoder liga a máscara causal para prever um token por vez da esquerda para a direita (ideal para chat, código e geração de texto).',
            'De onde saem os ~8 bilhões de parâmetros do Llama 3 8B (d = 4096, r = 2.6, 32 camadas):\nMATH: MHA = 4·d² ≈ 67.1M | SwiGLU FFN = 3·r·d² ≈ 130.9M | Total por bloco ≈ 198M | 32 blocos ≈ 6.3B (+ embeddings/head ≈ 8B)\nRepare que aproximadamente dois terços dos parâmetros moram dentro da FFN — é lá que grande parte do conhecimento factual fica armazenada.',
            'Limite e próximo passo: entender cada equação no papel fecha a arquitetura do Transformer. Na Lição 4.5 você vai operar um laboratório interativo inspirado no Transformer Explainer para testar ao vivo como escala 1/√d_k, Máscara Causal e Temperatura moldam a atenção em tempo real.',
          ],
          guidedExample: {
            title: 'Anatomia interativa de um bloco Pre-Norm (Encoder vs. Decoder)',
            intro:
              'Percorra as 5 etapas iluminando cada sub-bloco em sequência — do Embedding + Positional Encoding do Módulo 3 até a contagem real de parâmetros de um Llama 3 8B. Alterne entre Decoder (GPT/Llama) e Encoder (BERT) no topo:',
            interactiveDemo: 'transformer-block-walkthrough',
            dictionary: [
              'B = batch size (quantas frases processamos juntas na GPU)',
              'T = comprimento da sequência (quantos tokens tem cada frase)',
              'd_model = largura do vetor de cada token (ex.: 4096 no Llama 3 8B)',
            ],
            calculations: [],
          },
        },
        codeHighlight: [4, 5, 6, 7, 10, 11],
      },
    ],
  },

  // =========================================================================
  // 4.5 — Encoder, Decoder e Encoder-Decoder
  // =========================================================================
  {
    id: 'encoder-decoder',
    moduleId: 'module-4',
    number: '4.5',
    title: 'Encoder, Decoder e Encoder-Decoder',
    subtitle: 'A diferença real entre BERT (entender), GPT/Llama (gerar) e T5/Whisper (traduzir).',
    duration: '7 min',
    visualizer: 'transformer-block',
    pytorchCode: [
      '# 1. Encoder-only (BERT / Embeddings): atenção bidirecional (sem máscara)',
      'enc_out = encoder_layer(x_src)                       # [B, T_src, d]',
      '',
      '# 2. Decoder-only (GPT / Llama): máscara causal triangular (-inf no futuro)',
      'causal_mask = torch.triu(torch.ones(T, T) * float("-inf"), diagonal=1)',
      'dec_out = decoder_layer(x_tgt, attn_mask=causal_mask) # [B, T, d]',
      '',
      '# 3. Encoder-Decoder (T5 / Whisper): Decoder consulta Encoder via Cross-Attention',
      '# Q vem do Decoder; K e V vêm de enc_out (memória do Encoder)',
      'out = decoder_with_cross_attn(x_tgt, memory=enc_out, tgt_mask=causal_mask)',
    ],
    steps: [
      {
        id: 'enc-dec-1',
        title: 'Três jeitos de empilhar o mesmo Bloco Transformer',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Na Lição 4.4 vimos a anatomia de um Bloco Transformer completo (Atenção + Residual + LayerNorm + FFN). Mas uma dúvida aparece imediatamente: se BERT, GPT, Llama e T5 usam o mesmo bloco, por que um serve para buscar documentos no RAG, outro para conversar e outro para traduzir?',
            'A resposta está em como ligamos a atenção entre os tokens. Mudar uma única regra — se um token pode ou não olhar para o futuro, e se existe uma segunda camada de Cross-Attention — dá origem às três grandes famílias de Transformers: Encoder-only, Decoder-only e Encoder-Decoder.',
          ],
          anatomyType: 'transformer-block',
          anatomyCaption:
            'O mesmo bloco de atenção assume três papéis distintos dependendo da máscara de visibilidade: bidirecional (Encoder), causal triangular (Decoder) ou consulta cruzada de entrada para saída (Cross-Attention).',
          equation: 'Encoder: Self-Attn (livre)  |  Decoder: Self-Attn (causal -∞)  |  Cross-Attn: Q_dec · K_encᵀ',
          theory: [
            'Passo 1 — Encoder-only (ex.: BERT, modelos de Embedding do RAG): empilha blocos Transformer SEM máscara causal. Cada palavra enxerga a frase inteira para trás e para frente ao mesmo tempo. Isso produz representações ricas de significado (ótimas para classificação e busca semântica), mas não serve bem para gerar texto livre token a token.\nVISUAL3D:encoder-only',
            'Passo 2 — Decoder-only (ex.: GPT-4, Llama, Claude, Gemini): empilha blocos Transformer COM máscara causal triangular (-∞ acima da diagonal). Cada token só enxerga o passado e a si mesmo. Como o modelo aprende a prever sempre o próximo token, basta alimentá-lo com um prompt e gerar autoregressivamente. Hoje é a arquitetura dominante em LLMs.\nVISUAL3D:decoder-only',
            'Passo 3 — Encoder-Decoder (ex.: Transformer original de 2017, T5, Whisper): combina os dois mundos. Primeiro o Encoder lê toda a entrada (ex.: frase em português ou áudio) de forma bidirecional e gera uma memória [B, T_src, d]. Depois o Decoder gera a saída (ex.: tradução em inglês) com máscara causal, usando uma camada extra de Cross-Attention onde Q vem do Decoder e K, V vêm da saída do Encoder.\nVISUAL3D:encoder-decoder',
            'Passo 4 — Como o Cross-Attention funciona por dentro (Self-Attention vs. Cross-Attention): no Self-Attention (Lição 4.2), a mesma frase gera Q, K e V — então a matriz de pesos é sempre quadrada [T × T]. No Cross-Attention, usamos exatamente a mesma fórmula Softmax(Q·Kᵀ / √d_k)·V, mas com duas sequências diferentes:\n• De onde vem Q (Query): vem do Decoder (o token que está sendo gerado agora, ex.: "cat" em inglês), com shape [B, T_tgt, d_k].\n• De onde vêm K e V (Keys e Values): vêm da saída pronta do Encoder (toda a frase original em português, "O gato dorme"), com shape [B, T_src, d_k].\n• Conta concreta: ao traduzir "O gato dorme" → "The cat ...", a Query de "cat" faz produto escalar contra as 3 Keys do Encoder (ex.: score com "O" = 0.2, com "gato" = 4.1, com "dorme" = 0.5). Depois do Softmax, "gato" recebe ~95% do peso, e o Decoder mistura 95% do Value de "gato" na representação de "cat".\n• Por que a matriz não é quadrada: se a entrada tem T_src = 3 palavras e a saída tem T_tgt = 2 palavras, a matriz de scores Q·Kᵀ tem shape [2 × 3] (e não há máscara causal aqui, porque toda a frase original já existe pronta no Encoder).',
            'Resumo prático de escolha:\n• Precisa transformar texto em vetor para busca/RAG ou classificar? Use Encoder-only (Embeddings).\n• Precisa gerar texto, código ou conversar? Use Decoder-only (LLMs modernos).\n• Precisa mapear uma entrada fechada para outra modalidade/língua (áudio → texto no Whisper)? Encoder-Decoder brilha.',
          ],
          guidedExample: {
            title: 'Compare as 3 arquiteturas e suas matrizes de atenção ao vivo',
            intro:
              'Navegue pelas 3 abas abaixo para inspecionar quem pode olhar para quem na matriz de atenção, o fluxo de shapes e um exemplo concreto de cada família:',
            interactiveDemo: 'encoder-decoder-walkthrough',
            dictionary: [
              'Encoder = lê a entrada inteira de forma bidirecional (sem máscara causal)',
              'Decoder = gera a saída token a token usando máscara causal (-∞ no futuro)',
              'Cross-Attention = ponte onde o Decoder faz perguntas (Q) sobre a memória (K, V) produzida pelo Encoder',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'No Cross-Attention de uma arquitetura Encoder-Decoder (como tradução PT → EN), de onde vêm as matrizes Q, K e V?',
          options: [
            'Q vem do Decoder (palavra sendo gerada) e K, V vêm da saída do Encoder (frase original)',
            'Q, K e V vêm todas apenas do Encoder',
            'Q vem do Encoder e K, V vêm do Decoder',
          ],
          correctIndex: 0,
          explanation:
            'O Decoder gera a "pergunta" (Query) sobre o que precisa traduzir agora, e consulta as "chaves e valores" (Keys e Values) da frase original já processada pelo Encoder.',
        },
        codeHighlight: [2, 5, 6, 10],
      },
    ],
  },

  // =========================================================================
  // 4.6 — Laboratório Ao Vivo: Self-Attention & Máscara Causal (Fechamento Vol. I)
  // =========================================================================
  {
    id: 'transformer-lab',
    moduleId: 'module-4',
    number: '4.6',
    title: 'Laboratório: Self-Attention & Máscara Causal',
    subtitle: 'Inspecione arcos de atenção, temperatura e máscaras ao vivo — fechando o Vol. I.',
    duration: '6 min',
    visualizer: 'transformer-lab',
    pytorchCode: [
      '# Efeito da temperatura T na distribuição Softmax:',
      'scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)',
      'if causal:',
      '    scores = scores.masked_fill(mask, float("-inf"))',
      'weights = F.softmax(scores / temperature, dim=-1)',
      '# T < 1: foco extremo | T = 1: padrão | T > 1: atenção mais espalhada',
    ],
    steps: [
      {
        id: 'tlab-1',
        title: 'Explore como cada controle altera a atenção em tempo real',
        body: '',
        blocks: {
          context: [
            'Nas Lições 4.1 a 4.4 percorremos cada peça do Transformer de forma isolada: a motivação da atenção contextual, o mecanismo Q·K·V escalado por √d_k, o paralelismo de múltiplas cabeças com máscara causal e a arquitetura completa do bloco Pre-Norm.',
            'Neste laboratório final (inspirado no Transformer Explainer), todas essas peças rodam juntas no seu navegador sobre o motor real de multiplicação de matrizes. Você pode testar frases ambíguas, trocar de cabeça e manipular Temperatura, escala e Máscara Causal para ver imediatamente como os arcos e a matriz N × N respondem.',
          ],
          anatomyType: 'transformer-lab',
          anatomyCaption:
            'Painel ao vivo: passe o mouse sobre qualquer token para acender os arcos ponderados da linha correspondente na matriz N × N e manipule os três controles críticos do Softmax.',
          equation: 'weights = Softmax( (Q · Kᵀ) / (√d_k · T) + máscara_causal )',
          theory: [
            'Os três controles que governam o comportamento da atenção no simulador:\n• Escala 1/√d_k: controla se dividimos os scores pela raiz quadrada da dimensão das Keys. Ao desligar, as diferenças crescem e a atenção tende a concentrar tudo em um único token.\n• Máscara Causal: aplica −∞ acima da diagonal (j > i), garantindo que nenhum token enxergue o futuro durante geração autoregressiva.\n• Temperatura (T): divide os scores antes do Softmax. Valores baixos (T = 0.3) deixam a distribuição "pontuda" (foco quase exclusivo no maior score); valores altos (T = 2.5) espalham a atenção quase igualmente entre todos os tokens permitidos.',
            'Resumo do Vol. I e próximos passos: do Perceptron (1.1) até o Bloco Transformer (4.4), você construiu toda a base matemática e visual das redes neurais modernas sem saltos lógicos. Para continuar além do Vol. I em infraestrutura avançada de LLMs, os próximos tópicos naturais são FlashAttention (atenção rápida em SRAM da GPU), KV-Cache (geração sem recomputar o passado), Mixture of Experts (MoE), Speculative Decoding e Scaling Laws.',
          ],
          guidedExample: {
            title: 'Roteiro de experimentos rápidos no laboratório abaixo',
            intro:
              'Antes de completar a missão, vale testar estes três experimentos curtos para sentir na prática o papel de cada parâmetro:',
            dictionary: [
              '1. Em "O gato preto dorme bem", alterne Cabeça 1 vs. Cabeça 2 e passe o mouse sobre "dorme".',
              '2. Deslize a Temperatura de 0.30 (foco extremo) até 2.50 (atenção quase uniforme) e observe os pesos da linha.',
              '3. Troque para "Banco da praça" e "Banco financeiro" e compare para onde o token "banco" aponta seus arcos.',
            ],
            calculations: [],
          },
          simulatorBridge:
            'Use o laboratório abaixo para explorar os três presets:\n\n• Hover ou clique em qualquer palavra: acende os arcos de atenção e destaca a linha correspondente na matriz N × N.\n• Botões Cabeça 1 / Cabeça 2: mostram como cabeças diferentes olham padrões gramaticais vs. locais na mesma frase.\n• Missão: em "O gato preto dorme bem", ligue a Máscara Causal e inspecione o token "gato" para comprovar que "preto", "dorme" e "bem" ficam exatamente em 0.00.',
        },
        mission: {
          id: 'mission-attn-causal',
          objective:
            'Em "O gato preto dorme bem", ative a Máscara Causal e passe o mouse sobre "gato" para ver as palavras futuras zeradas (0.00).',
        },
        codeHighlight: [2, 3, 4, 5],
      },
    ],
  },
];
