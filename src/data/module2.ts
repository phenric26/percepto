import { Lesson } from '../types/curriculum';

export const MODULE_2_LESSONS: Lesson[] = [
  {
    id: 'image-tensors',
    moduleId: 'module-2',
    number: '2.1',
    title: 'Imagens como Tensores: Pixels, RGB e Normalização',
    subtitle: 'Como fotos viram matrizes [N, C, H, W] prontas para redes neurais sem bugs silenciosos.',
    duration: '5 min',
    visualizer: 'image-tensors',
    pytorchCode: [
      'from torchvision import transforms',
      '',
      'preprocess = transforms.Compose([',
      '    transforms.Resize((224, 224)),',
      '    transforms.ToTensor(),            # uint8 HWC [0,255] -> float32 CHW [0,1]',
      '    transforms.Normalize(',
      '        mean=[0.485, 0.456, 0.406],   # média ImageNet (R, G, B)',
      '        std=[0.229, 0.224, 0.225],    # desvio padrão ImageNet',
      '    ),',
      '])',
      '# x.shape -> torch.Size([3, 224, 224])  |  batch -> [N, 3, 224, 224]',
    ],
    steps: [
      {
        id: 'img-1',
        title: 'Antes de enxergar formas, a rede enxerga números',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'No Módulo 1 nossas entradas eram sempre listas curtas de números (como x₁ e x₂, shape [2]). Quando passamos para visão computacional, a entrada é uma fotografia inteira — mas redes neurais continuam aceitando apenas números organizados em tensores (matrizes multidimensionais).',
            'Um pixel não é um "quadradinho colorido mágico": é uma amostra numérica da intensidade de luz capturada pelo sensor da câmera. O maior problema prático dessa etapa acontece em silêncio: bibliotecas diferentes guardam imagens em escalas e ordens de eixo distintas (HWC vs. CHW, uint8 0–255 vs. float32 0–1, RGB vs. BGR). Entregar o formato errado não gera erro em Python — apenas derruba a acurácia em vários pontos.',
          ],
          anatomyType: 'image-tensors',
          anatomyCaption:
            'Clique em "Decompor cubo (CHW)" acima para assistir ao bloco 3D HWC [4, 4, 3] se abrir em 3 matrizes RGB independentes — exatamente a reorganização que ToTensor() faz antes de entregar a foto à rede.',
          equation: 'Shape: [H, W, 3] (uint8)   →   [3, H, W] (float32)   →   [N, 3, H, W]   |   x_norm = (x/255 − μ) / σ',
          theory: [
            'Relembrando o papel da escala saudável das entradas (Lições 1.10 e 1.12): redes neurais treinam melhor quando os números de entrada ficam centralizados perto de 0 e com desvio padrão perto de 1. Na equação acima, H é altura, W é largura, C = 3 são os canais de cor (Red, Green, Blue), N é o tamanho do lote (batch), μ é a média e σ é o desvio padrão de cada canal.',
            'Passo 1 — Por que 3 canais (RGB): cada pixel guarda 3 inteiros de 0 (sem luz) até 255 (luz máxima), formando uma imagem colorida com H × W × 3 valores. Uma foto pequena 224 × 224 × 3 já contém 150.528 números!',
            'Passo 2 — Escala uint8 → float32 [0, 1]: passar 255 direto para pesos iniciados perto de 0 gera multiplicações gigantes e instabilidade no treino. Dividir por 255 traz tudo para o intervalo [0, 1].',
            'Passo 3 — Padronização com média μ e desvio σ (ex.: ImageNet)\nSubtrair a média e dividir pelo desvio equilibra valores negativos e positivos em torno de zero:\nMATH: Pixel R = 255  →  255 / 255 = 1.00  →  (1.00 − 0.485) / 0.229 = +2.25\nMATH: Pixel R =  20  →   20 / 255 = 0.08  →  (0.08 − 0.485) / 0.229 = −1.77',
            'Passo 4 — Convenção HWC vs. CHW: arquivos PNG/JPEG e bibliotecas como PIL/OpenCV entregam [Altura, Largura, Canais] (HWC). Já as camadas convolucionais do PyTorch exigem [Canais, Altura, Largura] (CHW), além da dimensão de lote N na frente ([N, C, H, W]).',
            'Limite e próximo passo: agora sabemos transformar qualquer foto em um tensor limpo [N, 3, H, W]. Porém, se ligarmos 150.528 pixels direto em uma MLP comum do Módulo 1, o número de pesos explode instantaneamente — na Lição 2.2 veremos como a Convolução 2D resolve isso.',
          ],
          guidedExample: {
            title: 'Inspecionando uma miniatura 4×4 RGB até o tensor do PyTorch',
            intro:
              'Abaixo temos uma pequena imagem 4×4 com transição do vermelho (esquerda) para o azul (direita). Percorra as 4 etapas e alterne entre uint8, ÷ 255, Padronizado e os layouts HWC/CHW para enxergar cada número se transformar:',
            interactiveDemo: 'image-tensor-walkthrough',
            dictionary: [
              'R, G, B = Canais de intensidade de luz Vermelha, Verde e Azul (0 a 255)',
              'HWC = [Altura, Largura, Canais] (PIL, OpenCV, Matplotlib)',
              'CHW = [Canais, Altura, Largura] (padrão PyTorch nn.Conv2d)',
              'N = Quantidade de imagens processadas juntas no mesmo batch',
            ],
            calculations: [],
          },
        },
        codeHighlight: [5, 6, 7, 8, 11],
      },
    ],
  },
  {
    id: 'conv2d',
    moduleId: 'module-2',
    number: '2.2',
    title: 'A Convolução 2D: Localidade e Pesos Compartilhados',
    subtitle: 'Como um pequeno filtro 3×3 desliza pela imagem detectando bordas com poucos parâmetros.',
    duration: '6 min',
    visualizer: 'conv2d',
    pytorchCode: [
      'import torch.nn as nn',
      '',
      '# MLP na imagem 224x224x3 (150.528 entradas) -> 1.000 neurônios:',
      '# 150.528 * 1.000 = 150,5 MILHÕES de pesos só na 1ª camada!',
      '',
      '# Conv2d com 32 filtros 3x3 (3 canais RGB -> 32 mapas):',
      'conv = nn.Conv2d(in_channels=3, out_channels=32, kernel_size=3)',
      '# Parâmetros: 32 * (3 * 3 * 3 + 1 bias) = apenas 896 pesos!',
    ],
    steps: [
      {
        id: 'c2d-1',
        title: 'Por que uma MLP comum falha em imagens (e como o filtro resolve)',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Uma MLP comum (Lição 1.3) não entende grades 2D nem cubos 3D como os da Lição 2.1: cada neurônio dela só aceita uma lista reta de números [x₁, x₂, …, xₙ]. Por isso, para colocar uma foto 224×224×3 em uma MLP, seríamos obrigados a "esticar" (desdobrar) a imagem — tirando todas as linhas, colunas e os 3 canais RGB do formato espacial e enfileirando tudo em uma única tripa gigante de 224 × 224 × 3 = 150.528 valores de entrada.',
            'É daí que vem a explosão de pesos: em uma camada densa (fully connected), cada neurônio se liga a TODAS as entradas com um peso próprio (w). Logo, 1 único neurônio já precisa de 150.528 pesos; uma camada com apenas 1.000 neurônios exige 1.000 × 150.528 = 150.528.000 pesos (mais de 150 milhões!) só na primeira camada. Além do custo absurdo, enfileirar tudo quebra a geometria da imagem: um gato no canto esquerdo e o mesmo gato no canto direito usariam pesos totalmente separados, obrigando a rede a reaprender o mesmo objeto em cada posição.',
            'A Convolução 2D resolve isso com duas ideias simples: localidade (cada neurônio olha apenas para uma pequena vizinhança, como 3×3) e compartilhamento de pesos (o mesmo mini-filtro, chamado kernel, desliza por toda a imagem). A economia é gigantesca (896 pesos contra 150,5 milhões na 1ª camada) e um padrão aprendido em um canto funciona automaticamente em todos os outros.',
          ],
          anatomyType: 'conv2d',
          anatomyCaption:
            'Um kernel 3×3 (com apenas 9 pesos reutilizados) desliza sobre a imagem 5×5 multiplicando pixel × peso e somando tudo (+ bias) para preencher cada célula do mapa de saída 3×3.',
          equation: 'Y[i, j] = Σ_u Σ_v X[i+u, j+v] · K[u, v] + b   |   Equivariância: f(t(x)) = t(f(x))',
          theory: [
            'Relembrando o Perceptron da Lição 1.1: um neurônio multiplica entradas por pesos e soma o bias (z = Σ wᵢ·xᵢ + b). A Convolução 2D é exatamente esse mesmo Perceptron em miniatura — só que, em vez de ficar fixo, ele desliza por todas as janelas da imagem reutilizando os mesmos pesos K[u, v].',
            'Na fórmula acima, X é a imagem de entrada, K é o kernel (matriz pequena de pesos aprendidos no treino, ex.: 3×3), b é o bias e Y é o mapa de ativação de saída (feature map), que acende forte onde o padrão do kernel aparece.',
            'Comparando dois conceitos geométricos essenciais (UDL Book, Cap. 10):',
            '• Equivariância à translação — f(t(x)) = t(f(x)): é o que a convolução garante. Se um objeto deslocar 5 pixels para a direita na imagem de entrada, a ativação dele desloca exatamente 5 pixels para a direita no mapa de saída.',
            '• Invariância à translação — f(t(x)) = f(x): é o objetivo da classificação final ("tem um gato na foto, não importa onde"). Construímos invariância progressivamente juntando convoluções com pooling (Lição 2.5).',
            'Comparando o custo de parâmetros em uma foto RGB 224 × 224 × 3:\nNa MLP cada um dos 1.000 neurônios se conecta aos 150.528 valores da foto enfileirada; já na Conv2d cada um dos 32 filtros olha apenas uma janela 3×3 atravessando os 3 canais RGB (27 valores + 1 bias = 28 pesos), reutilizada em toda a imagem:\nMATH: 1 neurônio denso (MLP)   =  150.528 pesos (1 por valor da fila)\nMATH: 1.000 neurônios (MLP)    =  1.000 × 150.528        =  150.528.000 pesos\nMATH: 1 filtro Conv2d 3×3 RGB  =  (3 × 3 × 3) + 1 bias   =           28 pesos\nMATH: 32 filtros Conv2d 3×3    =  32 × 28                =          896 pesos',
            'Limite e próximo passo: no exemplo passo a passo logo abaixo, a imagem 5×5 encolhe para 3×3 porque não demos nenhum tratamento às bordas. Na Lição 2.3 veremos como controlar exatamente o tamanho de saída usando Padding, Stride e Dilation.',
          ],
          guidedExample: {
            title: 'Deslizando um kernel 3×3 sobre uma imagem 5×5',
            intro:
              'Imagine uma imagem preta (0) à esquerda e branca (1) à direita. Percorra as 4 etapas acompanhando o produto elemento a elemento do kernel 3×3 em cada posição e alterne para o filtro de Borda Horizontal para ver por que ele zera nessa imagem:',
            interactiveDemo: 'conv2d-walkthrough',
            dictionary: [
              'Pixel 0 = Preto (escuro)  |  Pixel 1 = Branco (claro)',
              'Kernel (+1, 0, −1) = Subtrai o lado direito do esquerdo para detectar transições verticais',
              'Feature map (Saída) = Mapa que acende onde o padrão procurado foi encontrado',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Por que um filtro 3×3 deslizante (Conv2D) usa muito menos parâmetros do que conectar cada pixel a uma MLP?',
          options: [
            'Porque ignora metade das cores da imagem',
            'Porque compartilha exatamente os mesmos 9 pesos em todas as posições da imagem',
            'Porque só olha para a borda externa',
          ],
          correctIndex: 1,
          explanation:
            'O compartilhamento de pesos explora a localidade visual: um detector de borda vertical útil no canto esquerdo também é útil no canto direito.',
        },
        codeHighlight: [4, 7, 8],
      },
    ],
  },
  {
    id: 'conv-arithmetic',
    moduleId: 'module-2',
    number: '2.3',
    title: 'Aritmética da Convolução: Padding, Stride e Dilation',
    subtitle: 'A fórmula universal para prever e controlar o tamanho exato de saída em qualquer CNN.',
    duration: '5 min',
    visualizer: 'conv-arithmetic',
    pytorchCode: [
      'import torch.nn as nn',
      '',
      '# Valid (encolhe 32 -> 30):',
      'nn.Conv2d(3, 16, kernel_size=3, padding=0, stride=1)',
      '# Same (mantém 32 -> 32):',
      'nn.Conv2d(3, 16, kernel_size=3, padding=1, stride=1)',
      '# Downsample (reduz pela metade 32 -> 16):',
      'nn.Conv2d(3, 16, kernel_size=3, padding=1, stride=2)',
      '# Dilated (alcance efetivo 5x5 usando só 9 pesos):',
      'nn.Conv2d(3, 16, kernel_size=3, padding=2, stride=1, dilation=2)',
    ],
    steps: [
      {
        id: 'ca-1',
        title: 'Como controlar o encolhimento e o alcance do filtro',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Na Lição 2.2 vimos uma imagem 5×5 encolher para 3×3 após passar por um único filtro 3×3 (pois o filtro só cabe 3 vezes na largura e 3 na altura). Esse encolhimento traz dois efeitos ruins quando empilhamos muitas camadas: primeiro, uma foto pequena como 32×32 desapareceria após apenas 16 convoluções 3×3 sem proteção; segundo, um pixel no centro é visitado por até 9 janelas diferentes, enquanto um pixel no canto é visitado apenas 1 vez — fazendo a rede perder informação nas bordas.',
            'Para resolver isso e controlar o formato exato [N, C, H, W] de cada camada, a aritmética da convolução oferece três botões independentes: Padding (P), que adiciona zeros nas bordas para preservar tamanho; Stride (S), que aumenta o passo para reduzir resolução de propósito e economizar memória; e Dilation (D), que afasta os pesos do filtro para enxergar mais contexto sem criar nenhum parâmetro novo. O trade-off real é claro: mais padding gasta cálculo extra em zeros artificiais, enquanto muito stride descarta detalhes finos de localização.',
          ],
          anatomyType: 'conv-arithmetic',
          anatomyCaption:
            'Como cada controle aparece visualmente: no Padding (esquerda) nasce uma moldura tracejada de zeros; no Stride (centro) a janela verde e a azul se afastam porque o salto dobrou; na Dilation (direita) os 9 pesos vermelhos se espalham ocupando uma área 5×5.',
          equation: "k' = K + (K − 1)(D − 1)   |   H_out = ⌊(H + 2P − k') / S⌋ + 1",
          theory: [
            'Baseada no guia clássico conv_arithmetic (Dumoulin & Visin), a fórmula acima prevê tanto a altura quanto a largura da saída usando 5 números inteiros: H (tamanho da entrada), K (tamanho do filtro, ex.: 3), P (zeros adicionados em cada lado), S (stride/pulo) e D (dilation, padrão D = 1). O símbolo ⌊…⌋ significa arredondar para baixo.',
            'Antes de mexer nos controles, entenda de onde vem cada pedaço da fórmula:\nMATH: H + 2P        →  tamanho total após colocar P zeros à esquerda e P à direita\nMATH: (H + 2P) − k\' →  quantos passos sobram para o filtro deslizar depois da 1ª posição\nMATH: ÷ S  e  ⌊…⌋   →  quantos pulos inteiros de tamanho S cabem nesse espaço\nMATH: + 1           →  soma a 1ª posição inicial (onde o filtro encaixa antes de andar)',
            'Passo 1 — Padding (P): causa, efeito e aplicação\n• Causa: sem zeros na borda (P = 0), cada camada "come" K − 1 pixels e subutiliza as extremidades da foto.\n• Efeito visual e numérico: ao colocar P = 1, nasce uma moldura tracejada de 0 ao redor da laje 3D (somando +2P na fórmula). Para manter H_out = H com S = 1 e D = 1 ("same padding"), usamos P = (K − 1) / 2.\n• Como é aplicado: em quase toda camada intermediária da VGG e da ResNet usamos K = 3 com P = 1 para poder empilhar dezenas de camadas sem a imagem sumir.\nVISUAL3D:padding',
            'Passo 2 — Stride (S): causa, efeito e aplicação\n• Causa: processar uma foto inteira em alta resolução (ex.: 224×224) nas camadas mais profundas explode o uso de memória e o tempo de GPU.\n• Efeito visual e numérico: com S = 2, em vez de deslizar 1 pixel, o filtro salta 2 pixels de cada vez. Dividir por S = 2 corta altura e largura pela metade — e reduz a área total (H × W) em aproximadamente 4×.\n• Como é aplicado: muito usado no início de redes como AlexNet/ResNet e na troca de estágios (ex.: 32×32 → 16×16 → 8×8) para reduzir resolução de forma aprendível.\nVISUAL3D:stride',
            'Passo 3 — Dilation (D): causa, efeito e aplicação\n• Causa: um filtro 3×3 comum enxerga apenas uma vizinhança muito curta (3×3), mas aumentar K para 7×7 ou 9×9 multiplica demais o número de pesos.\n• Efeito visual e numérico: a Dilation insere D − 1 buracos vazios entre os pesos do mesmo filtro. Na visão 3D, os 9 cubos se afastam e se tornam vermelhos: o filtro continua tendo só 9 pesos, mas passa a cobrir uma área efetiva k\' = 3 + 2×(2 − 1) = 5×5.\n• Como é aplicado: essencial em tarefas que exigem contexto amplo sem perder nitidez (como segmentação de ruas em carros autônomos e análise de áudio longo).\nVISUAL3D:dilation',
            'Conferindo 4 casos clássicos na mão (entrada H = 32, filtro K = 3):\nMATH: Valid    (P=0, S=1, D=1)  →  k\'=3  →  ⌊(32 + 0 − 3) / 1⌋ + 1 = 30\nMATH: Same     (P=1, S=1, D=1)  →  k\'=3  →  ⌊(32 + 2 − 3) / 1⌋ + 1 = 32\nMATH: Stride 2 (P=1, S=2, D=1)  →  k\'=3  →  ⌊(32 + 2 − 3) / 2⌋ + 1 = 16\nMATH: Dilated  (P=2, S=1, D=2)  →  k\'=5  →  ⌊(32 + 4 − 5) / 1⌋ + 1 = 32',
            'Limite e próximo passo: até aqui acompanhamos apenas 1 canal e 1 filtro por vez. Na Lição 2.4 veremos como CNNs reais processam dezenas ou centenas de canais em paralelo e como o campo receptivo cresce camada após camada.',
          ],
          guidedExample: {
            title: 'Calculadora visual de Padding, Stride e Dilation (entrada 7×7)',
            intro:
              'Experimente tanto as 4 etapas guiadas quanto os botões diretos de K, P, S e D abaixo para ver em tempo real os zeros da borda, o espaçamento da dilation e a matriz exata de saída:',
            interactiveDemo: 'conv-arithmetic-walkthrough',
            dictionary: [
              'K = Largura/altura do kernel (3 ou 5)',
              'P = Camadas de zeros adicionadas em cada borda (0, 1 ou 2)',
              'S = Tamanho do pulo entre duas janelas consecutivas (1 ou 2)',
              'D = Espaçamento entre os pesos do kernel (D = 1 é normal; D = 2 pula 1 pixel)',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Aplicando um kernel 3×3 com padding = 1 e stride = 1 sobre uma entrada 7×7, qual é o tamanho da saída?',
          options: ['5×5 (encolhe 2 pixels)', '7×7 (mantém o mesmo tamanho)', '9×9 (aumenta 2 pixels)'],
          correctIndex: 1,
          explanation:
            'Pela fórmula floor((7 + 2·1 − 3) / 1) + 1 = 7. O padding "same" compensa exatamente a borda perdida pelo kernel 3×3.',
        },
        codeHighlight: [4, 6, 8, 10],
      },
    ],
  },
  {
    id: 'receptive-field',
    moduleId: 'module-2',
    number: '2.4',
    title: 'Múltiplos Canais e Campo Receptivo',
    subtitle: 'Por que CNNs empilham vários filtros 3×3 em vez de usar um único filtro grande 7×7.',
    duration: '5 min',
    visualizer: 'receptive-field',
    pytorchCode: [
      'import torch.nn as nn',
      '',
      '# 3 camadas 3x3 empilhadas (mesmo campo receptivo 7x7!):',
      'stack_3x3 = nn.Sequential(',
      '    nn.Conv2d(64, 64, 3, padding=1), nn.ReLU(),',
      '    nn.Conv2d(64, 64, 3, padding=1), nn.ReLU(),',
      '    nn.Conv2d(64, 64, 3, padding=1), nn.ReLU(),',
      ')  # 110.592 pesos  (-45% vs. 1 camada 7x7 de 200.704 pesos!)',
      '',
      '# Conv 1x1: mistura canais sem mexer em H x W:',
      'bottleneck = nn.Conv2d(256, 64, kernel_size=1)',
    ],
    steps: [
      {
        id: 'rf-1',
        title: 'De bordas locais a objetos inteiros com menos parâmetros',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Um único filtro 3×3 detecta apenas um padrão simples (ex.: borda vertical). Para reconhecer olhos, rodas ou rostos inteiros, uma CNN precisa de dezenas de filtros diferentes trabalhando em paralelo — gerando dezenas de canais — e precisa que camadas mais fundas enxerguem regiões cada vez maiores da imagem original.',
            'Essa região da foto original que influencia um único neurônio em uma camada profunda chama-se Campo Receptivo (CS231n). A grande descoberta prática da VGG foi perceber que empilhar três filtros pequenos 3×3 alcança o mesmo campo receptivo 7×7 de um filtro grande, gastando 45% menos parâmetros e ganhando 3× mais não-linearidades ReLU.',
          ],
          anatomyType: 'receptive-field',
          anatomyCaption:
            'Empilhando três convoluções 3×3 consecutivas (cada uma com ReLU), o campo receptivo cresce de 3×3 para 5×5 e depois 7×7 — economizando quase metade dos pesos.',
          equation: 'Shape: [N, C_in, H, W]  →  [N, C_out, H\', W\']   |   Params = C_out · (K² · C_in + 1)',
          theory: [
            'Relembrando o rastreio de shapes (Lição 2.1): quando uma camada Conv2d recebe uma entrada com C_in canais (ex.: 3 canais RGB ou 64 canais ocultos) e produz C_out filtros, cada filtro precisa ter profundidade C_in para misturar todos os canais de entrada de uma vez. Assim, cada filtro gera 1 novo mapa 2D, e C_out filtros empilhados formam o novo volume [N, C_out, H\', W\'].',
            'Passo 1 — Como o campo receptivo cresce: a 1ª camada 3×3 enxerga 3×3 pixels. A 2ª camada 3×3 olha uma grade 3×3 de neurônios da 1ª, somando 2 pixels nas pontas (3 + 2 = 5×5). A 3ª chega a 7×7!',
            'Passo 2 — Comparando 3× Conv 3×3 contra 1× Conv 7×7 (C_in = C_out = 64, sem contar bias):\nMATH: 3 camadas 3×3  →  3 × (3×3 × 64 × 64) = 110.592 pesos  (3 ReLUs)\nMATH: 1 camada  7×7  →  1 × (7×7 × 64 × 64) = 200.704 pesos  (1 ReLU)\nMATH: Economia       →  45% menos parâmetros e muito mais expressividade!',
            'Passo 3 — O truque da Conv 1×1: um filtro de tamanho espacial 1×1 não mistura vizinhos, mas combina linearmente todos os canais em cada pixel. É amplamente usada para comprimir canais (ex.: 256 → 64) antes de convoluções mais caras.',
            'Limite e próximo passo: conforme empilhamos camadas e dobramos canais (64 → 128 → 256), manter a resolução espacial intacta fica caro demais para memória e GPU. Na Lição 2.5 veremos como resumir o mapa com Pooling e transformá-lo em probabilidades multiclasse com Flatten e Softmax.',
          ],
          guidedExample: {
            title: 'Empilhando filtros 3×3 vs. 1 filtro 7×7',
            intro:
              'Acompanhe a região verde/vermelha crescendo na imagem original 7×7 conforme você avança pelas 3 camadas 3×3, e compare a barra de parâmetros com um único filtro 7×7:',
            interactiveDemo: 'receptive-field-walkthrough',
            dictionary: [
              'C_in, C_out = Quantidade de canais de entrada e de saída (filtros)',
              'RF (Campo Receptivo) = Área da imagem original vista por 1 neurônio da camada atual',
              'Conv 1×1 = Mistura canais no mesmo pixel (compressão ou expansão de profundidade)',
            ],
            calculations: [],
          },
        },
        codeHighlight: [4, 5, 6, 7, 8, 11],
      },
    ],
  },
  {
    id: 'pooling-softmax',
    moduleId: 'module-2',
    number: '2.5',
    title: 'Pooling, Flatten e Softmax: do Mapa 2D à Decisão',
    subtitle: 'Como reduzir resolução com MaxPool, esticar o volume 3D em vetor 1D e gerar probabilidades de K classes.',
    duration: '6 min',
    visualizer: 'pooling-softmax',
    pytorchCode: [
      'import torch.nn as nn',
      'import torch.nn.functional as F',
      '',
      'pool = nn.MaxPool2d(kernel_size=2, stride=2)  # 4x4 -> 2x2 (sem pesos!)',
      'flat = nn.Flatten()                            # [N, C, H, W] -> [N, C*H*W]',
      'head = nn.Linear(16 * 5 * 5, 3)                # logits para 3 classes',
      '',
      '# Softmax converte logits em probabilidades que somam 100%:',
      'probs = F.softmax(logits, dim=-1)',
    ],
    steps: [
      {
        id: 'ps-1',
        title: 'Fechando a ponte entre mapas 2D e classificação multiclasse',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Depois de várias convoluções, temos um volume de mapas de ativação [C, H, W] — ótimo para saber "onde" existem bordas e texturas, mas ainda não pronto para responder "é gato (78%), cão (18%) ou carro (4%)?". Além disso, se um gato se mexer 1 pixel para o lado, a posição exata no mapa muda levemente.',
            'Três peças simples fecham esse ciclo (como mostrado visualmente no CNN Explainer): Max Pooling (encolhe cada bloco 2×2 mantendo o sinal mais forte, ajudando a construir invariância local sem adicionar pesos), Flatten (estica o volume em um vetor 1D para entrar em uma camada densa) e Softmax (generaliza a Sigmoid da Lição 1.2 para K classes, garantindo probabilidades que somam exatamente 100%).',
          ],
          anatomyType: 'pooling-softmax',
          anatomyCaption:
            'O mapa 4×4 é reduzido para 2×2 pelo MaxPool, esticado em um vetor 1D pelo Flatten, pontuado por uma camada Linear (logits) e normalizado pelo Softmax em probabilidades somando 100%.',
          equation: 'Shape: [N, C, H, W] → [N, C, H/2, W/2] → [N, D] → [N, K]   |   Softmax(zᵢ) = e^{zᵢ} / Σⱼ e^{zⱼ}',
          theory: [
            'Relembrando a Sigmoid da Lição 1.2 e a BCE da Lição 1.6: elas resolviam apenas 2 classes (0 ou 1). Em visão computacional quase sempre temos 3, 10 ou 1.000 classes — é aí que o Softmax entra em cena (normalmente junto com Cross-Entropy multiclasse).',
            'Passo 1 — MaxPool 2×2 (stride 2): desliza blocos 2×2 sem sobreposição e guarda só o maior valor de cada bloco. Não tem nenhum peso treinável, corta 75% do tamanho espacial (H×W cai para ¼) e traz tolerância a pequenos deslocamentos (invariância local).',
            'Passo 2 — Flatten: apenas desdobra as matrizes 2D lado a lado em uma única fila 1D. Se entrarem 16 mapas 5×5, saem 16 × 5 × 5 = 400 números prontos para a camada Linear.',
            'Passo 3 — Logits (notas brutas): a camada Linear final entrega K números reais quaisquer (ex.: [3.2, 1.4, −0.5]). Eles ainda não são probabilidades porque podem ser negativos e não somam 1.',
            'Passo 4 — Softmax (com estabilidade numérica)\nElevamos e ≈ 2.718 à potência de cada logit (amplificando diferenças!) e dividimos pela soma. No código sempre subtraímos o maior logit antes para evitar overflow:\nMATH: logits = [3.2, 1.4, −0.5]\nMATH: e^3.2 ≈ 24.53  |  e^1.4 ≈ 4.06  |  e^−0.5 ≈ 0.61   (soma ≈ 29.20)\nMATH: probs  = [24.53/29.20,  4.06/29.20,  0.61/29.20]  =  [84.0%, 13.9%, 2.1%]',
            'Limite e próximo passo: agora temos todas as peças de uma CNN completa! Na Lição 2.6 veremos como essas peças foram combinadas historicamente (LeNet-5 → AlexNet → VGG) e descobriremos o muro inesperado que surgiu ao passar de 20 camadas.',
          ],
          guidedExample: {
            title: 'Do mapa 4×4 até a decisão final (MaxPool → Flatten → Softmax)',
            intro:
              'Observe as 4 cores no mapa 4×4 abaixo viajando juntas pelo MaxPool e pelo Flatten até se transformarem nas barras de probabilidade do Softmax. Alterne também entre "Foto clara" e "Foto ambígua":',
            interactiveDemo: 'pooling-softmax-walkthrough',
            dictionary: [
              'MaxPool 2×2 = Seleciona o maior valor em cada bloco 2×2 (sem parâmetros)',
              'Flatten = Reorganiza [C, H, W] em um vetor 1D para entrar na camada Linear',
              'Logit = Nota bruta antes de virar probabilidade',
              'Softmax = Converte K logits em K probabilidades positivas cuja soma é 100%',
            ],
            calculations: [],
          },
        },
        codeHighlight: [4, 5, 6, 9],
      },
    ],
  },
  {
    id: 'cnn-arch',
    moduleId: 'module-2',
    number: '2.6',
    title: 'Arquiteturas Clássicas: LeNet-5 a VGG e a Degradação',
    subtitle: 'Como as CNNs escalaram de 60 mil para 138 milhões de parâmetros — até travar em 32 camadas.',
    duration: '5 min',
    visualizer: 'cnn-arch',
    pytorchCode: [
      '# Bloco padrão estilo VGG (encolhe espaço, dobra canais):',
      'vgg_block = nn.Sequential(',
      '    nn.Conv2d(64, 128, kernel_size=3, padding=1), nn.ReLU(),',
      '    nn.Conv2d(128, 128, kernel_size=3, padding=1), nn.ReLU(),',
      '    nn.MaxPool2d(kernel_size=2, stride=2),',
      ')  # [N, 64, 56, 56] -> [N, 128, 28, 28]',
    ],
    steps: [
      {
        id: 'arch-1',
        title: 'A receita clássica de visão — e onde ela quebrou',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Juntar convolução, ReLU, pooling e Softmax permite construir redes muito diferentes. Entre 1998 e 2014, a comunidade descobriu uma receita surpreendentemente simples que dominou visão computacional: reduzir altura e largura pela metade enquanto dobra o número de canais a cada estágio.',
            'Essa evolução saltou da LeNet-5 (60 mil parâmetros em 1998) para a AlexNet (60 milhões em 2012) e a VGG-16 (138 milhões em 2014). O choque aconteceu em 2015: quando tentaram simplesmente empilhar 32 camadas seguindo o mesmo estilo da VGG, tanto o erro de teste quanto o erro de TREINO pioraram — um fenômeno chamado problema da degradação.',
          ],
          anatomyType: 'cnn-arch',
          anatomyCaption:
            'Linha do tempo da escala em visão computacional: profundidade e dados impulsionaram saltos até ~20 camadas, quando a otimização de redes planas quebrou.',
          equation: 'Padrão clássico:  H, W ÷ 2   e   C × 2   (ex.: [64, 112, 112] → [128, 56, 56] → [256, 28, 28])',
          theory: [
            'Relembrando a diferença entre Overfitting (Lição 1.8) e Degradação: no overfitting o erro de treino cai perto de zero enquanto o de teste sobe. Já na degradação, ATÉ o erro de treino fica pior em uma rede mais funda!',
            'Passo 1 — LeNet-5 (1998): primeira CNN usada em escala comercial (leitura de dígitos em cheques). Apenas 2 camadas convolucionais 5×5, Average Pooling e Tanh (~60K parâmetros).',
            'Passo 2 — AlexNet (2012): venceu o desafio ImageNet com folga usando ReLU (muito mais rápida que Tanh), Dropout (Lição 1.8) e duas GPUs (~60M parâmetros). Inaugurou a era moderna do Deep Learning.',
            'Passo 3 — VGG-16 (2014): consolidou a regra elegante de usar apenas filtros 3×3 (padding = 1) dobrando canais a cada MaxPool (64 → 128 → 256 → 512). A maior parte dos 138M parâmetros ainda ficava nas camadas densas finais após o Flatten.',
            'Passo 4 — O problema da degradação (VGG-32+): teoricamente, uma rede de 32 camadas deveria ser no mínimo tão boa quanto uma de 16 (bastaria copiar a solução e manter as outras 16 camadas como identidade). Na prática, multiplicar gradientes por 30+ camadas dificulta demais a otimização — mesmo com BatchNorm.',
            'Limite e próximo passo: simplesmente empilhar mais camadas planas parou de funcionar por volta de 20 camadas. Na Lição 2.7 veremos a ideia genial de 1 soma (+ x) que destravou redes de 100+ camadas — e depois possibilitou GPT e Transformers.',
          ],
          guidedExample: {
            title: 'Evolução de shapes e escala: LeNet-5 → VGG-32',
            intro:
              'Navegue pelas 4 arquiteturas abaixo para comparar o crescimento de parâmetros, o padrão de redução espacial H×W vs. aumento de canais C e o momento exato em que a rede plana falha:',
            interactiveDemo: 'cnn-arch-walkthrough',
            dictionary: [
              'MNIST = Dataset clássico de dígitos manuscritos 0–9 em escala de cinza',
              'ImageNet = Benchmark com 1,2 milhão de fotos coloridas em 1.000 classes',
              'Degradação = Queda de desempenho no treino ao aumentar profundidade (não é overfitting)',
            ],
            calculations: [],
          },
        },
        codeHighlight: [2, 3, 4, 5, 6],
      },
    ],
  },
  {
    id: 'resnet',
    moduleId: 'module-2',
    number: '2.7',
    title: 'ResNet e Conexões Residuais (y = F(x) + x)',
    subtitle: 'Como um simples atalho de soma destravou redes com mais de 100 camadas e abriu caminho para os Transformers.',
    duration: '6 min',
    visualizer: 'resnet',
    pytorchCode: [
      'class BasicBlock(nn.Module):',
      '    def __init__(self, in_c, out_c, stride=1):',
      '        super().__init__()',
      '        self.conv1 = nn.Conv2d(in_c, out_c, 3, stride=stride, padding=1, bias=False)',
      '        self.bn1   = nn.BatchNorm2d(out_c)',
      '        self.conv2 = nn.Conv2d(out_c, out_c, 3, padding=1, bias=False)',
      '        self.bn2   = nn.BatchNorm2d(out_c)',
      '        # Se mudar tamanho/canais, alinha o atalho com Conv 1x1:',
      '        self.skip = nn.Identity() if (stride == 1 and in_c == out_c) else nn.Sequential(',
      '            nn.Conv2d(in_c, out_c, 1, stride=stride, bias=False), nn.BatchNorm2d(out_c)',
      '        )',
      '',
      '    def forward(self, x):',
      '        h = F.relu(self.bn1(self.conv1(x)))',
      '        h = self.bn2(self.conv2(h))',
      '        return F.relu(h + self.skip(x))  # <-- a mágica do "+ x"!',
    ],
    steps: [
      {
        id: 'res-1',
        title: 'A única linha de código que mudou todo o Deep Learning moderno',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Na Lição 2.6 vimos o paradoxo da degradação: redes planas com mais de 20 camadas ficavam mais difíceis de treinar e perdiam até nos dados de treino. A razão era simples: ensinar uma pilha de convoluções e ReLUs a apenas copiar a entrada intacta (função identidade) é surpreendentemente difícil para o Gradiente Descendente.',
            'Em 2015, He et al. (ResNet) resolveram o problema com uma mudança mínima: somar a entrada original x diretamente na saída do bloco, transformando y = F(x) em y = F(x) + x. Agora, qualquer bloco que não ajude pode simplesmente zerar F(x) e deixar x passar ileso — permitindo treinar redes com 50, 152 ou até 1.000 camadas com estabilidade. Não adiciona praticamente nenhum parâmetro extra quando os shapes já coincidem.',
          ],
          anatomyType: 'resnet',
          anatomyCaption:
            'No BasicBlock da ResNet, o fluxo principal calcula apenas o ajuste F(x) enquanto o atalho verde carrega x direto até a soma (+) — garantindo um caminho limpo para o gradiente.',
          equation: 'y = F(x) + x   |   Backprop:  ∂y / ∂x = ∂F / ∂x + 1',
          theory: [
            'Relembrando a Regra da Cadeia do Backpropagation (Lição 1.5): em uma rede plana, o gradiente da 1ª camada é um produto de dezenas de derivadas locais. Se cada uma valer 0.7, o produto após 30 camadas vira 0.7³⁰ ≈ 0.00002 — o sinal desaparece antes de chegar ao início.',
            'Passo 1 — Por que aprender o resíduo é mais fácil: em vez de reconstruir a saída inteira do zero, o ramo F(x) aprende apenas a diferença (o resíduo) que precisa ser somada a x. Se o bloco for desnecessário, basta empurrar os pesos para F(x) = 0 e obter y = x de graça.',
            'Passo 2 — A autoestrada do gradiente (+ 1)\nDerivando a soma em relação à entrada x, aparece um termo constante + 1 que nunca desaparece:\nMATH: y = F(x) + x   →   ∂y / ∂x = ∂F(x)/∂x + 1\nMATH: Mesmo se ∂F/∂x ≈ 0  →  gradiente ainda passa pelo fator 1!',
            'Passo 3 — Regra crítica de shape (skill-residual-block-reviewer): para somar h + skip(x), os dois tensores precisam ter exatamente o mesmo shape [N, C, H, W]. Se stride = 1 e C_in = C_out, o atalho é apenas nn.Identity(). Se stride = 2 ou o número de canais mudar (ex.: 64 → 128), o atalho obrigatoriamente usa uma Conv 1×1 (+ BatchNorm) para alinhar as dimensões.',
            'Por que isso vai muito além de imagens: todo bloco de um Transformer moderno (BERT, GPT, Llama) usa exatamente essa mesma conexão residual (+ x) em volta de Attention e Feedforward. Sem a ResNet, os LLMs modernos não escalariam.',
            'Limite e próximo passo: agora você domina todas as peças centrais de uma CNN moderna. Na Lição 2.8 vamos colocar a mão na massa desenhando padrões em uma grade 8×8 e inspecionando filtros, ReLU e MaxPool ao vivo — além de conectar com Transfer Learning e o Módulo 3.',
          ],
          guidedExample: {
            title: 'Por que o atalho "+ x" salva o gradiente em 30 camadas',
            intro:
              'Alterne entre "Rede Plana" e "ResNet (+ x)" e observe as barras do gradiente viajando de volta da camada 30 até a camada 1:',
            interactiveDemo: 'resnet-walkthrough',
            dictionary: [
              'x = Tensor de entrada do bloco residual ([N, C, H, W])',
              'F(x) = Ramo principal (2 convoluções 3×3 + BatchNorm + ReLU)',
              'BN (BatchNorm) = Normaliza saídas por mini-batch para manter escala estável',
              'Skip connection = Atalho que soma x diretamente em F(x)',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'No atalho residual y = F(x) + x, o que garante que o gradiente consiga atravessar 30 camadas sem zerar?',
          options: [
            'A derivada de + x é exatamente 1, criando uma via expressa direta para o gradiente',
            'A ResNet troca todas as convoluções por MaxPool',
            'Ela aumenta o Learning Rate automaticamente em 30×',
          ],
          correctIndex: 0,
          explanation:
            'Como ∂(F(x) + x)/∂x = F\'(x) + 1, o termo +1 soma um caminho limpo de volta às primeiras camadas mesmo quando F\'(x) fica muito pequeno.',
        },
        codeHighlight: [9, 10, 16],
      },
    ],
  },
  {
    id: 'transfer-learning',
    moduleId: 'module-2',
    number: '2.8',
    title: 'Transfer Learning: Reaproveitando Redes Pré-Treinadas',
    subtitle: 'Por que quase ninguém treina uma CNN do zero — congelando o backbone e trocando a cabeça final.',
    duration: '5 min',
    visualizer: 'transfer-learning',
    pytorchCode: [
      'import torchvision.models as models',
      '',
      'model = models.resnet18(weights="DEFAULT")',
      '# 1. Congela o backbone pré-treinado (bordas e texturas gerais)',
      'for param in model.parameters():',
      '    param.requires_grad = False',
      '# 2. Troca só a última camada linear para o seu problema [512 -> 2]',
      'model.fc = nn.Linear(model.fc.in_features, 2)',
    ],
    steps: [
      {
        id: 'tl-1',
        title: 'Aproveitando o que a rede já aprendeu em milhões de imagens',
        body: '',
        hideVisualizer: true,
        blocks: {
          context: [
            'Nas lições 2.2 a 2.7 vimos como uma ResNet empilha dezenas de camadas convolucionais. Na prática, porém, treinar 11 milhões de pesos do zero exige centenas de milhares de imagens rotuladas e horas de GPU — e se você só tiver 200 fotos (ex.: exames médicos ou peças com defeito), a rede decora o fundo e sofre overfitting severo.',
            'O Transfer Learning resolve isso reaproveitando uma rede já treinada em uma base gigante (como a ImageNet): como as primeiras camadas aprenderam detectores universais de bordas, curvas e texturas, congelamos esses pesos (requires_grad = False) e treinamos apenas uma nova camada final adaptada às suas classes. O ganho é dramático em velocidade e generalização; o trade-off é que, se o novo domínio for muito diferente (ex.: radar ou ultrassom), pode ser preciso descongelar os últimos blocos com um learning rate bem baixo.',
          ],
          anatomyType: 'transfer-learning',
          anatomyCaption:
            'Os blocos iniciais da ResNet pré-treinada permanecem congelados como extratores de características; apenas a nova cabeça linear [512 → K] recebe gradientes.',
          equation: 'Shape: [3, 224, 224] → Backbone congelado [512] → Linear [K]',
          theory: [
            'Existem três regimes clássicos ao usar uma rede pré-treinada, escolhidos conforme o tamanho da sua base:',
            '• Treinar do zero (100% dos pesos livres): só vale quando você tem dezenas de milhares de imagens e tempo/GPU de sobra.',
            '• Feature Extraction (backbone congelado, < 0,1% treinável): melhor escolha para bases pequenas (ex.: 200 fotos), pois evita overfitting e treina em segundos.',
            '• Fine-Tuning parcial (último bloco + cabeça): excelente para bases médias/grandes, usando learning rate 10× menor para especializar filtros de alto nível sem destruir bordas básicas.',
          ],
          guidedExample: {
            title: 'Comparando os 3 regimes em uma ResNet-18 (200 vs. 50.000 fotos)',
            intro:
              'Alterne entre os regimes e o tamanho da base abaixo para observar quantos pesos recebem gradiente e como muda a acurácia de validação:',
            interactiveDemo: 'transfer-learning-walkthrough',
            dictionary: [
              'Backbone = blocos convolucionais pré-treinados (Conv 1–4)',
              'Cabeça (Head) = última camada Linear [512 → K] criada para suas classes',
              'requires_grad = False impede o Backpropagation de alterar aquele peso',
            ],
            calculations: [],
          },
        },
        prediction: {
          question:
            'Com apenas 200 fotos rotuladas de um exame médico, qual estratégia tem MENOR risco de overfitting?',
          options: [
            'Treinar todos os 11M de pesos da ResNet-18 do zero',
            'Congelar o backbone pré-treinado e treinar apenas a nova camada final (Feature Extraction)',
            'Aumentar o número de camadas para 152',
          ],
          correctIndex: 1,
          explanation:
            'Com poucos exemplos, liberar milhões de pesos faz a rede decorar ruídos. Congelar o backbone reduz os parâmetros livres de 11M para ~1k.',
        },
        codeHighlight: [3, 5, 6, 8],
      },
    ],
  },
  {
    id: 'cnn-lab',
    moduleId: 'module-2',
    number: '2.9',
    title: 'Laboratório Visual de CNN: Desenhe e Filtre ao Vivo',
    subtitle: 'Desenhe um padrão 8×8, edite os 9 pesos de um filtro 3×3 e inspecione cada célula com ReLU e MaxPool.',
    duration: 'Livre',
    visualizer: 'cnn-lab',
    pytorchCode: [
      'import torch.nn.functional as F',
      '',
      '# Pipeline exato do laboratório abaixo em PyTorch:',
      'x = image_8x8.view(1, 1, 8, 8)            # [N, C, H, W]',
      'w = kernel_3x3.view(1, 1, 3, 3)           # 9 pesos do filtro',
      'feat = F.conv2d(x, w, padding=0, stride=1) # [1, 1, 6, 6]',
      'act  = F.relu(feat)                        # zera negativos',
      'pool = F.max_pool2d(act, kernel_size=2)    # [1, 1, 3, 3]',
    ],
    steps: [
      {
        id: 'clab-1',
        title: 'Síntese do Módulo 2: experimente kernels reais ao vivo',
        body: '',
        blocks: {
          context: [
            'Você chegou ao laboratório prático do Módulo 2! Aqui todas as peças fundamentais das lições anteriores trabalham juntas em tempo real no navegador: imagem como matriz numérica (2.1), filtro 3×3 deslizante (2.2), cálculo de shape 8×8 → 6×6 → 3×3 (2.3), ReLU (1.2) e MaxPool 2×2 (2.5).',
            'Para ir além deste laboratório em projetos reais de visão, duas práticas completam o fluxo (Phase 04): Data Augmentation (aplicar pequenos cortes, espelhamentos e brilho no treino para evitar overfitting) e Transfer Learning (reaproveitar os filtros iniciais já treinados de uma ResNet no ImageNet — congelando as primeiras camadas e retreinando só a cabeça final em seus dados).',
          ],
          anatomyType: 'cnn-lab',
          anatomyCaption:
            'Pipeline exato do simulador abaixo: sua entrada 8×8 passa pelo kernel 3×3 (shape 6×6), opcionalmente pela ReLU e pelo MaxPool 2×2 (shape final 3×3).',
          equation: 'Shape: [1, 1, 8, 8]  →  Conv 3×3  →  [1, 1, 6, 6]  →  MaxPool 2×2  →  [1, 1, 3, 3]',
          theory: [
            'Guia rápido de leitura do laboratório logo abaixo:',
            '• Grade 1 (Entrada 8×8): clique em qualquer quadrado para ligar (1) ou desligar (0) o pixel, ou use os botões de preset (Quadrado, Linha Vertical, Linha Horizontal, Cruz, Diagonal).',
            '• Grade 2 (Kernel 3×3 editável): escolha um detector clássico (Borda Vertical, Borda Horizontal, Sobel X, Nitidez, Blur, Identidade) ou digite seus próprios pesos para criar um filtro novo.',
            '• Grade 3 (Saída 6×6): azul indica ativação positiva, vermelho indica negativa e cinza indica zero. Passe o mouse sobre qualquer célula para iluminar a janela 3×3 exata na entrada e ler a soma completa!',
            '• Grade 4 (MaxPool 3×3): resume cada bloco 2×2 com o valor mais forte, mostrando como pequenos detalhes se condensam.',
            'Próximo módulo: depois de dominar pontos tabulares (Módulo 1) e grades espaciais de imagens (Módulo 2), o Módulo 3 mostrará como transformar palavras e frases em vetores densos (Embeddings) e lidar com sequências.',
          ],
          guidedExample: {
            title: 'Três experimentos rápidos inspirados no CNN Explainer',
            intro:
              'Teste estes três padrões antes de desenhar livremente na grade abaixo:',
            dictionary: [
              'Azul forte = Resposta positiva alta ao padrão do kernel',
              'Vermelho forte = Resposta negativa alta (borda no sentido oposto!)',
              'ReLU ON = Zera todo valor vermelho (mantém só o sentido positivo)',
            ],
            calculations: [],
            groups: [
              {
                heading: 'Experimentos sugeridos no laboratório',
                description:
                  'Reproduza cada combinação no simulador logo abaixo:',
                cases: [
                  {
                    label: '1) Borda Vertical no Quadrado',
                    formula: 'Imagem: Quadrado  |  Kernel: Borda Vertical  |  ReLU: OFF vs. ON',
                    outcome: '2 laterais acesas',
                    outcomeTone: 'positive',
                    note: 'Com ReLU OFF, uma lateral fica azul (+3) e a outra vermelha (−3). Ligue ReLU para manter só a transição branco→preto!',
                  },
                  {
                    label: '2) Filtro certo vs. filtro cego',
                    formula: 'Imagem: Linha Horizontal  |  Kernel: Borda Vertical → Borda Horizontal',
                    outcome: '0 → ativa forte',
                    outcomeTone: 'neutral',
                    note: 'O kernel vertical fica praticamente apagado em uma linha horizontal, provando a especialização de cada filtro.',
                  },
                  {
                    label: '3) Invente seu detector de canto',
                    formula: 'Edite o Kernel 3×3 para [[1, 1, 0], [1, 0, -1], [0, -1, -1]]',
                    outcome: 'Diagonal ativa',
                    outcomeTone: 'positive',
                    note: 'Teste sobre Diagonal e Cruz para ver o filtro que você criou acender nos cantos.',
                  },
                ],
              },
            ],
          },
          simulatorBridge:
            'No simulador abaixo você controla cada passo da CNN com o mouse:\n\n• Presets ou clique livre na grade 8×8 para desenhar qualquer forma binária.\n• Presets de kernel ou edição direta nos 9 números do filtro 3×3.\n• Toggles ReLU e MaxPool 2×2 ligam/desligam cada estágio instantaneamente.\n\nComo explorar agora:\n\n• Com "Quadrado", selecione "Borda Vertical" (ou "Sobel X") com ReLU ON e MaxPool 2×2 ON para completar a missão.\n• Passe o mouse sobre as células acesas do mapa 6×6 para conferir cada multiplicação pixel × peso na barra inferior.',
        },
        mission: {
          id: 'mission-cnn-edge',
          objective: 'Aplique Borda Vertical (ou Sobel X) com ReLU e MaxPool 2×2 ativos detectando uma borda forte.',
        },
        codeHighlight: [4, 5, 6, 7, 8],
      },
    ],
  },
];
