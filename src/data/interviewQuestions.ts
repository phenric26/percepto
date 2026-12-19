export type InterviewLevel = 'junior' | 'pleno' | 'senior';

export interface InterviewQuestion {
  id: string;
  level: InterviewLevel;
  moduleNumber: number;
  lessonId: string;
  lessonLabel: string;
  question: string;
  keyPoints: string[];
  pitfall: string;
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'int-1',
    level: 'junior',
    moduleNumber: 1,
    lessonId: 'ativacao-nao-linearidade',
    lessonLabel: 'Lição 1.2 · Funções de Ativação',
    question: 'Por que precisamos de funções de ativação não-lineares em uma rede neural profunda?',
    keyPoints: [
      'A composição de transformações lineares (W2(W1·x + b1) + b2) sempre colapsa em uma única transformação linear equivalente.',
      'Sem não-linearidade (como ReLU ou GELU), empilhar 100 camadas não tem mais poder expressivo que 1 única camada linear.',
      'A não-linearidade permite dobrar o espaço de entrada e separar padrões não-lineares (como XOR, imagens e linguagem).',
    ],
    pitfall: 'Responder apenas "para deixar os valores entre 0 e 1" — ReLU não limita a saída em 1.',
  },
  {
    id: 'int-2',
    level: 'junior',
    moduleNumber: 1,
    lessonId: 'perda-gradiente',
    lessonLabel: 'Lição 1.4 · Loss e Gradiente',
    question: 'Qual é a diferença entre Loss e Acurácia? Por que não otimizamos a Acurácia diretamente?',
    keyPoints: [
      'Acurácia é uma função degrau (acertou ou errou), com derivada zero em quase todo lugar — o Gradiente Descendente não consegue usá-la.',
      'Loss (como Cross-Entropy) é suave e diferenciável, e penaliza mais fortemente previsões erradas feitas com alta confiança.',
      'Loss guia o treino; Acurácia (ou F1/Recall) mede o desempenho de negócio na avaliação.',
    ],
    pitfall: 'Achar que "Loss = 0" é sempre o objetivo — em dados ruidosos, Loss próxima de zero no treino costuma indicar overfitting.',
  },
  {
    id: 'int-3',
    level: 'junior',
    moduleNumber: 1,
    lessonId: 'overfitting-regularizacao',
    lessonLabel: 'Lição 1.11 · Overfitting e Regularização',
    question: 'Como você identifica overfitting durante o treinamento e quais ações práticas toma?',
    keyPoints: [
      'A Loss de treino continua caindo enquanto a Loss de validação para de cair e começa a subir (gap crescente).',
      'Ações: conseguir mais dados ou data augmentation, simplificar a arquitetura, aplicar regularização (L2 / Weight Decay, Dropout) e Early Stopping.',
    ],
    pitfall: 'Sugerir aumentar o número de épocas ou o tamanho do modelo quando o problema é variância alta.',
  },
  {
    id: 'int-4',
    level: 'junior',
    moduleNumber: 2,
    lessonId: 'convolucao-2d',
    lessonLabel: 'Lição 2.2 · Convolução 2D',
    question: 'Por que CNNs são muito mais eficientes que MLPs tradicionais para processar imagens?',
    keyPoints: [
      'Um MLP achata a imagem inteira e conecta cada pixel a todos os neurônios, explodindo o número de parâmetros e destruindo a vizinhança espacial.',
      'CNNs usam conectividade local (kernels pequenos como 3×3) e compartilhamento de pesos em toda a imagem.',
      'Isso cria equivariância à translação: um filtro que detecta bordas funciona em qualquer canto da imagem.',
    ],
    pitfall: 'Dizer que CNNs "não têm pesos" ou esquecer de mencionar o compartilhamento de pesos do kernel.',
  },
  {
    id: 'int-5',
    level: 'junior',
    moduleNumber: 3,
    lessonId: 'embeddings-semantica',
    lessonLabel: 'Lição 3.2 · Embeddings',
    question: 'Por que usamos Embeddings em vez de One-Hot Encoding para representar tokens?',
    keyPoints: [
      'One-Hot gera vetores gigantes e esparsos (tamanho do vocabulário, ex.: 50.000), onde todos os pares de palavras são ortogonais (similaridade zero).',
      'Embeddings são vetores densos de baixa dimensão (ex.: 768 ou 4096) aprendidos no treino.',
      'Palavras com contextos parecidos ficam geometricamente próximas no espaço vetorial.',
    ],
    pitfall: 'Achar que embeddings são fixos e pré-definidos manualmente — eles são uma tabela de pesos treinável (`nn.Embedding`).',
  },
  {
    id: 'int-6',
    level: 'pleno',
    moduleNumber: 1,
    lessonId: 'backpropagation',
    lessonLabel: 'Lição 1.5 · Backpropagation',
    question: 'O que causa Vanishing Gradients em redes profundas e como arquiteturas modernas resolvem isso?',
    keyPoints: [
      'Na regra da cadeia, multiplicar muitos gradientes locais menores que 1 (como derivadas da Sigmoid, cujo máximo é 0.25) faz o sinal encolher exponencialmente até zerar nas primeiras camadas.',
      'Soluções modernas: ativações como ReLU/GELU, inicialização adequada (He/Xavier), normalização (BatchNorm/LayerNorm) e conexões residuais (Skip Connections).',
    ],
    pitfall: 'Confundir vanishing gradient com learning rate baixo demais.',
  },
  {
    id: 'int-7',
    level: 'pleno',
    moduleNumber: 1,
    lessonId: 'otimizadores',
    lessonLabel: 'Lição 1.9 · Otimizadores',
    question: 'Qual a diferença prática entre SGD com Momentum e Adam / AdamW?',
    keyPoints: [
      'SGD + Momentum acumula uma média exponencial dos gradientes passados para suavizar oscilações em vales estreitos.',
      'Adam adiciona taxa de aprendizado adaptativa por parâmetro usando também a média dos gradientes ao quadrado (segundo momento).',
      'AdamW desacopla o Weight Decay (L2) da atualização adaptativa, evitando regularização distorcida — padrão em Transformers e LLMs.',
    ],
    pitfall: 'Dizer que Adam sempre generaliza melhor que SGD — em visão computacional (CNNs), SGD + Momentum bem ajustado frequentemente iguala ou supera Adam.',
  },
  {
    id: 'int-8',
    level: 'pleno',
    moduleNumber: 2,
    lessonId: 'resnet-skip-connections',
    lessonLabel: 'Lição 2.6 · ResNet e Skip Connections',
    question: 'Por que adicionar uma conexão residual (y = F(x) + x) permite treinar redes com dezenas ou centenas de camadas?',
    keyPoints: [
      'No forward, a camada só precisa aprender o resíduo F(x) = H(x) - x; se a identidade for ótima, basta empurrar F(x) para zero.',
      'No backward, a derivada de (F(x) + x) em relação a x tem um termo "+ 1", criando uma via expressa para o gradiente fluir sem desaparecer.',
    ],
    pitfall: 'Achar que skip connections apenas "reduzem overfitting" — o problema primário que elas resolvem é a degradação de otimização em redes profundas.',
  },
  {
    id: 'int-9',
    level: 'pleno',
    moduleNumber: 4,
    lessonId: 'qkv-scaled-dot-product',
    lessonLabel: 'Lição 4.2 · Q, K, V e Escala',
    question: 'Por que dividimos o produto escalar Q·Kᵀ por √d_k antes do Softmax no Scaled Dot-Product Attention?',
    keyPoints: [
      'Quando d_k cresce, a variância do produto escalar Q·Kᵀ cresce proporcionalmente a d_k.',
      'Logits com magnitude muito alta empurram o Softmax para regiões de saturação (quase 0 ou 1), onde o gradiente é próximo de zero.',
      'Dividir por √d_k mantém a variância em ~1, preservando gradientes saudáveis durante o treinamento.',
    ],
    pitfall: 'Responder apenas "para normalizar entre 0 e 1" — quem normaliza a soma para 1 é o Softmax, não a divisão por √d_k.',
  },
  {
    id: 'int-10',
    level: 'pleno',
    moduleNumber: 4,
    lessonId: 'multi-head-mascara-causal',
    lessonLabel: 'Lição 4.3 · Multi-Head e Máscara Causal',
    question: 'Para que serve a Máscara Causal em modelos decoder-only (como GPT/Llama) e como ela é aplicada?',
    keyPoints: [
      'Impede que o token na posição t veja tokens futuros (t+1, t+2...) durante o treinamento paralelo.',
      'É aplicada somando -∞ (ou um número negativo gigante) acima da diagonal principal da matriz de scores ANTES do Softmax.',
      'Assim, exp(-∞) = 0 garante peso de atenção estritamente zero para o futuro.',
    ],
    pitfall: 'Aplicar a máscara multiplicando por zero DEPOIS do Softmax — isso quebra a soma dos pesos (deixa de somar 1).',
  },
  {
    id: 'int-11',
    level: 'senior',
    moduleNumber: 5,
    lessonId: 'kv-cache',
    lessonLabel: 'Lição 5.2 · KV Cache',
    question: 'Como o KV Cache acelera a geração autoregressiva de um LLM e qual é o principal gargalo de memória que ele cria?',
    keyPoints: [
      'Na geração token a token, os vetores K e V dos tokens anteriores não mudam; guardá-los em VRAM evita recomputar O(T²) projeções.',
      'O gargalo passa a ser memória VRAM (e largura de banda de memória), crescendo linearmente com batch_size × camadas × n_kv_heads × head_dim × seq_len.',
      'Por isso LLMs modernos usam GQA (Grouped-Query Attention) e PagedAttention para reduzir e gerenciar a VRAM do KV Cache.',
    ],
    pitfall: 'Esquecer que o KV Cache só economiza na fase de decode (geração) — o prefill do prompt ainda processa todos os tokens de entrada.',
  },
  {
    id: 'int-12',
    level: 'senior',
    moduleNumber: 5,
    lessonId: 'lora-fine-tuning',
    lessonLabel: 'Lição 5.4 · LoRA',
    question: 'Como o LoRA reduz drasticamente a VRAM de fine-tuning sem degradar a qualidade na maioria das tarefas?',
    keyPoints: [
      'Congela os pesos originais W (d×d) e treina apenas duas matrizes de baixo posto A (r×d) e B (d×r), somando (α/r)·B·A.',
      'Como o número de parâmetros treináveis cai de d² para 2·r·d (frequentemente <1%), os gradientes e estados do otimizador AdamW (que consomem ~12 bytes/param) encolhem drasticamente.',
      'Na inferência, B·A pode ser fundido em W (W_final = W + (α/r)·B·A), resultando em latência extra zero.',
    ],
    pitfall: 'Achar que LoRA reduz o tamanho do modelo base na VRAM — o modelo base ainda precisa ser carregado (por isso QLoRA combina quantização 4-bit + LoRA).',
  },
  {
    id: 'int-13',
    level: 'senior',
    moduleNumber: 5,
    lessonId: 'quantizacao',
    lessonLabel: 'Lição 5.5 · Quantização',
    question: 'Qual é o trade-off real entre FP16, INT8 e INT4 na inferência de LLMs em produção?',
    keyPoints: [
      'Reduzir de FP16 (2 bytes/param) para INT4 (0.5 bytes/param) corta o uso de VRAM em ~4× e acelera o decode (que é limitado por largura de banda de memória).',
      'O custo é erro de quantização (arredondamento), especialmente em pesos outliers — mitigado por quantização por bloco/grupo (AWQ, GPTQ, NF4).',
      'INT8 costuma ter perda quase imperceptível; INT4 exige avaliação rigorosa (evals) na tarefa-alvo.',
    ],
    pitfall: 'Assumir que INT4 sempre reduz a latência de prefill em 4× — o ganho maior é em VRAM e memória durante o decode.',
  },
  {
    id: 'int-14',
    level: 'senior',
    moduleNumber: 5,
    lessonId: 'rag-na-pratica',
    lessonLabel: 'Lição 5.7 · RAG na Prática',
    question: 'Quando a busca vetorial pura (similaridade de cosseno) falha em um sistema RAG em produção, e como você corrige?',
    keyPoints: [
      'Embeddings densos falham em termos exatos (códigos de erro, SKUs, nomes próprios), negações ("NÃO cobre reembolso") e termos técnicos muito parecidos.',
      'Chunking mal calibrado (curto demais ou sem overlap) corta regras e exceções no meio.',
      'Mitigações reais: busca híbrida (BM25 + vetores densos), filtros de metadados, overlap/chunking semântico e um Reranker (cross-encoder) sobre os Top-k candidatos.',
    ],
    pitfall: 'Tentar resolver falha de retrieval apenas "trocando para um LLM maior" — se o trecho certo não entra no prompt, o modelo maior continua alucinando.',
  },
  {
    id: 'int-15',
    level: 'senior',
    moduleNumber: 5,
    lessonId: 'amostragem-llm',
    lessonLabel: 'Lição 5.1 · Amostragem (T, Top-k, Top-p)',
    question: 'Por que Top-p (Nucleus Sampling) costuma ser preferido a um Top-k fixo na geração de texto?',
    keyPoints: [
      'Top-k sempre mantém exatamente k candidatos, mesmo quando o modelo tem 99% de certeza (deixando entrar k-1 tokens ruins) ou quando há 20 continuações igualmente boas (cortando opções válidas).',
      'Top-p seleciona o menor conjunto de tokens cuja probabilidade acumulada atinge p (ex.: 0.9), adaptando dinamicamente o tamanho do pool à incerteza de cada passo.',
    ],
    pitfall: 'Achar que Temperatura = 0 garante determinismo absoluto em GPU — pequenas variações numéricas de ponto flutuante em batching ainda podem ocorrer.',
  },
];
