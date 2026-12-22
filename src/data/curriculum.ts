import { Module } from '../types/curriculum';
import { MODULE_2_LESSONS } from './module2';
import { MODULE_3_LESSONS } from './module3';
import { MODULE_4_LESSONS } from './module4';
import { MODULE_5_LESSONS } from './module5';

export interface CurriculumVolume {
  id: 1 | 2 | 3;
  roman: 'I' | 'II' | 'III';
  title: { pt: string; en: string };
  subtitle: { pt: string; en: string };
}

export const CURRICULUM_VOLUMES: CurriculumVolume[] = [
  {
    id: 1,
    roman: 'I',
    title: { pt: 'Vol. I — Fundamentos & Transformers', en: 'Vol. I — Foundations & Transformers' },
    subtitle: {
      pt: 'Do Perceptron ao Mini-GPT treinável no navegador.',
      en: 'From the Perceptron to a browser-trainable Mini-GPT.',
    },
  },
  {
    id: 2,
    roman: 'II',
    title: { pt: 'Vol. II — Engenharia de Sistemas de IA', en: 'Vol. II — AI Systems Engineering' },
    subtitle: {
      pt: 'RAG híbrido, agentes, evals, observabilidade e inferência em produção.',
      en: 'Hybrid RAG, agents, evals, observability, and production inference.',
    },
  },
  {
    id: 3,
    roman: 'III',
    title: { pt: 'Vol. III — Fronteira & Pesquisa', en: 'Vol. III — Frontier & Research' },
    subtitle: {
      pt: 'Modelos multimodais, difusão, RL clássico e pós-treinamento (RLHF, DPO, GRPO).',
      en: 'Multimodal models, diffusion, classic RL, and post-training (RLHF, DPO, GRPO).',
    },
  },
];

export const CURRICULUM: Module[] = [
  {
    id: 'module-1',
    number: 1,
    title: 'Fundamentos & O Neurônio',
    description:
      'Entenda como um único neurônio toma decisões, por que ele falha em problemas não-lineares, como redes aprendem com Backpropagation e treine sua própria rede ao vivo.',
    status: 'available',
    topics: [
      'Perceptron',
      'Ativações',
      'MLP',
      'Gradiente Descendente',
      'Backpropagation',
      'Binary Cross-Entropy',
      'Features',
      'Regularização L1/L2',
      'Otimizadores',
      'Inicialização',
      'LR Schedules',
      'Debug',
      'Matriz de Confusão',
      'Playground 2D',
    ],
    lessons: [
      {
        id: 'perceptron',
        moduleId: 'module-1',
        number: '1.1',
        title: 'Do Dado à Decisão: O Perceptron',
        subtitle: 'Como pesos e bias traçam uma linha de decisão no espaço.',
        duration: '5 min',
        visualizer: 'perceptron',
        pytorchCode: [
          'import torch',
          'import torch.nn as nn',
          '',
          '# 1 neurônio com 2 entradas (x1, x2) e 1 saída',
          'layer = nn.Linear(in_features=2, out_features=1)',
          'z = layer(x)          # w1*x1 + w2*x2 + b',
          'pred = (z >= 0).int() # decisão linear',
        ],
        steps: [
          {
            id: 'p-1',
            title: 'Como um neurônio artificial toma uma decisão',
            body: '',
            blocks: {
              context: [
                'Em 1958, Frank Rosenblatt criou o Perceptron: o primeiro modelo matemático de um neurônio artificial. A dor que ele nasceu para resolver era fundamental na computação: até então, para um computador tomar uma decisão, um humano precisava escrever manualmente todas as regras em blocos de if/else.',
                'O Perceptron propôs um caminho diferente: receber entradas numéricas, atribuir pesos ajustáveis a cada uma delas e produzir automaticamente uma decisão binária (0 ou 1) — aprendendo o critério a partir de exemplos, e não de regras fixas. O trade-off dessa simplicidade é que ele só consegue traçar um único corte reto: funciona perfeitamente para regras simples, mas falha quando o problema exige curvas ou combinações mais complexas.',
              ],
              anatomyType: 'perceptron',
              anatomyCaption:
                'As entradas (x₁, x₂) entram à esquerda, são multiplicadas pelos pesos (w₁, w₂) e somadas ao bias (b) no núcleo. A função degrau transforma a soma z em uma decisão final ŷ (0 ou 1).',
              equation: 'z = w₁ · x₁ + w₂ · x₂ + b',
              theory: [
                'Na equação acima, o funcionamento de qualquer neurônio artificial nasce do equilíbrio entre dois parâmetros ajustáveis que trabalham juntos: os pesos (w₁, w₂) e o bias (b).',
                'Se usássemos apenas as entradas x₁ e x₂ em uma regra fixa (if porta or janela), todas as entradas teriam exatamente o mesmo peso e um humano precisaria programar a lógica manualmente. No mundo real, porém, sinais diferentes têm importâncias diferentes — um fator pode ser decisivo (peso alto), irrelevante (peso próximo de 0) ou até jogar contra a decisão (peso negativo).',
                'Os pesos (w₁, w₂) não vêm dos dados externos: eles são a "memória" interna do neurônio. Começam com valores iniciais e são ajustados automaticamente durante o treinamento à medida que a rede observa exemplos e corrige seus erros. Graças aos pesos, uma única estrutura matemática consegue aprender regras completamente diferentes — sem que ninguém precise reescrever o código.',
                'Em conjunto com os pesos atua o bias (b), também aprendido no treino e somado diretamente ao resultado antes da decisão final. À primeira vista pode parecer uma "dupla verificação" ter bias e função degrau juntos, mas eles fazem papéis completamente diferentes: depois de multiplicar pelos pesos e somar o bias, o resultado z ainda é um número contínuo qualquer (como −0.3, +1.0 ou +4.7), e não uma decisão. O papel do bias é escolher a altura da barra que a soma dos pesos precisa pular; já a função degrau é apenas o tradutor final (a chave liga/desliga) que olha se z ficou acima ou abaixo de zero e converte esse número em 1 (Sim) ou 0 (Não).',
                'Na prática, pesos e bias funcionam como um cabo de guerra: quanto mais negativo for o bias, maior precisa ser a força combinada das entradas multiplicadas pelos seus pesos (w₁·x₁ + w₂·x₂) para superar essa resistência e tornar z positivo. Sem o bias (b = 0), o neurônio ficaria preso à origem (0, 0); já um bias positivo faz o neurônio partir ativo mesmo com entradas zeradas (0 + 0 + b = b).',
                'Os cenários OR, AND e XOR que aparecem no simulador vêm da lógica booleana (criada por George Boole no século XIX) e são as portas lógicas básicas de qualquer computador. Nós os usamos em Deep Learning porque são o teste mínimo universal com 2 entradas (0 ou 1) — gerando apenas 4 casos: (0,0), (1,0), (0,1) e (1,1). OR e AND provam que o mesmo neurônio aprende regras diferentes só mudando seus números; já o XOR ficou famoso em 1969 (no livro Perceptrons, de Minsky e Papert) por provar o limite geométrico de um único neurônio.',
              ],
              guidedExample: {
                title: 'A História do Alarme Residencial (pesos e bias trabalhando juntos)',
                intro:
                  'Para sair da teoria e ver esses números ganhando vida, imagine que você está projetando o sistema de segurança de uma casa. Pense no bias (b) como a tensão de uma mola atrás do botão da sirene: um bias negativo (como b = −0.5) empurra o botão para fora, exigindo que os sensores façam uma força total maior que 0.5 para conseguir apertar o botão (z ≥ 0) e disparar o alarme. Percorra as 4 etapas abaixo e alterne entre os 3 cenários (Pesos iguais, Porta crítica vs. Janela com vento e Bias muito exigente):',
                interactiveDemo: 'perceptron-walkthrough',
                dictionary: [
                  'x₁ = Sensor da Porta (0 = fechada, 1 = aberta)',
                  'x₂ = Sensor da Janela (0 = fechada, 1 = aberta)',
                  'Saída ŷ = 1 (Alarme dispara) ou 0 (Silêncio)',
                ],
                calculations: [],
              },
              simulatorBridge:
                'No simulador abaixo você pode alternar entre os 3 cenários clássicos para ver como o objetivo muda os resultados esperados:\n\n• OR (OU — regra inclusiva): usado quando basta 1 sinal para agir (ex.: Alarme Residencial). Gera saída 1 em três casos e só dá 0 em (0,0).\n• AND (E — regra restritiva): usado quando você quer evitar falsos positivos exigindo tudo junto (ex.: Autenticação 2FA). Só dá 1 em (1,1) e 0 nos outros três casos.\n• XOR (OU exclusivo — regra de contraste): usado quando a saída só é 1 se as entradas forem diferentes entre si (ex.: Luz com 2 Interruptores). Dá 1 em (1,0) e (0,1), e 0 em (0,0) e (1,1).\n\nComo explorar agora:\n\n• No cenário OR, coloque w₁ = 1.5, w₂ = 0.2 e b = −0.5 para ver a linha preta girar e dar prioridade à porta.\n• Troque para AND e puxe o bias para −1.5 para empurrar a linha até isolar apenas (1,1).\n• Por fim, clique em XOR e tente chegar a 100% — você verá na prática o limite de uma única linha reta.',
            },
            codeHighlight: [5, 6],
            preset: { dataset: 'OR', w1: 1.0, w2: 1.0, bias: -0.5 },
          },
          {
            id: 'p-2',
            title: 'Missão: Resolva o cenário AND (Autenticação 2FA)',
            body: 'Agora mudamos a regra para AND (E): só queremos saída 1 quando as duas entradas acontecem juntas — ou seja, apenas no ponto (1, 1).\n\nDeixamos o bias frouxo de propósito (-0.4), então o neurônio está aprovando casos demais. Use os sliders abaixo para empurrar a linha preta até isolar somente o ponto (1, 1) na região azul.',
            mission: {
              id: 'mission-and-100',
              objective: 'Atinja 100% de acurácia (4/4) no cenário AND ajustando os sliders.',
            },
            codeHighlight: [5, 6, 7],
            preset: { dataset: 'AND', w1: 1.0, w2: 1.0, bias: -0.4 },
          },
          {
            id: 'p-3',
            title: 'Onde o Perceptron quebra: o muro do XOR',
            body: 'Tente agora o cenário XOR (Luz com 2 Interruptores): queremos saída 1 apenas quando as entradas são diferentes — (0, 1) e (1, 0) — e 0 quando são iguais — (0, 0) e (1, 1).\n\nOlhe para a posição das bolinhas no gráfico abaixo: os dois pontos azuis (1) ficam em uma diagonal e os dois pontos terracota (0) ficam na diagonal oposta. Como uma única linha reta só consegue dividir o plano em dois lados planos, na melhor hipótese você isola 1 ponto de um lado e deixa 3 do outro — acertando no máximo 3 de 4 casos (75%) e errando sempre pelo menos um.\n\nMova w₁, w₂ e bias à vontade para comprovar na prática. Esse limite geométrico acarreta uma consequência séria: qualquer problema real em que os dados não possam ser separados por um único corte reto (como reconhecer rostos, entender sarcasmo em texto ou detectar fraudes combinadas) é matematicamente impossível para um único Perceptron — e é exatamente isso que motiva as funções de ativação e múltiplas camadas nas próximas lições.',
            callout: {
              type: 'warning',
              title: 'O teto de 75% e o nascimento do Deep Learning',
              text: 'Um único Perceptron só traça cortes retos. Para vencer o XOR e resolver problemas reais complexos, precisamos dobrar o espaço — é o que veremos na Lição 1.2.',
            },
            prediction: {
              question:
                'No XOR, qual é a maior acurácia possível usando apenas uma única linha reta?',
              options: ['50% (2 de 4)', '75% (3 de 4)', '100% (4 de 4) com o bias certo'],
              correctIndex: 1,
              explanation:
                'Como os dois pontos azuis e os dois terracota estão em diagonais opostas, qualquer corte reto acerta no máximo 3 dos 4 casos e erra sempre pelo menos 1.',
            },
            codeHighlight: [7],
            preset: { dataset: 'XOR', w1: 1.0, w2: 1.0, bias: -0.5 },
          },
        ],
      },
      {
        id: 'activation',
        moduleId: 'module-1',
        number: '1.2',
        title: 'Quebrando a Linearidade: Funções de Ativação',
        subtitle: 'Como um simples filtro na saída do neurônio permite criar faixas e curvas.',
        duration: '5 min',
        visualizer: 'activation',
        pytorchCode: [
          'import torch.nn.functional as F',
          '',
          'y_sigmoid = torch.sigmoid(z) # transforma em probabilidade (0% a 100%)',
          'y_tanh    = torch.tanh(z)    # transforma entre -1 e +1',
          'y_relu    = F.relu(z)        # zera negativos, mantém positivos',
        ],
        steps: [
          {
            id: 'a-1',
            title: 'O que é uma função de ativação (sem complicação)',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Na Lição 1.1 vimos que um neurônio calcula uma nota bruta chamada z (multiplicando entradas pelos pesos e somando o bias). O problema é que essa conta sozinha só produz linhas retas — ela sempre sobe sem parar ou desce sem parar, o que travou o neurônio em 75% no XOR.',
                'Uma função de ativação é simplesmente um filtro colocado logo depois da nota z. Em vez de deixar z sair direto como uma linha reta infinita, esse filtro transforma z (por exemplo, zerando valores negativos ou esmagando o número entre 0 e 1) antes de enviá-lo para o próximo neurônio.',
              ],
              anatomyType: 'activation',
              anatomyCaption:
                'O Neurônio 1 calcula a nota z (como na Lição 1.1), passa z pelo filtro de ativação f(z) e envia o resultado transformado a para o próximo neurônio.',
              equation: 'ReLU(z) = max(0, z)   |   Sigmoid(z) = 0% a 100%',
              theory: [
                'Esqueça fórmulas assustadoras por enquanto e pense no papel prático de cada filtro:',
                '• ReLU (o mais usado nas camadas internas): funciona como um filtro "só me avise se for positivo". Se a nota z for negativa, ele devolve 0 (fica quietinho, desligado). Se z for positiva, ele deixa o valor passar. Isso permite que diferentes neurônios fiquem desligados na maior parte do tempo e só "acordem" na faixa de dados que importa para cada um.',
                '• Sigmoid (muito usada na saída final): esmaga qualquer nota z (seja −100 ou +100) para um número suave entre 0 e 1 — perfeito quando queremos ler a resposta final como uma probabilidade (ex.: 82% de chance de ser spam).',
                '• Tanh: parecida com a Sigmoid, mas varia entre −1 e +1 (útil quando queremos sinais negativos e positivos equilibrados).',
                '• Nota prática (Dead ReLU, Leaky ReLU e GELU): na ReLU pura, se um neurônio receber sempre z negativo durante o treino, ele zera a saída e para de atualizar para sempre — em redes reais, 10% a 40% dos neurônios podem "morrer" assim. A Leaky ReLU resolve isso deixando passar um fiozinho no lado negativo (0.01·z), enquanto a GELU (padrão em Transformers modernos como GPT e BERT) oferece uma curva suave parecida com a ReLU, sem corte seco no zero.',
                'Limite e próximo passo: uma única função de ativação aplicada a um único neurônio ainda só dobra uma única direção. Para resolver o XOR e padrões reais com várias curvas, precisamos combinar vários neurônios com ativação em camadas — exatamente o que faremos na Lição 1.3 (MLP).',
              ],
              guidedExample: {
                title: 'A Temperatura Segura de um Aquário (20°C a 28°C)',
                intro:
                  'Imagine um aquário onde o peixe só fica bem entre 20°C e 28°C: abaixo de 20°C está frio demais (perigo) e acima de 28°C está quente demais (perigo). Para resolver isso em etapas, usamos 2 neurônios iniciais ligados a um Próximo Neurônio de decisão: primeiro, o Neurônio 1 mede o quanto a temperatura passou de 20°C (z₁ = T − 20) e o Neurônio 2 mede o quanto passou de 28°C (z₂ = T − 28), passando ambos pelo filtro ReLU. Em seguida, as saídas a₁ e a₂ chegam ao Próximo Neurônio multiplicadas pelos seus pesos de conexão: a saída de N1 recebe peso positivo (w = +1), somando pontos a favor de "Seguro", enquanto a saída de N2 recebe um peso negativo forte (w = −3), descontando 3× mais pontos para frear e cancelar N1 quando esquenta demais. Graças à ReLU zerar sinais negativos, N2 envia 0 abaixo de 28°C — neutralizando o peso freio (−3 × 0 = 0) até o calor realmente passar do limite:',
                interactiveDemo: 'activation-lamps',
                dictionary: [
                  'Neurônio 1: z₁ = Temperatura − 20 → a₁ = ReLU(z₁) (empurra para cima com peso +1)',
                  'Neurônio 2: z₂ = Temperatura − 28 → a₂ = ReLU(z₂) (aplica freio com peso −3)',
                  'Próximo Neurônio (Decisão): nota = (+1 · a₁) + (−3 · a₂) − 0.5 → ≥ 0 é Seguro, < 0 é Perigo',
                ],
                calculations: [],
                groups: [
                  {
                    heading: 'Passo a passo com ReLU ligada (faixa segura de 20°C a 28°C)',
                    description:
                      'Acompanhe a temperatura atravessando os 3 estágios (Neurônio 1 → Neurônio 2 → Próximo Neurônio) em cada situação:',
                    cases: [
                      {
                        label: '1) Água a 15°C (Frio demais)',
                        formula: 'a₁ = ReLU(15−20) = 0   |   a₂ = ReLU(15−28) = 0   →   Decisão: (+1×0) + (−3×0) − 0.5 = −0.5',
                        outcome: 'Perigo · Frio',
                        outcomeTone: 'negative',
                        note: 'Como 15°C está abaixo de 20°C e de 28°C, a ReLU zera os dois neurônios. Sem força para vencer o bias (−0.5), o próximo neurônio acusa Perigo.',
                      },
                      {
                        label: '2) Água a 24°C (Faixa segura!)',
                        formula: 'a₁ = ReLU(24−20) = +4   |   a₂ = ReLU(24−28) = 0   →   Decisão: (+1×4) + (−3×0) − 0.5 = +3.5',
                        outcome: 'Seguro!',
                        outcomeTone: 'positive',
                        note: 'O Neurônio 1 acorda (+4) e empurra a decisão para cima. Enquanto isso, o Neurônio 2 fica quietinho em 0 (−3 × 0 = 0), sem atrapalhar.',
                      },
                      {
                        label: '3) Água a 32°C (Quente demais)',
                        formula: 'a₁ = ReLU(32−20) = +12   |   a₂ = ReLU(32−28) = +4   →   Decisão: (+1×12) + (−3×4) − 0.5 = −0.5',
                        outcome: 'Perigo · Quente',
                        outcomeTone: 'negative',
                        note: 'Agora que passou de 28°C, o Neurônio 2 finalmente acorda (+4). Multiplicado pelo peso freio (−3), ele gera −12, cancela o +12 de N1 e derruba a decisão para Perigo.',
                      },
                    ],
                  },
                  {
                    heading: 'O que aconteceria SEM a ReLU? (Prova em 15°C)',
                    description:
                      'Se tirássemos o filtro ReLU, o Neurônio 2 não ficaria quieto em 0 abaixo de 28°C — ele mandaria um número negativo que inverte o sinal do peso freio (−3):',
                    cases: [
                      {
                        label: 'Água gelada a 15°C SEM ReLU',
                        formula: 'a₁ = 15−20 = −5   |   a₂ = 15−28 = −13   →   Decisão: (−5) + (−3×−13) − 0.5 = +33.5',
                        outcome: 'Erro! Diz "Seguro"',
                        outcomeTone: 'negative',
                        note: 'Sem a ReLU para zerar −13, o freio (−3 × −13) vira +39 e engana o próximo neurônio fazendo-o aprovar água gelada! Teste isso agora no botão "ReLU: DESLIGADA" abaixo.',
                      },
                    ],
                  },
                ],
              },
            },
            prediction: {
              question:
                'Com a água gelada a 15°C, o que acontece se você desligar a ReLU do Neurônio 2?',
              options: [
                'Continua marcando Perigo · Frio normalmente',
                'A nota cai para zero e trava em empate',
                'O freio negativo multiplica −13 e inverte o sinal, aprovando 15°C como Seguro',
              ],
              correctIndex: 2,
              explanation:
                'Sem a ReLU para zerar z₂ = −13, o peso freio (−3 × −13) vira +39 e engana o próximo neurônio fazendo-o aprovar água gelada.',
            },
            codeHighlight: [3, 5],
            preset: { activation: 'relu', z: 1.5 },
          },
          {
            id: 'a-2',
            title: 'Bônus: por que a Sigmoid "cansa" nos extremos',
            body: 'Quando chegarmos nas Lições 1.4 e 1.5 (treinamento), a rede vai precisar olhar para a linha tracejada terracota (a inclinação da curva) para saber como corrigir seus erros.\n\nNa Sigmoid abaixo, arraste z para +4.0 ou −4.0: repare que a curva azul fica quase totalmente plana (a lâmpada já chegou em 99% ou 1%), então a linha tracejada quase zera. Na ReLU isso não acontece no lado positivo — mais um motivo pelo qual ela é a favorita em camadas internas!',
            codeHighlight: [3],
            preset: { activation: 'sigmoid', z: 3.5 },
          },
        ],
      },
      {
        id: 'mlp',
        moduleId: 'module-1',
        number: '1.3',
        title: 'Empilhando Camadas: MLP & Forward Pass',
        subtitle: 'Como uma camada oculta resolve o problema XOR dobrando o espaço.',
        duration: '6 min',
        visualizer: 'mlp',
        pytorchCode: [
          'model = nn.Sequential(',
          '    nn.Linear(2, 2), # camada oculta (h1, h2)',
          '    nn.ReLU(),       # dobra o espaço (não-linearidade)',
          '    nn.Linear(2, 1), # combina h1 e h2',
          '    nn.Sigmoid(),    # probabilidade final',
          ')',
          'prob = model(x)',
        ],
        steps: [
          {
            id: 'm-1',
            title: 'Como uma camada oculta vence o XOR passo a passo',
            body: '',
            blocks: {
              context: [
                'Na Lição 1.1 vimos que 1 único Perceptron falha no XOR (trava em 75%) porque ele tenta resolver tudo com um único corte reto. A ideia da MLP (Multi-Layer Perceptron, ou rede com várias camadas) é muito simples de entender: em vez de colocar uma única pessoa para resolver um problema difícil de uma vez só, você monta uma equipe em 2 níveis.',
                'No 1º nível (chamado de Camada Oculta), colocamos 2 neurônios funcionando como "inspetores": cada um olha os dados originais e responde apenas uma pergunta fácil. No 2º nível (a Camada de Saída), colocamos 1 "juiz final" que nem olha mais para os dados originais — ele apenas lê as duas respostas prontas dos inspetores para dar o veredito final.',
                'Com essa simples divisão de trabalho, a rede salta de 75% para 100% de acurácia no XOR. O único custo (consequência) é que agora temos mais parâmetros para ajustar: saímos de 3 números no Perceptron para 9 números nessa pequena rede (6 nos inspetores + 3 no juiz final).',
              ],
              anatomyType: 'mlp',
              anatomyCaption:
                'As entradas (x₁, x₂) passam primeiro pelos 2 inspetores da Camada Oculta (h₁ e h₂ com ReLU). Depois, o Juiz Final (Saída) combina apenas h₁ e h₂ e usa a Sigmoid para entregar a confiança final ŷ.',
              equation: 'Shape: [2] → [2] → [1]   |   h = ReLU(W₁·x + b₁)   →   ŷ = σ(W₂·h + b₂)',
              theory: [
                'O fluxo da esquerda para a direita — das entradas até o veredito ŷ — chama-se Forward Pass. Para entender como a camada oculta "muda os pontos de lugar" sem mistério, imagine que cada caso do XOR ganha uma ficha nova: antes, o caso era descrito pelas duas entradas originais (ex.: x₁ = 1, x₂ = 0). Depois que os 2 inspetores fazem suas contas, aquele mesmo caso passa a ser descrito pelas duas notas que os inspetores anotaram (h₁ e h₂).',
                'Como os dois casos que queremos aprovar — (1, 0) e (0, 1) — têm exatamente o mesmo comportamento ("apenas uma entrada ativa"), os inspetores dão exatamente as mesmas notas para ambos (h₁ = 1 e h₂ = 0). No gráfico da direita acima, isso significa que dois pontos que antes estavam em cantos opostos agora caem juntos no mesmo lugar!',
                'É por isso que uma única reta passa a funcionar: o Juiz Final (2ª camada) continua sendo um Perceptron comum que só sabe passar uma linha reta para separar "Sim" de "Não". Como os inspetores já agruparam os casos azuis juntos e afastaram os vermelhos, o juiz consegue separar 100% com uma reta simples.',
                'Por fim, para cada entrada que você passa pela rede, o resultado final ŷ (que passa pela Sigmoid) é sempre um único número entre 0 e 1 — indicando a confiança, de 0% a 100%, de que aquela entrada pertence à categoria chamada em Machine Learning de "Classe 1" (Sim / Ativo), em oposição à "Classe 0" (Não / Inativo). Usamos 50% (0.50) como corte: se para uma entrada a rede devolver ŷ = 0.88 (88%), a decisão é Classe 1; se para outra entrada diferente ela devolver ŷ = 0.12 (12%), a decisão é Classe 0.',
                'Limite e próximo passo: nesta pequena rede de 2 → 2 → 1 definimos os 9 pesos na mão para entender a mecânica. Em redes reais com milhões ou bilhões de parâmetros isso é impossível — na Lição 1.4 veremos como a rede encontra esses pesos automaticamente com Loss e Gradiente Descendente.',
              ],
              guidedExample: {
                title: 'Casa Inteligente: Aviso de Luz e Presença',
                intro:
                  'Imagine um sistema de casa inteligente monitorando dois sensores simples: se há alguém em casa (x₁) e se a luz da sala está acesa (x₂). Quando a casa está vazia com a luz apagada (0, 0), ou quando há alguém em casa com a luz acesa (1, 1), está tudo normal (Classe 0). O sistema só deve enviar um aviso ao seu celular (Classe 1) quando houver algo fora do padrão: a casa vazia com a luz esquecida acesa (0, 1), ou alguém dentro de casa no escuro (1, 0). Como esse padrão é exatamente um XOR, usamos 2 inspetores na camada oculta (h₁ verifica se há alguma atividade e h₂ verifica se ambos estão ativos juntos) ligados a um Juiz Final com peso positivo (+4) para h₁ e peso freio negativo (−12) para h₂. Percorra as 5 etapas abaixo para ver cada conta acontecendo:',
                interactiveDemo: 'mlp-walkthrough',
                dictionary: [
                  'x₁ = Há alguém em casa? (0 = Não, 1 = Sim)  |  x₂ = Luz da sala acesa? (0 = Não, 1 = Sim)',
                  'Inspetor 1 (h₁): ReLU(2·x₁ + 2·x₂ − 1) → acorda se houver qualquer atividade',
                  'Inspetor 2 (h₂): ReLU(2·x₁ + 2·x₂ − 3) → só acorda quando há pessoa E luz acesa juntas',
                  'Juiz Final (ŷ): Sigmoid(+4·h₁ − 12·h₂ − 2) → ≥ 50% envia Aviso (Classe 1), < 50% Tudo Normal (Classe 0)',
                ],
                calculations: [],
              },
              simulatorBridge:
                'No simulador abaixo você acompanha o grafo da MLP (2 → 2 → 1) à esquerda e o Mapa de Decisão 2D à direita:\n\n• Botões (0,0), (0,1), (1,0), (1,1): mostram os valores exatos de h₁, h₂ e ŷ para cada caso do XOR.\n• Botão "Ativação ReLU": liga e desliga o filtro ReLU da camada oculta.\n\nComo explorar agora:\n\n• Clique em (1,1)→0 e observe h₁ = 3.0 e h₂ = 1.0 se cancelando para gerar ŷ = 0.12.\n• Clique em "Ativação ReLU" para desligá-la e veja a faixa azul dobrada virar instantaneamente um corte reto (e a acurácia cair de 100%).',
            },
            codeHighlight: [1, 2, 3, 4, 5],
            preset: { useNonLinearity: true, sampleIndex: 3 },
          },
          {
            id: 'm-2',
            title: 'Prova visual: desligando a ReLU',
            body: 'Desligamos a ReLU da camada oculta abaixo. Mesmo mantendo todos os neurônios e os 9 pesos extras, a fronteira 2D colapsa de volta em uma faixa linear e o XOR volta a falhar.\n\nLigue novamente a ReLU para ver o espaço se dobrar instantaneamente e a acurácia voltar a 100%.',
            prediction: {
              question:
                'Mantendo os 2 neurônios ocultos e todos os 9 pesos, desligar a ReLU mantém os 100% no XOR?',
              options: [
                'Sim, porque ainda existem 2 camadas',
                'Não, duas transformações lineares sem filtro colapsam em uma única reta',
                'Sim, mas o treino fica mais lento',
              ],
              correctIndex: 1,
              explanation:
                'Sem não-linearidade (ReLU), compor camadas lineares equivale a uma única camada linear — voltando ao mesmo teto de 75% do Perceptron.',
            },
            codeHighlight: [3],
            preset: { useNonLinearity: false, sampleIndex: 3 },
          },
        ],
      },
      {
        id: 'gradient-descent',
        moduleId: 'module-1',
        number: '1.4',
        title: 'Aprendendo com o Erro: Loss & Gradiente Descendente',
        subtitle: 'Como a rede encontra os melhores pesos descendo a montanha do erro.',
        duration: '6 min',
        visualizer: 'gradient-descent',
        pytorchCode: [
          'optimizer = torch.optim.SGD(model.parameters(), lr=0.35)',
          '',
          'loss = loss_fn(pred, y_target) # mede o erro atual',
          'loss.backward()                # calcula o gradiente ∂L/∂w',
          'optimizer.step()               # w ← w - lr * gradiente',
          'optimizer.zero_grad()',
        ],
        steps: [
          {
            id: 'g-1',
            title: 'Como uma rede descobre seus pesos sozinha',
            body: '',
            blocks: {
              context: [
                'Nas três lições anteriores nós mesmos ajustamos sliders ou entregamos os pesos prontos. Em uma rede neural real, com milhões ou bilhões de pesos, ajustar parâmetros manualmente é impossível. A dor que o Gradiente Descendente resolve é automatizar essa busca: transformar "aprender" em um algoritmo matemático que encontra os melhores pesos sozinho.',
                'Para que a máquina saiba se está melhorando ou piorando, primeiro criamos um placar de erro chamado Função de Perda (Loss). Quanto menor a Loss, mais perto a rede está das respostas corretas — aprender passa a significar encontrar o ponto mais baixo dessa curva de erro. A consequência prática desse método iterativo é que o sucesso do treino passa a depender criticamente do tamanho do passo (Learning Rate η) e do ponto de partida na curva.',
              ],
              anatomyType: 'gradient-descent',
              anatomyCaption:
                'A curva preta mostra o erro L(w) para cada valor possível do peso w. A seta terracota aponta na direção oposta à inclinação (gradiente), guiando w passo a passo até o fundo do vale.',
              equation: 'w_novo = w_atual − η · (∂L / ∂w)',
              theory: [
                'Na equação acima existem três peças trabalhando juntas para gerar o novo peso (w_novo): o peso atual (w_atual), o gradiente (∂L/∂w) e a taxa de aprendizado η (Learning Rate).',
                'O w_atual é o valor que o peso possui neste exato instante — no começo do treino ele nasce como um chute inicial qualquer, e nas rodadas seguintes passa a ser o resultado guardado do passo anterior. Já o w_novo é a versão corrigida que vai substituir o w_atual na próxima rodada. A fórmula precisa partir de w_atual porque a rede não adivinha a resposta ótima de uma vez só: ela aprende por pequenas correções acumuladas. Se ignorássemos w_atual, perderíamos todo o progresso já feito; aplicando um pequeno ajuste em cima de w_atual, o w_novo de hoje vira o w_atual de amanhã, aproximando-se gradualmente do menor erro.',
                'A ligação entre Loss e Gradiente é direta e inseparável: enquanto a Loss responde "quanto estamos errando agora" (o quanto falta para acertar a previsão — a altura onde estamos na montanha), o Gradiente (∂L/∂w) é a bússola extraída da própria Loss que responde "para qual lado e com quanta urgência devo mexer no peso w para fazer esse erro diminuir". Matematicamente, ∂L/∂w é a derivada (inclinação) da curva da Loss no ponto atual: se a inclinação for negativa (chão descendo para a direita), o fundo do vale está à direita; se for positiva (chão subindo para a direita), o fundo está à esquerda. É por isso que a fórmula tem um sinal de menos (−): subtraímos o gradiente para caminhar sempre no sentido oposto à subida.',
                'Um ponto importante sobre alcançar o mínimo é que o erro não precisa virar exatamente zero. O sinal de que chegamos ao mínimo é o gradiente (a inclinação) chegar a zero: o chão ficou plano e não dá mais para descer nem para a esquerda nem para a direita. Em dados reais (que sempre têm ruído ou casos ambíguos), a Loss dificilmente zera — no nosso gráfico, por exemplo, o ponto mais baixo possível é Loss = 0.35. Por isso acompanhamos duas métricas diferentes: a Loss (que guia os passos do treino até estabilizar) e a acurácia, que é simplesmente a porcentagem de respostas certas do modelo (ex.: acertar 96 de 100 exames = 96% de acurácia).',
                'Já o Learning Rate (η) não é aprendido pela rede — é um ajuste escolhido por quem treina o modelo para definir o tamanho de cada passo. Se η for pequeno demais, a rede dá passinhos minúsculos e demora demais para convergir; se η for grande demais, o passo pula por cima do fundo do vale e cai ainda mais alto do outro lado, fazendo o erro explodir (divergência).',
                'O impacto prático de repetir essa atualização centenas de vezes é o próprio "aprendizado" da rede: no início, todos os pesos são chutes aleatórios. Conforme os passos acontecem, o Gradiente Descendente aumenta os pesos das características que realmente reduzem o erro e encolhe perto de zero os pesos do que é irrelevante. Em um filtro de spam, por exemplo, o peso da expressão "prêmio grátis" cresce rapidamente porque ajuda muito a acertar, enquanto o peso da palavra "olá" (comum em qualquer e-mail) cai perto de zero — sem que ninguém precise programar essa regra manualmente.',
                'Limite e próximo passo: aqui tínhamos apenas 1 peso e uma fórmula pronta para a inclinação da curva. Em redes com várias camadas, o erro aparece só lá no final — na Lição 1.5 (Backpropagation) veremos como descobrir a parcela exata de cada peso escondido.',
              ],
              guidedExample: {
                title: 'Descendo uma montanha na neblina (passo ideal vs. passo exagerado)',
                intro:
                  'Imagine estar em uma montanha envolta em neblina densa querendo chegar ao fundo do vale: você não consegue ver o vale inteiro, mas sente com os pés para qual lado o chão inclina (gradiente ∂L/∂w) e escolhe o tamanho da sua passada (Learning Rate η). Percorra as 4 etapas abaixo e alterne entre o Passo Ideal (η = 0.35) e o Passo Alto Demais (η = 2.35):',
                interactiveDemo: 'gradient-walkthrough',
                dictionary: [
                  'w = Peso atual na montanha do erro (nosso objetivo é chegar perto de w = 1.4)',
                  'L(w) = Altura do erro atual (quanto menor, melhor)',
                  '∂L/∂w = 0.9 · (w − 1.4) → inclinação exata da curva no ponto w',
                  'η = Learning Rate (tamanho do passo multiplicado pelo gradiente)',
                ],
                calculations: [],
              },
              simulatorBridge:
                'No simulador abaixo, o eixo horizontal é o peso w e a altura da curva preta é a Loss:\n\n• Vale Simples: uma única depressão para observar convergência suave vs. divergência.\n• Mínimos Locais: paisagem com dois vales, mostrando como a esfera pode ficar presa em um vale raso dependendo de onde começa.\n• Presets (Baixo, Ideal, Alto): ajustam o Learning Rate η instantaneamente.\n\nComo explorar agora:\n\n• Clique em "Treinar" no preset Ideal (η = 0.35) para concluir a missão (Loss < 0.40).\n• Depois clique em "Alto (Diverge)" e aperte "Treinar" para ver a esfera saltar fora do vale.',
            },
            mission: {
              id: 'mission-gd-converge',
              objective: 'Faça a Loss convergir abaixo de 0.40 no vale simples.',
            },
            codeHighlight: [3, 4, 5],
            preset: { landscape: 'convex', w: -2.0, lr: 0.35 },
          },
          {
            id: 'g-2',
            title: 'O perigo do Learning Rate alto e mínimos locais',
            body: 'Com η = 2.38 abaixo, clique em "Treinar" e veja a esfera quicar em zigue-zague cada vez mais alto até divergir. Na prática, a divergência é desastrosa: os pesos crescem sem controle até estourar o limite numérico do computador (gerando erros NaN), desperdiçando horas ou dias de treino em GPU sem o modelo aprender absolutamente nada.\n\nDepois alterne a paisagem para "Mínimos Locais" e clique em "Treinar". Repare que a esfera desce e estaciona no vale raso à esquerda — mesmo existindo um vale bem mais fundo (o mínimo global) à direita. Isso é ruim porque, como a inclinação zera no fundo daquele vale raso, a rede acha que "já terminou" e para de melhorar.\n\nEm um modelo real de triagem de exames médicos, por exemplo, ficar preso em um mínimo local pode travar a acurácia em 72% (errando quase 1 em cada 4 pacientes) quando o mínimo global alcançaria 96%. Para escapar dessas armadilhas, o Deep Learning moderno usa otimizadores com "embalo" (como SGD com Momentum e Adam) capazes de atravessar pequenas lombadas.',
            prediction: {
              question:
                'Se o Learning Rate η for alto demais em um vale simples, o que a esfera tende a fazer?',
              options: [
                'Chegar ao fundo em apenas 1 passo perfeito',
                'Parar imediatamente no meio da encosta',
                'Saltar por cima do vale em zigue-zague cada vez mais alto (divergir)',
              ],
              correctIndex: 2,
              explanation:
                'Passos grandes demais ultrapassam o mínimo e caem em um ponto mais alto do lado oposto, fazendo o erro explodir até virar NaN.',
            },
            codeHighlight: [1, 5],
            preset: { landscape: 'convex', w: 0.7, lr: 2.38 },
          },
        ],
      },
      {
        id: 'backprop',
        moduleId: 'module-1',
        number: '1.5',
        title: 'A Regra da Cadeia: Backpropagation',
        subtitle: 'Como o erro volta camada por camada para atualizar cada peso da rede.',
        duration: '7 min',
        visualizer: 'backprop',
        pytorchCode: [
          '# 1. Forward Pass',
          'a1 = torch.sigmoid(w1 * x + b1)',
          'y_hat = torch.sigmoid(w2 * a1 + b2)',
          '',
          '# 2. Loss',
          'loss = 0.5 * (y_hat - y_target) ** 2',
          '',
          '# 3. Backward Pass (Regra da Cadeia automática)',
          'loss.backward() # preenche w2.grad e w1.grad',
          'optimizer.step()',
        ],
        steps: [
          {
            id: 'b-1',
            title: 'Como o erro volta para ajustar camadas anteriores',
            body: '',
            blocks: {
              context: [
                'Na Lição 1.4 aprendemos que o Gradiente Descendente atualiza um peso w usando sua derivada ∂L/∂w. Em uma rede neural com várias camadas em sequência, porém, surge o grande desafio do Deep Learning: quando a previsão final ŷ erra, o erro aparece apenas lá no final da rede, exigindo descobrir exatamente qual parcela de culpa pertence a um peso w₁ escondido lá na primeira camada.',
                'O algoritmo de Backpropagation (retropropagação) resolve isso aplicando a Regra da Cadeia do cálculo de trás para frente: começando na Loss e multiplicando pequenas derivadas locais camada por camada até o início da rede. O ganho de velocidade é colossal (1 ida + 1 volta em vez de milhões de testes), mas traz um trade-off real de engenharia: a rede precisa guardar na memória RAM/GPU todas as ativações intermediárias da ida para poder calcular os gradientes na volta.',
              ],
              anatomyType: 'backprop',
              anatomyCaption:
                'Na ida (setas azuis), a entrada x passa por w₁ e w₂ até gerar ŷ e a Loss. Na volta (setas tracejadas terracota), os gradientes retornam da Loss até w₂ e depois até w₁.',
              equation: 'Shape: [1] → [1] → [1]   |   ∂L/∂w₁ = (∂L/∂ŷ) · (∂ŷ/∂a₁) · (∂a₁/∂w₁)',
              theory: [
                'Poderíamos tentar descobrir a culpa de cada peso testando um por um ("mexe um pouquinho em w₁, roda a rede toda, mede o erro; depois testa w₂..."), mas em uma rede com 1 milhão de pesos isso exigiria 1 milhão de passagens para dar um único passo de treino. O Backpropagation resolve o mesmo problema em apenas 1 ida (Forward) e 1 volta (Backward), seguindo 4 etapas fixas:',
                'Passo 1 — Forward Pass (ida): passamos a entrada x da esquerda para a direita até gerar a previsão final ŷ, guardando na memória os resultados intermediários de cada camada (como a₁), pois eles serão usados na volta.',
                'Passo 2 — Calcular a Loss: comparamos a previsão ŷ com o alvo desejado y. Esse número diz o tamanho do erro que precisamos corrigir.',
                'Passo 3 — Backward Pass (volta pela Regra da Cadeia): começando na Loss, calculamos primeiro o gradiente do peso mais próximo da saída (∂L/∂w₂). Em seguida, reaproveitamos esse resultado multiplicando pelas derivadas locais da camada anterior para achar o gradiente do peso mais distante (∂L/∂w₁).',
                'Passo 4 — Atualizar os pesos: com todos os gradientes calculados de uma só vez, o Gradiente Descendente da Lição 1.4 atualiza w₁ e w₂ simultaneamente (w ← w − η · grad) na direção que encolhe o erro.',
                'Limite e próximo passo: neste exemplo usamos o erro quadrático (MSE) para manter a conta simples. Porém, quando a rede prevê probabilidades entre 0 e 1 com Sigmoid, o MSE fica limitado a 0.50 e gera correções fracas nos piores erros — na Lição 1.6 trocaremos o MSE pela Binary Cross-Entropy (BCE).',
              ],
              guidedExample: {
                title: 'Confeitaria em 2 etapas (atribuindo a culpa de trás para frente)',
                intro:
                  'Imagine uma confeitaria em 2 etapas sequenciais: primeiro o preparo da massa (peso w₁) e depois o tempo de forno (peso w₂). Se o bolo saiu queimado (Loss alta), você analisa de trás para frente: primeiro mede o impacto direto do forno (w₂) e, sabendo disso, volta para ajustar a massa (w₁). Percorra as 4 etapas abaixo e teste também o contraexemplo "Sinal invertido (+)":',
                interactiveDemo: 'backprop-walkthrough',
                dictionary: [
                  'x = 1.0 (entrada) e y = 0.90 (alvo que queremos que a rede aprenda a prever)',
                  'w₁ = 0.60, b₁ = 0.10 (1ª camada) e w₂ = −0.80, b₂ = 0.20 (2ª camada)',
                  'L = ½ · (ŷ − y)² (erro quadrático: zera quando ŷ = 0.90)',
                ],
                calculations: [],
              },
              simulatorBridge:
                'No grafo abaixo você pode isolar cada fase ou assistir ao ciclo completo:\n\n• Abas 1. Forward / 2. Loss / 3. Backward: destacam separadamente o fluxo azul (ida), a caixa de erro e as setas tracejadas terracota (volta).\n• Botão "Aplicar 1 passo": executa uma atualização real de w₁ e w₂ e mostra a nova previsão ŷ.\n\nComo explorar agora:\n\n• Clique várias vezes em "Aplicar 1 passo" até a Loss cair abaixo de 0.0200 (completando a missão) e observe w₂ mudar de negativo para positivo enquanto ŷ se aproxima de 0.90.',
            },
            mission: {
              id: 'mission-backprop-loss',
              objective: 'Aplique passos de treino até reduzir a Loss abaixo de 0.0200.',
            },
            prediction: {
              question:
                'Em uma rede de 1 milhão de pesos, por que o Backpropagation é absurdamente mais rápido que testar cada peso separadamente?',
              options: [
                'Porque ignora os pesos das primeiras camadas',
                'Porque calcula todos os gradientes em apenas 1 ida (Forward) + 1 volta (Backward) pela regra da cadeia',
                'Porque só funciona quando a Loss é exatamente zero',
              ],
              correctIndex: 1,
              explanation:
                'Reaproveitar as derivadas intermediárias da saída até a entrada evita rodar 1 milhão de Forward Passes completos para cada passo de treino.',
            },
            codeHighlight: [1, 2, 3, 6, 9, 10],
            preset: { phase: 'all' },
          },
        ],
      },
      {
        id: 'bce',
        moduleId: 'module-1',
        number: '1.6',
        title: 'Medindo Probabilidades: Binary Cross-Entropy',
        subtitle: 'Por que o erro logarítmico pune previsões confiantes e erradas muito melhor que o MSE.',
        duration: '5 min',
        visualizer: 'bce',
        pytorchCode: [
          'import torch.nn.functional as F',
          '',
          '# probs: saída Sigmoid entre 0 e 1 | y: alvo real (0 ou 1)',
          'loss_mse = 0.5 * ((probs - y) ** 2).mean()',
          'loss_bce = F.binary_cross_entropy(probs, y)',
          '',
          '# Exemplo com y = 1 e prob = 0.05 (confiante e errada):',
          '# MSE ≈ 0.451   vs.   BCE ≈ 2.996 (punição 6.6x maior!)',
        ],
        steps: [
          {
            id: 'bce-1',
            title: 'Por que trocamos o erro quadrático pela Binary Cross-Entropy',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Nas Lições 1.4 e 1.5 medimos o erro da rede usando o Erro Quadrático Médio (MSE): L = ½ · (ŷ − y)². Ele funciona muito bem em problemas de regressão, onde a rede precisa prever um número contínuo sem teto fixo — como o preço de uma casa (R$ 300 mil, R$ 450 mil) ou a temperatura de amanhã (23,4°C).',
                'Na classificação binária, porém, a tarefa é diferente: o alvo real y só pode assumir duas categorias — 0 (Não / Classe 0) ou 1 (Sim / Classe 1) — e a saída ŷ passa por uma Sigmoid (Lição 1.2) para representar uma probabilidade entre 0 e 1 (0% a 100%). Como ŷ e y ficam presos nesse intervalo curto, a maior diferença possível entre eles é 1. Mesmo no pior erro imaginável (prever 0% quando a resposta real é 1), o MSE entrega apenas ½ · (0 − 1)² = 0.50.',
                'Esse teto baixo de 0.50 cria um problema prático sério quando a rede erra com muita convicção. Dizer "5% de chance de ser Classe 1" e dizer "95% de certeza de ser Classe 0" significam exatamente a mesma coisa (5% + 95% = 100%) — e não há problema algum nisso quando o caso realmente é Classe 0 (y = 0), pois a rede acertou em cheio. O problema surge quando a resposta verdadeira é o oposto (y = 1): a rede apostou quase tudo no lado errado, mas o MSE devolve apenas 0.451 — uma nota de erro pequena demais para empurrar os pesos com urgência.',
                'A Binary Cross-Entropy (BCE) foi criada especificamente para resolver essa limitação. O nome significa "entropia cruzada binária": binária porque existem apenas 2 classes (0 ou 1), e entropia cruzada porque mede o quão distante a probabilidade prevista está da resposta verdadeira usando logaritmo negativo (−log). Em vez de estacionar em 0.50, a punição da BCE cresce rapidamente quando a rede erra com alta certeza, acelerando o aprendizado desde as primeiras rodadas. O único cuidado técnico (trade-off) é que log(0) não existe como número real (tende a −∞), exigindo um pequeno limite de segurança numérico no código.',
              ],
              anatomyType: 'bce',
              anatomyCaption:
                'A probabilidade ŷ da Sigmoid (entre 0 e 1) entra na função de logaritmo negativo (−log): quanto mais perto de errar com certeza, mais a punição sobe em direção ao infinito; quanto mais perto de acertar, mais cai para 0.',
              equation: 'BCE = −[ y · log(ŷ) + (1 − y) · log(1 − ŷ) ]',
              theory: [
                'Relembrando o papel da Loss (Lição 1.4): ela é o placar de erro que o Gradiente Descendente tenta diminuir. Na fórmula da BCE aparecem apenas três elementos: o alvo real y (sempre 0 ou 1), a probabilidade prevista ŷ (saída da Sigmoid entre 0 e 1) e o logaritmo natural log (também escrito ln).',
                'Antes de olhar a curva, vale entender passo a passo o que significa "certeza" (ou confiança) e quando um valor como ŷ = 0.05 é acerto ou problema:',
                'Passo 1 — Uma única saída descreve as duas classes ao mesmo tempo: como existem só duas opções (0 ou 1), as chances sempre somam 100%. Dizer ŷ = 0.05 (5% de chance para Classe 1) é exatamente o mesmo que dizer 95% de chance para Classe 0. Já ŷ = 0.95 significa 95% para Classe 1 e 5% para Classe 0; e ŷ = 0.50 significa dúvida total (50% para cada lado, como cara ou coroa).',
                'Passo 2 — Ter alta certeza (perto de 0 ou 1) não diz se a rede acertou: se o e-mail realmente é normal (y = 0) e a rede responde ŷ = 0.05 (95% de certeza na Classe 0), isso é ótimo — ela acertou com segurança. O problema só acontece quando o alvo real é o contrário (y = 1, o e-mail era spam): dizer "tenho 95% de certeza de que não é spam" é um erro grave com convicção, muito pior do que estar apenas em dúvida (ŷ = 0.50).',
                'Passo 3 — O erro real está em como o MSE trata essa convicção errada: comparando um erro em dúvida (ŷ = 0.50 quando y = 1) com um erro convicto (ŷ = 0.05 quando y = 1), o MSE vai apenas de 0.125 para 0.451 (trava no teto de 0.50), sinalizando um ajuste tímido. Na prática, isso atrasa a correção justamente quando a rede está mais teimosa no lado errado.',
                'Para entender o logaritmo natural sem precisar de cálculo avançado, pense nele como uma medida de "surpresa". Para qualquer número entre 0 e 1, o logaritmo sempre devolve um resultado negativo (ou zero quando o número é exatamente 1), ficando cada vez mais negativo perto de 0. Por isso colocamos um sinal de menos na frente (−log): assim o resultado volta a ser positivo (≥ 0) e se comporta como uma Loss normal — zero no acerto perfeito e enorme no erro confiante.',
                'Observe na prática como o valor de −log(ŷ) reage quando a resposta correta é y = 1:',
                '• ŷ = 1.00 (certeza absoluta e certa): −log(1.00) = 0.00 — zero erro.',
                '• ŷ = 0.95 (confiante e certa): −log(0.95) = 0.051 — punição minúscula.',
                '• ŷ = 0.50 (totalmente em dúvida): −log(0.50) = 0.693 — punição moderada.',
                '• ŷ = 0.05 (errada com 95% de certeza): −log(0.05) = 2.996 — punição 6,6× mais forte que o MSE (0.451)!',
                '• ŷ = 0.01 (errada com 99% de certeza): −log(0.01) = 4.605 — alarme máximo para corrigir os pesos rápido.',
                'A fórmula inteira tem dois termos somados para funcionar como uma chave automática: como o alvo y só pode ser 0 ou 1, em cada exemplo exatamente um dos dois lados se multiplica por zero e desaparece.',
                'Passo 1 — Quando o alvo real é y = 1 (ex.: o e-mail é spam)\nO termo (1 − y) zera e cancela o segundo lado da fórmula:\nMATH: (1 − y) = (1 − 1) = 0\nMATH: BCE = −[ 1 · log(ŷ) + 0 ]  =  −log(ŷ)\nMATH: ŷ = 0.95 (acerto)  →  −log(0.95) = 0.051\nMATH: ŷ = 0.05 (erro!)   →  −log(0.05) = 2.996',
                'Passo 2 — Quando o alvo real é y = 0 (ex.: e-mail normal)\nO termo y zera o primeiro lado e (1 − y) vira 1:\nMATH: y = 0   e   (1 − y) = 1\nMATH: BCE = −[ 0 + 1 · log(1 − ŷ) ]  =  −log(1 − ŷ)\nMATH: ŷ = 0.05 (acerto)  →  −log(1 − 0.05) = −log(0.95) = 0.051\nMATH: ŷ = 0.95 (erro!)   →  −log(1 − 0.95) = −log(0.05) = 2.996',
                'Sobre o limite de segurança numérico (clamping): como log(0) tende a −∞, um valor exato de ŷ = 0 (quando y = 1) ou ŷ = 1 (quando y = 0) faria a Loss explodir para +∞ e quebraria o computador com erros NaN (o mesmo risco numérico visto na Lição 1.4). Por isso, bibliotecas como PyTorch limitam ŷ internamente ao intervalo [10⁻⁷, 1 − 10⁻⁷] — isto é, entre 0.0000001 e 0.9999999.',
                'Por que a BCE supera o MSE no Backpropagation (Lição 1.5)\nCom MSE + Sigmoid, o gradiente multiplica pela inclinação ŷ·(1 − ŷ), que quase zera nas pontas (Lição 1.2) — empurrando quase 3× menos justamente no pior erro (y = 1). Já com BCE + Sigmoid, esse achatamento se cancela:\nMATH: MSE + Sigmoid (ŷ = 0.50)  →  (0.50 − 1) × 0.50 × 0.50 = −0.125\nMATH: MSE + Sigmoid (ŷ = 0.05)  →  (0.05 − 1) × 0.05 × 0.95 = −0.045  (fraco!)\nMATH: BCE + Sigmoid (ŷ = 0.50)  →  0.50 − 1 = −0.50\nMATH: BCE + Sigmoid (ŷ = 0.05)  →  0.05 − 1 = −0.95  (forte e proporcional)',
                'Limite e próximo passo: a BCE resolve o cálculo do erro para classificação binária (2 classes). Antes de avançar para datasets complexos, na Lição 1.7 veremos como transformar as próprias entradas (Engenharia de Features) para tornar o trabalho da rede muito mais simples.',
              ],
              guidedExample: {
                title: 'Filtro de Spam: punindo erros confiantes (alvo real y = 1)',
                intro:
                  'Imagine um filtro de spam analisando um e-mail que realmente é spam (y = 1). Um erro de baixa confiança (50%) merece uma correção moderada; mas dizer "tenho 95% de certeza que não é spam" (ŷ = 0.05) é um erro grave que precisa ser corrigido rápido. Percorra as 4 etapas abaixo e alterne entre os 3 níveis de confiança:',
                interactiveDemo: 'bce-walkthrough',
                dictionary: [
                  'y = Resposta real do e-mail (1 = é spam, 0 = normal)',
                  'ŷ = Probabilidade prevista pela Sigmoid (entre 0 e 1)',
                  'log = Logaritmo natural (ln), que cresce rápido perto de zero',
                ],
                calculations: [],
              },
            },
            prediction: {
              question:
                'Se o alvo real é y = 1 (é spam), qual previsão recebe a MAIOR punição na Binary Cross-Entropy (−log(ŷ))?',
              options: [
                'ŷ = 0.95 (alta confiança e acertou)',
                'ŷ = 0.50 (ficou em dúvida)',
                'ŷ = 0.01 (alta confiança no erro)',
              ],
              correctIndex: 2,
              explanation:
                'A curva −log(ŷ) dispara perto de 0: errar com 99% de certeza gera Loss ≈ 4.61, empurrando o gradiente fortemente para corrigir o peso.',
            },
            codeHighlight: [4, 5, 8],
          },
        ],
      },
      {
        id: 'feature-engineering',
        moduleId: 'module-1',
        number: '1.7',
        title: 'Engenharia de Features: Transformando as Entradas',
        subtitle: 'Como escolher boas representações (x₁², x₂², x₁·x₂, sin) simplifica radicalmente a rede.',
        duration: '5 min',
        visualizer: 'feature-engineering',
        pytorchCode: [
          '# Em vez de passar só [x1, x2] crus (shape [N, 2]):',
          'x1, x2 = X[:, 0:1], X[:, 1:2]',
          '',
          '# Criamos features derivadas (shape [N, 4]):',
          'X_feat = torch.cat([x1, x2, x1**2, x2**2], dim=1)',
          '',
          '# Agora até 1 único neurônio resolve círculos concêntricos!',
          'model = nn.Sequential(nn.Linear(2, 1), nn.Sigmoid())  # usando [x1², x2²]',
        ],
        steps: [
          {
            id: 'fe-1',
            title: 'Quando boas entradas valem mais que dezenas de neurônios',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Antes de transformar as entradas de uma rede neural, vale definir com precisão o que é uma feature (em português, característica ou atributo de entrada). Em Machine Learning e Deep Learning, feature é cada informação mensurável sobre um problema que transformamos em número e entregamos à rede para que ela tome uma decisão. Em um modelo de preço de casas, a área em m², o número de quartos e a distância até o metrô são 3 features; no filtro de spam da Lição 1.6, a quantidade de links suspeitos é uma feature; e nos nossos gráficos 2D desde a Lição 1.1, as coordenadas x₁ e x₂ são as duas features originais.',
                'Na Lição 1.3 usamos uma camada oculta para "desembolar" o XOR a partir das features brutas (x₁, x₂). Mas existe outra forma muito poderosa de ajudar qualquer rede neural: criar novas features matemáticas antes mesmo de os dados entrarem no primeiro neurônio.',
                'Essa prática chama-se Engenharia de Features (Feature Engineering). Em vez de obrigar a rede a gastar camadas extras e tempo descobrindo relações geométricas simples do zero, nós combinamos ou transformamos as features brutas em pistas mais claras — como quadrados (x₁², x₂²), interações (x₁·x₂) ou ondas (sin(x₁)). A grande vantagem é treinar redes muito menores, mais rápidas e com menos dados. O trade-off é exigir conhecimento humano do problema: se você adicionar features irrelevantes, só aumenta o número de parâmetros e a chance de a rede aprender ruído.',
              ],
              anatomyType: 'feature-engineering',
              anatomyCaption:
                'As features originais (x₁, x₂) passam por transformações fixas (não aprendidas no treino) antes de entrar na rede. O shape de entrada muda de [2] para [k], facilitando a tarefa dos neurônios.',
              equation: 'Shape: [2] → [k] → [1]   |   φ(x₁, x₂) = [ x₁²,  x₂²,  x₁·x₂,  sin(π·x₁) ]',
              theory: [
                'Relembrando o papel dos pesos (Lição 1.1): cada neurônio sempre faz uma combinação linear das features que recebe (z = Σ wᵢ·featureᵢ + b). Por isso, se uma feature nova já carregar a geometria certa do problema, o neurônio consegue separar padrões curvos usando uma única reta no novo espaço:',
                'Passo 1 — x₁² e x₂² (quadrados): eliminam o sinal negativo e medem o afastamento até a origem (0, 0). Como um círculo tem equação x₁² + x₂² ≤ raio², essas duas features transformam círculos concêntricos em uma reta simples!',
                'Passo 2 — x₁ · x₂ (produto/interação): fica positivo quando x₁ e x₂ têm o mesmo sinal (+ e +, ou − e −) e negativo quando têm sinais opostos. Isso separa exatamente os 4 cantos do XOR em um único neurônio.',
                'Passo 3 — sin(π·x₁) e sin(π·x₂) (ondas periódicas): criam faixas repetitivas (positivas e negativas) que ajudam redes compactas a acompanhar padrões ondulados e espirais entrelaçadas.',
                'Limite e próximo passo: escolher features à mão funciona muito bem em dados tabulares e geométricos simples, mas não impede que uma rede grande decore ruído. Na Lição 1.8 veremos como separar dados de Treino e Teste e usar Regularização para garantir generalização.',
              ],
              guidedExample: {
                title: 'Radar do Drone (Círculos) e XOR com apenas 1 neurônio',
                intro:
                  'Imagine um drone parado no centro (0, 0) monitorando pontos ao redor: perto do drone é zona segura (Classe 1) e longe é zona proibida (Classe 0). Em vez de treinar uma rede grande sobre as features originais (x₁, x₂), vamos elevar as coordenadas ao quadrado (x₁², x₂²) e observar os pontos se reorganizarem sozinhos. Percorra as 4 etapas e alterne também para o cenário XOR (x₁·x₂):',
                interactiveDemo: 'feature-eng-walkthrough',
                dictionary: [
                  'Feature = Cada informação numérica entregue como entrada ao modelo',
                  'x₁, x₂ = Features originais: posição horizontal e vertical do ponto (entre −1 e +1)',
                  'x₁², x₂² = Features derivadas (sempre ≥ 0, crescem com a distância ao centro)',
                  'x₁ · x₂ = Feature de interação (positiva em sinais iguais, negativa em sinais opostos)',
                ],
                calculations: [],
              },
            },
            codeHighlight: [2, 5, 8],
          },
        ],
      },
      {
        id: 'regularization',
        moduleId: 'module-1',
        number: '1.8',
        title: 'Generalização, Treino/Teste e Regularização',
        subtitle: 'Como evitar que a rede decore o treino (overfitting) usando dados inéditos e penalidades L1/L2.',
        duration: '6 min',
        visualizer: 'regularization',
        pytorchCode: [
          '# 1. Separar dados que a rede NUNCA vê durante o treino',
          'X_train, y_train = X[:70], y[:70]',
          'X_test,  y_test  = X[70:], y[70:]',
          '',
          '# 2. Regularização L2 (weight_decay) penaliza pesos grandes',
          'optimizer = torch.optim.SGD(model.parameters(), lr=0.05, weight_decay=0.02)',
          '',
          '# 3. Regularização L1 (adicionada direto na Loss)',
          'l1_penalty = 0.01 * sum(p.abs().sum() for p in model.parameters())',
          'loss = F.binary_cross_entropy(model(X_train), y_train) + l1_penalty',
        ],
        steps: [
          {
            id: 'reg-1',
            title: 'Acertar no treino não basta: aprender vs. decorar',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Até aqui medimos o sucesso da rede nos mesmos exemplos em que ela treinou. Mas no mundo real o objetivo nunca é acertar o que já vimos — é acertar casos inéditos (generalização). Isso não é hipótese: no experimento clássico de Zhang et al. (2017), redes grandes conseguiram decorar até rótulos completamente aleatórios no ImageNet, chegando perto de 0 de erro no treino e 0% de acerto no teste.',
                'Para enxergar e combater esse problema usamos duas ferramentas juntas: primeiro, a Divisão Treino vs. Teste (escondemos parte dos dados como uma prova inédita); segundo, a Regularização (L1 e L2), que penaliza pesos exagerados para manter a fronteira suave. O trade-off é aceitar um erro ligeiramente maior no treino para conseguir um erro bem menor e confiável no teste.',
              ],
              anatomyType: 'regularization',
              anatomyCaption:
                'À esquerda, a Loss de dados (BCE) agora ganha um segundo termo: a penalidade λ sobre o tamanho dos pesos. Abaixo, L1 empurra pesos irrelevantes até zero, enquanto L2 encolhe todos os pesos suavemente.',
              equation: 'L_L1 = BCE + λ · Σ|w|     |     L_L2 = BCE + (λ/2) · Σw²',
              theory: [
                'Relembrando o papel dos pesos: pesos muito grandes deixam o neurônio hipersensível, criando curvas bruscas e estreitas para tentar cercar cada ponto isolado com ruído. Quando somamos uma penalidade na Loss, o Gradiente Descendente passa a ter dois objetivos ao mesmo tempo: acertar os dados E manter os pesos pequenos.',
                'O hiperparâmetro λ (lê-se "lambda", taxa de regularização) controla a força desse freio: se λ = 0, não há regularização (risco de overfitting); se λ for alto demais, todos os pesos ficam minúsculos e a rede vira quase uma reta (underfitting).',
                'Compare na prática um peso grande (w = 4.0) e um peso pequeno (w = 0.5) com λ = 0.1:',
                'Passo 1 — L1 (Lasso): λ · Σ|w|\nPenaliza proporcionalmente ao valor absoluto. Como a derivada de |w| é constante (+1 ou −1), a L1 consegue empurrar pesos fracos até exatamente zero — desligando conexões inúteis:\nMATH: w = 4.0  →  0.1 × |4.0| = 0.40\nMATH: w = 0.5  →  0.1 × |0.5| = 0.05',
                'Passo 2 — L2 (Ridge / weight decay): (λ/2) · Σw²\nPenaliza ao quadrado, castigando brutalmente pesos gigantes e suavizando a curva sem zerar conexões completamente:\nMATH: w = 4.0  →  (0.1 / 2) × 4.0² = 0.05 × 16   = 0.80\nMATH: w = 0.5  →  (0.1 / 2) × 0.5² = 0.05 × 0.25 = 0.0125',
                'Com a Divisão Treino vs. Teste acompanhamos duas curvas separadas: na situação de Underfitting, ambas ficam altas; no Overfitting, a Loss de treino cai perto de zero enquanto a Loss de teste volta a subir; no equilíbrio com L1/L2, ambas ficam baixas e próximas.',
                'Além de L1/L2, duas técnicas práticas completam o arsenal contra overfitting em redes maiores:',
                '• Dropout (desligar neurônios no treino): sorteia uma porcentagem p dos neurônios para ficarem zerados em cada passagem (ex.: p = 0.5 em MLPs, p = 0.1 em Transformers). No treino escalamos os ativos por 1/(1 − p) (inverted dropout) para que o código de teste fique limpo. Assim a rede não depende demais de nenhum neurônio isolado e age como uma média de várias sub-redes.',
                '• Early Stopping (parada antecipada): monitora a curva de teste e interrompe o treino no exato ponto em que ela começa a subir — guardando automaticamente o melhor conjunto de pesos.',
                'Limite e próximo passo: com a rede protegida contra decorar ruído, ainda resta tornar a descida pelo vale do erro mais rápida e suave. Na Lição 1.9 evoluiremos do SGD simples para Momentum, Adam e AdamW.',
              ],
              guidedExample: {
                title: 'Estudar para aprender vs. decorar o gabarito',
                intro:
                  'Pense em um aluno estudando para uma prova: os pontos azuis são os exercícios da lista de estudo (Treino) e os pontos vazados pretos são as questões inéditas da prova final (Teste). Um aluno que decora cada detalhe acerta 100% da lista, mas erra nas questões novas. Percorra as 4 etapas abaixo para ver a divisão Treino/Teste, underfitting, overfitting e o efeito da regularização L2:',
                interactiveDemo: 'overfitting-walkthrough',
                dictionary: [
                  'Treino (pontos azuis) = Dados usados pelo Backpropagation para ajustar pesos',
                  'Teste (pontos pretos vazados) = Dados inéditos usados só para medir generalização',
                  'λ (lambda) = Força da penalidade sobre pesos grandes (L1 ou L2)',
                ],
                calculations: [],
              },
            },
            prediction: {
              question:
                'Se o modelo acerta 99% no Treino e apenas 62% no Teste inédito, qual é o diagnóstico?',
              options: [
                'Underfitting (modelo simples demais)',
                'Overfitting (decorou ruído do treino e generalizou mal)',
                'O Learning Rate está zero',
              ],
              correctIndex: 1,
              explanation:
                'Essa grande distância entre treino excelente e teste ruim é a assinatura clássica de overfitting — combatida com mais dados ou regularização (L1/L2).',
            },
            codeHighlight: [2, 3, 6, 9, 10],
          },
        ],
      },
      {
        id: 'optimizers',
        moduleId: 'module-1',
        number: '1.9',
        title: 'Otimizadores: SGD, Momentum, Adam e AdamW',
        subtitle: 'Como sair do zigue-zague do SGD usando memória de velocidade e taxas adaptativas por peso.',
        duration: '6 min',
        visualizer: 'optimizers',
        pytorchCode: [
          '# 1. SGD puro (mesmo passo fixo para todo peso)',
          'opt_sgd = torch.optim.SGD(model.parameters(), lr=0.01)',
          '',
          '# 2. SGD + Momentum (suaviza oscilações no vale)',
          'opt_mom = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)',
          '',
          '# 3. AdamW (padrão moderno: momentum + adaptativo + weight decay real)',
          'opt_adamw = torch.optim.AdamW(',
          '    model.parameters(), lr=3e-4, betas=(0.9, 0.999), weight_decay=0.01',
          ')',
        ],
        steps: [
          {
            id: 'opt-1',
            title: 'O Gradiente aponta a direção; o Otimizador decide a estratégia',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Na Lição 1.4 aprendemos o Gradiente Descendente básico (SGD): w ← w − lr · grad. Ele funciona bem em um vale redondo e simples, mas sofre três dores reais em redes profundas: oscilação (em vales estreitos, quica de uma parede para outra sem avançar), escala única (usa a mesma lr para pesos que precisam de grandes ajustes e pesos quase prontos) e regiões planas (pontos de sela, onde o gradiente quase zera e o treino parece travado).',
                'Os otimizadores modernos — Momentum, RMSProp, Adam e AdamW — resolvem exatamente esses três problemas usando memória dos passos anteriores. A melhoria é dramática (muitas vezes 3× ou mais rápido para convergir), ao custo de um trade-off de memória: o Adam guarda dois históricos extras (mₜ e vₜ) para cada parâmetro do modelo, triplicando o espaço gasto pelo otimizador na GPU.',
              ],
              anatomyType: 'optimizers',
              anatomyCaption:
                'Em um vale estreito visto de cima, o SGD puro (vermelho tracejado) quica de parede em parede, o Momentum (azul) cancela o zigue-zague e o Adam/AdamW (verde) ajusta cada direção separadamente.',
              equation: 'mₜ = β₁·mₜ₋₁ + (1−β₁)·gₜ   |   vₜ = β₂·vₜ₋₁ + (1−β₂)·gₜ²   |   w ← w − lr·m̂ₜ/(√v̂ₜ + ε) − lr·λ·w',
              theory: [
                'Relembrando o papel do gradiente gₜ (∂L/∂w, Lição 1.4): ele diz para qual lado descer agora, mas não guarda nenhuma lembrança do caminho percorrido. Cada otimizador adiciona uma peça nova sobre essa ideia:',
                'Passo 1 — SGD com Momentum: guarda uma média móvel dos gradientes passados (mₜ, geralmente com β = 0.9, lembrando ~10 passos). Sinais que trocam de lado (+ e −) se cancelam, matando o zigue-zague; sinais consistentes se somam e atravessam regiões planas.',
                'Passo 2 — RMSProp: guarda a média dos gradientes ao quadrado (vₜ) para medir o "tamanho típico" da inclinação de cada peso. Dividindo por √vₜ, pesos íngremes recebem passos menores e pesos suaves recebem passos maiores.',
                'Passo 3 — Adam (Momentum + RMSProp): combina os dois históricos (mₜ e vₜ) e aplica uma correção de viés nos primeiros passos (m̂ₜ, v̂ₜ) porque ambos começam em zero. Funciona bem de primeira em ~80% dos problemas.',
                'Passo 4 — AdamW (weight decay desacoplado): no Adam comum, somar L2 na Loss faz a penalidade ser dividida por √vₜ, distorcendo a regularização. O AdamW separa o encolhimento (lr · λ · w) da parte adaptativa — é o padrão em BERT, GPT, Llama e modelos de difusão.',
                'Guia rápido de escolha prática: AdamW (lr = 1e-4 a 3e-4, weight_decay = 0.01 a 0.1) para Transformers/LLMs e como ponto de partida geral; SGD + Momentum (lr = 0.1, momentum = 0.9) ainda é muito usado em CNNs como ResNet.',
                'Limite e próximo passo: mesmo com o otimizador certo, um ponto de partida ruim nos pesos iniciais pode travar todos os neurônios ou explodir o sinal logo na primeira passagem. Na Lição 1.10 veremos como inicializar corretamente com Xavier e Kaiming/He.',
              ],
              guidedExample: {
                title: 'Descendo um cânion estreito: comparando otimizadores',
                intro:
                  'Imagine um cânion muito estreito onde a parede vertical (w₁) é 10× mais íngreme do que o piso suave (w₂) que leva até a saída. Alterne entre SGD puro, SGD + Momentum e Adam/AdamW para acompanhar as contas de 2 passos e as trajetórias:',
                interactiveDemo: 'optimizers-walkthrough',
                dictionary: [
                  'gₜ = Gradiente atual em um peso específico',
                  'mₜ = Memória de velocidade (direção média dos últimos passos)',
                  'vₜ = Memória de intensidade (média de gₜ², usada para escalar cada peso)',
                  'lr, λ, ε = Learning rate, weight decay e constante mínima (1e-8) contra divisão por zero',
                ],
                calculations: [],
              },
            },
            prediction: {
              question:
                'Qual é a principal diferença que tornou o AdamW padrão no treino de Transformers modernos (vs. Adam clássico)?',
              options: [
                'AdamW remove o Momentum completamente',
                'AdamW desacopla o weight decay da escala adaptativa do gradiente',
                'AdamW só atualiza a última camada da rede',
              ],
              correctIndex: 1,
              explanation:
                'No Adam clássico, a penalidade L2 é dividida pela variância do gradiente e perde força em pesos agitados; o AdamW aplica weight decay diretamente sobre o peso.',
            },
            codeHighlight: [2, 5, 8, 9],
          },
        ],
      },
      {
        id: 'weight-init',
        moduleId: 'module-1',
        number: '1.10',
        title: 'Inicialização de Pesos: Simetria, Xavier e He',
        subtitle: 'Por que começar todos os pesos em zero quebra a rede e como manter o sinal estável em 50+ camadas.',
        duration: '5 min',
        visualizer: 'weight-init',
        pytorchCode: [
          'import torch.nn as nn',
          '',
          '# Para camadas com Sigmoid ou Tanh → Xavier / Glorot:',
          'nn.init.xavier_normal_(layer.weight)',
          'nn.init.zeros_(layer.bias)',
          '',
          '# Para camadas com ReLU, LeakyReLU ou GELU → Kaiming / He:',
          'nn.init.kaiming_normal_(layer.weight, nonlinearity="relu")',
          'nn.init.zeros_(layer.bias)',
        ],
        steps: [
          {
            id: 'wi-1',
            title: 'O ponto de partida decide se a rede profunda consegue treinar',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Na Lição 1.4 dissemos que os pesos começam como "chutes iniciais". Mas em redes profundas com dezenas de camadas, o tamanho desses chutes iniciais não é detalhe: escolher mal faz o sinal morrer (virar zero) ou explodir (virar NaN) antes mesmo do primeiro passo de treino terminar.',
                'As estratégias Xavier/Glorot (2010) e Kaiming/He (2015) resolvem dois problemas fundamentais: quebrar a simetria (impedir que todos os neurônios fiquem cópias idênticas) e preservar a variância do sinal camada após camada. Não há custo extra de cálculo no treino — é apenas sortear os números na escala matemática certa antes de começar.',
              ],
              anatomyType: 'weight-init',
              anatomyCaption:
                'Comparando três partidas: pesos todos zero travam os neurônios em simetria; variância errada faz o sinal explodir ou desaparecer; Xavier/He mantêm o desvio padrão perto de 1.0 em todas as camadas.',
              equation: 'Var(z) = fan_in · Var(w) · Var(x)   |   Xavier: 2/(fan_in + fan_out)   |   He: 2/fan_in',
              theory: [
                'Na equação acima, fan_in é a quantidade de entradas que chegam em cada neurônio e fan_out é a quantidade de saídas daquela camada. A variância Var(·) mede o quão espalhados os números estão (o quadrado do desvio padrão std).',
                'Passo 1 — O erro de começar tudo em zero: se todos os pesos valem 0, todos os neurônios da mesma camada fazem a mesma conta e recebem o mesmo gradiente. Mesmo com 512 neurônios, a camada age para sempre como 1 único neurônio.',
                'Passo 2 — Por que o tamanho importa em redes profundas: em z = w₁x₁ + ... + wₙxₙ com fan_in = 512, se Var(w) = 1 a variância salta 512× por camada (após 10 camadas: 512¹⁰ = 1.2×10²⁷!). Se Var(w) = 0.001, ela cai para 0.512× por camada (após 10 camadas: 0.0013 — sinal apagado).',
                'Passo 3 — Xavier/Glorot (Sigmoid e Tanh): escolhe Var(w) = 2 / (fan_in + fan_out), mantendo o sinal equilibrado tanto na ida quanto na volta perto da região linear do zero.',
                'Passo 4 — Kaiming/He (ReLU, Leaky ReLU, GELU): como a ReLU zera toda saída negativa (metade dos neurônios em média), ela derruba o fan_in efetivo pela metade. Sem compensação, 50 camadas de ReLU encolhem o sinal em 0.5⁵⁰ = 8.8×10⁻¹⁶! A fórmula He multiplica por 2 — Var(w) = 2 / fan_in — anulando exatamente essa perda.',
                'Bias e camadas especiais: biases normalmente começam em 0 (pois os pesos aleatórios já quebraram a simetria). Na prática, bibliotecas como PyTorch já usam variações de Kaiming por padrão nas camadas Linear e Conv2d.',
                'Limite e próximo passo: uma boa inicialização garante um começo saudável, mas manter a mesma Learning Rate do início ao fim pode causar choques no começo e oscilações no final. Na Lição 1.11 veremos como variar lr ao longo do treino com Warmup e Cosine Decay.',
              ],
              guidedExample: {
                title: 'Telefone sem fio de 10 camadas (fan_in = 512)',
                intro:
                  'Pense em uma rede profunda como um telefone sem fio: se cada pessoa gritar mais alto (Var = 1), o som estoura; se sussurrar (Var = 0.001), ninguém ouve no final. Alterne entre as 4 estratégias abaixo e acompanhe o tamanho do sinal em cada camada:',
                interactiveDemo: 'weight-init-walkthrough',
                dictionary: [
                  'fan_in = Número de entradas conectadas a cada neurônio (aqui: 512)',
                  'Var(w) = Variância dos pesos sorteados inicialmente (std²)',
                  'C1 ... C10 = Camadas sequenciais da rede profunda',
                ],
                calculations: [],
              },
            },
            prediction: {
              question:
                'Por que inicializar todos os pesos de uma camada oculta com exatamente zero (w = 0) trava o aprendizado?',
              options: [
                'Porque causa erro de divisão por zero na ReLU',
                'Porque todos os neurônios calculam a mesma saída e recebem o mesmo gradiente (quebra de simetria falha)',
                'Porque a Sigmoid devolve valores negativos',
              ],
              correctIndex: 1,
              explanation:
                'Se todos começam iguais, continuam idênticos para sempre — na prática é como ter apenas 1 neurônio repetido.',
            },
            codeHighlight: [4, 5, 8, 9],
          },
        ],
      },
      {
        id: 'lr-schedules',
        moduleId: 'module-1',
        number: '1.11',
        title: 'Cronogramas de Learning Rate & Warmup',
        subtitle: 'Por que mudar a taxa de aprendizado ao longo do treino acelera e estabiliza modelos reais.',
        duration: '5 min',
        visualizer: 'lr-schedules',
        pytorchCode: [
          '# Exemplo real: Linear Warmup + Cosine Decay em PyTorch',
          'warmup = torch.optim.lr_scheduler.LinearLR(',
          '    optimizer, start_factor=0.01, total_iters=warmup_steps',
          ')',
          'cosine = torch.optim.lr_scheduler.CosineAnnealingLR(',
          '    optimizer, T_max=total_steps - warmup_steps, eta_min=lr_max * 0.1',
          ')',
          'scheduler = torch.optim.lr_scheduler.SequentialLR(',
          '    optimizer, schedulers=[warmup, cosine], milestones=[warmup_steps]',
          ')',
        ],
        steps: [
          {
            id: 'lrs-1',
            title: 'A velocidade certa no início não é a velocidade certa no fim',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Na Lição 1.4 tratamos a Learning Rate (η ou lr) como um único número fixo durante todo o treino. Na prática, esse é o hiperparâmetro mais sensível de Deep Learning — mudar lr em 10× importa mais do que trocar quase qualquer detalhe de arquitetura. O problema de um valor fixo é que cada fase do treino pede um ritmo diferente: no começo os pesos ainda estão aleatórios e instáveis; no meio queremos avançar rápido; no final precisamos de passos minúsculos para estacionar no fundo exato do vale.',
                'Os Learning Rate Schedules (cronogramas de taxa de aprendizado) ajustam lr automaticamente passo a passo. A combinação moderna de Linear Warmup + Cosine Decay evita explosões no início e oscilações no final sem exigir tentativa e erro em dezenas de pontos de corte.',
              ],
              anatomyType: 'lr-schedules',
              anatomyCaption:
                'Comparando três estratégias: linha cinza fixa (Constante), degraus vermelhos (Step Decay) e a curva azul moderna (Warmup linear curto seguido de Cosine Decay suave até lr_min).',
              equation: 'Warmup: lr = lr_max·(t / T_w)   |   Cosine: lr_min + ½(lr_max − lr_min)·(1 + cos(π·t/T))',
              theory: [
                'Relembrando três peças que já vimos e que se conectam diretamente aqui: a Learning Rate η (ou lr, Lição 1.4) multiplica o gradiente em toda atualização de peso (w_novo = w_atual − η · grad); no início do treino os pesos ainda são chutes aleatórios (Lição 1.10), gerando gradientes ruidosos; e otimizadores como o Adam (Lição 1.9) começam com as médias móveis mₜ e vₜ zeradas ("frias").',
                'Na fórmula acima, t é o passo atual de treino, T_w é quantos passos dura o aquecimento, T é a duração da fase de queda, lr_max é a taxa de pico e lr_min é a taxa mínima final (em geral 10% de lr_max ou 0). Já π (pi ≈ 3.14) e cos (função cosseno) desenham uma curva suave de meia-onda.',
                'Antes de comparar os cronogramas, vale entender exatamente o que significam os dois nomes modernos — Linear Warmup e Cosine Decay:',
                'O que é Linear Warmup (aquecimento linear)\n"Warmup" significa começar o treino com lr bem pequena e subir devagar até lr_max — evitando que pesos aleatórios (Lição 1.10) e médias ainda frias do Adam (Lição 1.9) levem pancadas fortes logo nos primeiros passos, o que causaria divergência ou NaN. "Linear" significa subir em linha reta: a mesma fatia fixa a cada passo. Exemplo com lr_max = 0.01 e T_w = 4 passos:\nMATH: t = 1  →  0.01 × (1 / 4) = 0.0025\nMATH: t = 2  →  0.01 × (2 / 4) = 0.0050\nMATH: t = 3  →  0.01 × (3 / 4) = 0.0075\nMATH: t = 4  →  0.01 × (4 / 4) = 0.0100  (chegou em lr_max!)',
                'O que é Cosine Decay (decaimento em curva de cosseno)\n"Decay" significa ir diminuindo lr aos poucos até lr_min para que a rede pare de quicar perto do fundo do vale (Lição 1.4) e consiga estacionar no mínimo. "Cosine" usa a metade da onda do cosseno — de cos(0) = +1 até cos(π) = −1 — porque ela começa quase plana no topo (aproveita bem lr_max), acelera a queda no meio e volta a ficar suave no fim. Exemplo com lr_max = 0.01, lr_min = 0.001 e T = 100 passos após o warmup:\nMATH: t =   0 (início)  →  cos(0)   = +1  →  0.001 + 0.5×0.009×(1 + 1) = 0.0100\nMATH: t =  50 (metade)  →  cos(π/2) =  0  →  0.001 + 0.5×0.009×(1 + 0) = 0.0055\nMATH: t = 100 (final)   →  cos(π)   = −1  →  0.001 + 0.5×0.009×(1 − 1) = 0.0010',
                'Comparando os 4 cronogramas mais usados na prática:',
                'Passo 1 — Constante: fácil quando você não sabe por quantas épocas vai treinar, mas usa o mesmo passo grande no início (instável) e no fim (oscila perto do mínimo).',
                'Passo 2 — Step Decay (escada): corta lr por 10× em épocas fixas (usado na ResNet-50: lr = 0.1 cortada em 30, 60 e 90). O trade-off é depender de adivinhar os momentos exatos do corte, o que pode gerar picos bruscos na Loss.',
                'Passo 3 — Cosine Annealing (cosseno sem warmup): já resolve a descida suave até lr_min sem exigir tuning de épocas, mas ainda larga em lr_max desde o passo 0.',
                'Passo 4 — Linear Warmup + Cosine Decay (padrão moderno): junta as duas ideias. Nos primeiros 1% a 5% dos passos (5% a 10% em fine-tuning), o Warmup protege o arranque; depois, o Cosine Decay guia o pouso até lr_min. Números reais publicados: Llama 3 (405B) usou pico 3e-4 com 2.000 passos de warmup até 3e-5; GPT-3 (175B) usou pico 6e-4; BERT (340M) usou pico 1e-4 com 10k passos de warmup.',
                'Limite e próximo passo: mesmo aplicando boas práticas de otimização, inicialização e schedules, redes neurais podem falhar em silêncio por bugs de shape, loss ou gradientes. Na Lição 1.12 montaremos um protocolo rápido de diagnóstico e debug.',
              ],
              guidedExample: {
                title: 'Estacionando um carro rápido: a velocidade ideal em cada fase',
                intro:
                  'Pense em pilotar um carro de corrida até uma vaga precisa: você aquece os pneus devagar na saída (Warmup), aproveita a velocidade máxima na reta (lr_max) e reduz suavemente perto da vaga (Cosine Decay). Alterne entre os 4 cronogramas abaixo:',
                interactiveDemo: 'lr-schedule-walkthrough',
                dictionary: [
                  't = Passo atual de treino  |  T = Total de passos planejados',
                  'lr_max = Taxa de pico atingida logo após o warmup',
                  'lr_min = Taxa mínima no final (normalmente 0 ou 10% de lr_max)',
                ],
                calculations: [],
              },
            },
            codeHighlight: [2, 3, 5, 6, 8, 9],
          },
        ],
      },
      {
        id: 'debugging',
        moduleId: 'module-1',
        number: '1.12',
        title: 'Diagnóstico e Debug de Redes Neurais',
        subtitle: 'Como encontrar bugs silenciosos, NaNs, Dead ReLUs e overfitting usando um protocolo sistemático.',
        duration: '6 min',
        visualizer: 'debugging',
        pytorchCode: [
          '# 1. Teste Overfit-One-Batch (60s, pega ~80% dos bugs!):',
          'x_b, y_b = next(iter(train_loader))  # pegue só 8 a 32 exemplos',
          'for step in range(200):',
          '    optimizer.zero_grad()',
          '    loss = criterion(model(x_b), y_b)',
          '    loss.backward()',
          '    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)',
          '    optimizer.step()',
          '# Se a loss não chegar perto de 0 aqui → bug no modelo, loss ou loop!',
        ],
        steps: [
          {
            id: 'dbg-1',
            title: 'Redes neurais falham em silêncio: como diagnosticar rápido',
            body: '',
            hideVisualizer: true,
            blocks: {
              context: [
                'Diferente de um programa comum que quebra com mensagem de erro quando algo está errado, uma rede neural com bug quase sempre continua rodando por horas sem reclamar — só devolve uma acurácia medíocre. Esquecer optimizer.zero_grad(), errar o tipo do label ou escolher uma lr 100× alta demais não gera exceção em Python.',
                'A solução é tratar o treinamento como investigação sistemática: antes de rodar um treino longo, validamos um lote minúsculo (teste Overfit-One-Batch) e monitoramos quatro sinais vitais — saúde da Loss, estatísticas de ativação, magnitude dos gradientes e gap entre treino e teste. Isso economiza horas de GPU e evita ajustar hiperparâmetros no escuro.',
              ],
              anatomyType: 'debugging',
              anatomyCaption:
                'Fluxo rápido de diagnóstico: primeiro valide com o teste Overfit-One-Batch (60 segundos); depois use o sintoma observado na Loss para ir direto à causa raiz e à correção.',
              equation: 'Checklist rápido: shape certo? → 1 batch chega a Loss ≈ 0? → grads ≠ 0 e ≠ NaN? → gap Treino/Teste?',
              theory: [
                'Antes mesmo de clicar em "Treinar" no dataset inteiro, siga o protocolo pré-treino de prevenção:',
                'Passo 1 — Valide dados e shapes: imprima 5 pares (entrada, label), confirme que os inputs têm média próxima de 0 e desvio padrão próximo de 1, confira o shape da saída em 1 forward pass e verifique se não há duplicatas vazando entre treino e teste.',
                'Passo 2 — Teste Overfit-One-Batch (60 segundos, captura ~80% dos bugs): pegue apenas 8 a 32 exemplos e treine por 200 passos. A Loss deve despencar perto de zero e a acurácia deve bater 100%. Se não conseguir decorar nem 16 exemplos, o problema está na arquitetura, na função de Loss ou no loop — nunca nos dados.',
                'Passo 3 — Monitore sinais vitais por camada: se a fração de zeros na ReLU passar de 50%, há neurônios mortos (Dead ReLU); se o gradiente médio cair abaixo de 1e-7, o sinal desapareceu (vanishing); se passar de 100, está prestes a explodir (exploding).',
                'Passo 4 — Separe erro de código de erro de generalização: Loss travada ou NaN é bug/otimização (cheque lr/10, lr, lr×10, zero_grad, clamping do log e clip_grad_norm). Loss ótima no treino e ruim no teste é overfitting (aplique Early Stopping, L2/AdamW, Dropout e mais dados).',
                'Limite e próximo passo: depois que o treino está saudável e validado, resta escolher como transformar a probabilidade final ŷ em uma decisão real considerando o custo diferente de cada tipo de erro — tema da Lição 1.13 (Limiar e Matriz de Confusão).',
              ],
              guidedExample: {
                title: 'Pronto-socorro de redes neurais: 4 diagnósticos reais',
                intro:
                  'Cada aba abaixo simula um "paciente" real que aparece todo dia em projetos de Deep Learning. Escolha o sintoma e siga as 4 etapas (Sintoma → Teste → Causa → Cura) para ver como a curva de Loss denuncia o problema:',
                interactiveDemo: 'debugging-walkthrough',
                dictionary: [
                  'Overfit-One-Batch = Teste de sanidade com 8–32 exemplos antes do treino completo',
                  'Gradient Clipping = Limita a norma dos gradientes (ex.: max_norm = 1.0) contra explosões',
                  'fraction_zero = Porcentagem de saídas exatamente zero em uma camada ReLU',
                ],
                calculations: [],
              },
            },
            codeHighlight: [2, 4, 5, 6, 7, 8],
          },
        ],
      },
      {
        id: 'threshold',
        moduleId: 'module-1',
        number: '1.13',
        title: 'Limiar de Decisão e Matriz de Confusão',
        subtitle:
          'Por que o corte fixo de 50% na saída Sigmoid pode custar caro e como equilibrar Precisão e Recall.',
        duration: '5 min',
        visualizer: 'generalization',
        pytorchCode: [
          '# Avaliar no conjunto de teste sem atualizar pesos',
          'with torch.no_grad():',
          '    probs = model(X_test)              # saída Sigmoid entre 0 e 1',
          '',
          '# O corte não precisa ser 0.50! Ajuste conforme o risco:',
          'preds = (probs >= threshold).int()     # ex.: 0.25 em triagem médica',
        ],
        steps: [
          {
            id: 'thr-1',
            title: 'Além da Acurácia: escolhendo o corte certo na Sigmoid',
            body: '',
            blocks: {
              context: [
                'Desde a Lição 1.3 usamos sempre 50% (0.50) como corte fixo para transformar a probabilidade ŷ da Sigmoid em Classe 1 ou Classe 0. Mas no mundo real nem todo erro tem o mesmo peso: deixar de detectar uma doença grave (Falso Negativo) é muito pior do que pedir um exame extra por precaução (Falso Positivo).',
                'Além disso, a Acurácia simples pode enganar em datasets desbalanceados: se apenas 1% das compras no cartão são fraude, um modelo preguiçoso que responde "não é fraude" para tudo acerta 99% — mas não pega uma única fraude! A Matriz de Confusão e o ajuste de Limiar (Threshold) resolvem isso separando cada tipo de acerto e erro.',
              ],
              anatomyType: 'generalization',
              anatomyCaption:
                'O limiar (corte preto) divide as probabilidades ŷ da Sigmoid em Classe 0 e Classe 1. Cada decisão cai em um dos 4 quadrantes da Matriz de Confusão: VP, FN, FP ou VN.',
              equation: 'Precisão = VP / (VP + FP)   |   Recall = VP / (VP + FN)   |   Classe 1 se ŷ ≥ limiar',
              theory: [
                'Relembrando a diferença entre as métricas que construímos até aqui: a Loss guia o treino continuamente; a Acurácia soma todos os acertos sem diferenciar erros; já a Matriz de Confusão abre os 4 resultados possíveis para cada previsão:',
                'Passo 1 — Verdadeiro Positivo (VP): era 1 e o modelo previu 1 (acerto importante!). Verdadeiro Negativo (VN): era 0 e previu 0 (acerto).',
                'Passo 2 — Falso Positivo (FP): era 0 e previu 1 (alarme falso — incômodo em filtro de spam, onde um e-mail importante vai para a lixeira).',
                'Passo 3 — Falso Negativo (FN): era 1 e previu 0 (omissão — perigoso em triagem médica ou detecção de fraude).',
                'Por isso medimos Precisão (entre os casos em que o modelo disparou alarme positivo, a fração que era realmente positiva) e Recall / Sensibilidade (entre todos os casos realmente positivos, a fração que o modelo conseguiu capturar). Baixar o limiar aumenta o Recall e reduz omissões, mas gera mais alarmes falsos (reduz a Precisão). O F1-Score resume o equilíbrio entre os dois.',
                'Limite e próximo passo: escolher o melhor limiar exige conhecer o custo real do seu problema (saúde, fraude ou spam). Agora você domina todas as peças do Módulo 1 — na Lição 1.14 reúna tudo ao vivo no Playground Completo.',
              ],
              guidedExample: {
                title: 'Triagem Médica: o preço de mover o corte (0.25 vs. 0.50 vs. 0.80)',
                intro:
                  'Abaixo temos 12 exames reais (6 positivos e 6 negativos), já ordenados pela probabilidade ŷ que a Sigmoid devolveu. Observe nos números como mover a linha de corte altera completamente a história clínica antes de testar o slider:',
                dictionary: [
                  'ŷ = Probabilidade de doença prevista pelo modelo (ex.: Paciente A = 94%, Paciente G = 43%)',
                  'Limiar (Threshold) = Corte mínimo para encaminhar o paciente para exame aprofundado',
                  'FN (Falso Negativo) = Doente liberado para casa como saudável (o erro mais grave aqui)',
                ],
                calculations: [],
                groups: [
                  {
                    heading: 'Comparando dois extremos no mesmo modelo',
                    description:
                      'O modelo treinado é exatamente o mesmo — apenas mudamos o limiar de decisão:',
                    cases: [
                      {
                        label: 'Limiar alto (0.80) — exige muita certeza',
                        formula: 'VP = 2, FP = 0  |  FN = 4, VN = 6  →  Precisão = 2/2 (100%)  |  Recall = 2/6 (33%)',
                        outcome: '4 doentes perdidos!',
                        outcomeTone: 'negative',
                        note: 'Nenhum alarme falso, mas o Paciente C (78%), E (62%), G (43%) e I (28%) foram liberados por engano.',
                      },
                      {
                        label: 'Limiar baixo (0.25) — triagem segura',
                        formula: 'VP = 6, FP = 3  |  FN = 0, VN = 3  →  Precisão = 6/9 (67%)  |  Recall = 6/6 (100%)',
                        outcome: 'Zero omissões (FN = 0)',
                        outcomeTone: 'positive',
                        note: 'Todos os 6 pacientes doentes são encaminhados, ao custo de 3 exames extras preventivos (FP).',
                      },
                    ],
                  },
                ],
              },
              simulatorBridge:
                'No simulador abaixo você move o limiar (Threshold) sobre os mesmos 12 exames:\n\n• Slider e presets (0.25, 0.50, 0.80): reposicionam a linha preta que divide Classe 1 (acima) e Classe 0 (abaixo) na tabela.\n• Matriz de Confusão 2×2 e barras: recalculam VP, FN, FP, VN, Acurácia, Precisão, Recall e F1 instantaneamente.\n\nComo explorar agora:\n\n• Clique em "Alta certeza (0.80)" e confira a Precisão em 100% contra o Recall em 33%.\n• Depois reduza o limiar até zerar os Falsos Negativos (FN = 0 e Recall = 100%) para completar a missão!',
            },
            mission: {
              id: 'mission-recall-100',
              objective: 'Ajuste o limiar (threshold) até zerar as omissões (FN = 0 e Recall = 100%).',
            },
            prediction: {
              question:
                'Em uma triagem médica onde perder um paciente doente (Falso Negativo) é grave, para qual lado mover o limiar da Sigmoid?',
              options: [
                'Subir o corte (ex.: de 0.50 para 0.85)',
                'Baixar o corte (ex.: de 0.50 para 0.25) para aumentar o Recall',
                'Manter sempre em 0.50, pois maximiza Recall',
              ],
              correctIndex: 1,
              explanation:
                'Baixar o corte captura mais casos positivos (Recall sobe e FN cai), ao custo de mais alarmes falsos (Falsos Positivos) para revisar.',
            },
            codeHighlight: [3, 6],
            preset: { threshold: 0.5 },
          },
        ],
      },
      {
        id: 'sandbox',
        moduleId: 'module-1',
        number: '1.14',
        title: 'Playground Completo: Treine sua Própria Rede',
        subtitle:
          'Laboratório final reunindo tudo o que você aprendeu: features, camadas, ativações, BCE, L1/L2 e Treino vs. Teste.',
        duration: 'Livre',
        visualizer: 'sandbox',
        pytorchCode: [
          'model = nn.Sequential(',
          '    nn.Linear(len(features), 4),',
          '    nn.Tanh(),',
          '    nn.Linear(4, 3),',
          '    nn.Tanh(),',
          '    nn.Linear(3, 1),',
          '    nn.Sigmoid(),',
          ')',
          'optimizer = torch.optim.SGD(model.parameters(), lr=lr, momentum=0.8, weight_decay=reg_rate)',
          'for epoch in range(200):',
          '    loss = F.binary_cross_entropy(model(X_train), y_train)',
          '    loss.backward(); optimizer.step(); optimizer.zero_grad()',
        ],
        steps: [
          {
            id: 's-1',
            title: 'Síntese do Módulo 1: monte e treine sua rede ao vivo',
            body: '',
            blocks: {
              context: [
                'Você chegou ao laboratório final do Módulo 1! Aqui não existe nenhum conceito novo — apenas todas as peças que você já dominou trabalhando juntas em tempo real no navegador: Perceptron (1.1), Ativações (1.2), MLP e shapes (1.3), Gradiente Descendente (1.4), Backpropagation (1.5), Binary Cross-Entropy (1.6), Engenharia de Features (1.7), Regularização e Treino/Teste (1.8), Otimizadores (1.9), Inicialização (1.10), LR Schedules (1.11), Debug (1.12) e Limiar/Matriz de Confusão (1.13).',
                'Seu objetivo agora é experimentar livremente: criar hipóteses, testar combinações difíceis como a dupla Espiral com ruído e observar no mapa 2D, nos mini-mapas de cada neurônio e nas curvas duplas de Loss como cada escolha altera o resultado.',
              ],
              anatomyType: 'sandbox',
              anatomyCaption:
                'As features escolhidas [k] alimentam a rede [k] → [H₁] → [H₂] → [1]. Cada neurônio exibe seu próprio mini-mapa de decisão e cada fio mostra o sinal e a força do peso atual.',
              equation: 'Shape: [k] → [H₁] → ... → [1]   |   Loss = BCE + Regularização (L1 ou L2)',
              theory: [
                'Dicas rápidas conectando cada botão do Playground à lição onde você aprendeu o conceito:',
                'Passo 1 — Entradas (features, Lição 1.7): x₁² e x₂² resolvem Círculos quase sozinhas; x₁·x₂ resolve XOR; sin(x₁) e sin(x₂) ajudam na Espiral.',
                'Passo 2 — Camadas ocultas e Ativação (Lições 1.2 e 1.3): controle quantas camadas e neurônios formam a rede e alterne entre Tanh, ReLU e Sigmoid.',
                'Passo 3 — Regularização L1 / L2, Treino vs. Teste e Otimização (Lições 1.8 a 1.12): observe os pontos de borda branca (Treino) vs. borda preta (Teste), ligue L1/L2 quando a curva vermelha tracejada começar a subir e note como o simulador usa SGD com Momentum e BCE nos bastidores.',
                'Próximos módulos: quando quiser ir além de pontos 2D tabulares, o mesmo motor de camadas + Backpropagation + AdamW evolui para imagens nos filtros deslizantes das CNNs (Módulo 2), texto em Embeddings (Módulo 3) e Self-Attention nos Transformers (Módulo 4).',
              ],
              guidedExample: {
                title: 'Três desafios sugeridos para consolidar o Módulo 1',
                intro:
                  'Escolha um dos desafios abaixo e acompanhe tanto os mini-mapas dentro dos neurônios quanto a diferença entre Loss de treino e Loss de teste:',
                dictionary: [
                  'Pontos com borda branca = Treino (vistos na atualização de pesos)',
                  'Pontos com borda preta = Teste (inéditos, usados para avaliar generalização)',
                  'Fios azuis = pesos positivos  |  Fios vermelhos = pesos negativos  |  Espessura = |w|',
                ],
                calculations: [],
                groups: [
                  {
                    heading: 'Combinações recomendadas para testar',
                    description:
                      'Reproduza estes cenários diretamente no Playground logo abaixo:',
                    cases: [
                      {
                        label: 'Desafio 1 · Círculos sem camada oculta',
                        formula: 'Ative x₁² e x₂²  |  0 camadas ocultas  →  Shape: [2] → [1]',
                        outcome: '≥ 95% no teste',
                        outcomeTone: 'positive',
                        note: 'Prova prática da Lição 1.7: boas features dispensam redes profundas.',
                      },
                      {
                        label: 'Desafio 2 · A dupla Espiral',
                        formula: 'Dataset Espiral  |  Ative sin(x₁), sin(x₂)  |  Camadas: [4] → [4]  |  Tanh',
                        outcome: 'Fronteira entrelaçada',
                        outcomeTone: 'positive',
                        note: 'Passe o mouse nos neurônios ocultos para ver como ondas simples se combinam.',
                      },
                      {
                        label: 'Desafio 3 · Overfitting vs. Regularização L2',
                        formula: 'Ruído 35%  |  Camadas: [6] → [6]  |  Sem reg. → ligue L2 (λ = 0.02)',
                        outcome: 'Curva de teste cai',
                        outcomeTone: 'neutral',
                        note: 'Veja os fios grossos afinarem e a fronteira ficar mais limpa e geral.',
                      },
                    ],
                  },
                ],
              },
              simulatorBridge:
                'Todos os controles do Playground abaixo correspondem a um conceito já visto no Módulo 1:\n\n• Dataset (Círculos, XOR, Espiral, Diagonal) ou clique direto no plano 2D para criar seus próprios pontos.\n• Entradas (features), Camadas ocultas (+ / −), Ativação, Learning rate (η), Regularização (L1/L2) e taxa λ.\n• Ruído e Treino / Teste: testam generalização real com curvas separadas.\n• Discretizar e Copiar link: alternam entre probabilidade suave e corte seco, e salvam seu experimento na URL.\n\nComo explorar agora:\n\n• Aperte "Treinar" no dataset Círculos até atingir ≥ 92% de acurácia no Teste para concluir a missão final.\n• Depois clique em "Espiral", ative sin(x₁) e sin(x₂) e explore livremente!',
            },
            mission: {
              id: 'mission-sandbox-95',
              objective: 'Treine a rede até atingir ≥ 92% de acurácia nos dados inéditos de Teste.',
            },
            codeHighlight: [1, 2, 3, 4, 5, 9, 10, 11, 12],
            preset: { dataset: 'circles' },
          },
        ],
      },
    ],
  },
  {
    id: 'module-2',
    number: 2,
    title: 'Visão Computacional (CNNs)',
    description:
      'Como filtros deslizantes extraem bordas, texturas e objetos de imagens sem explodir a quantidade de parâmetros — da imagem RGB até blocos residuais (ResNet) e um laboratório ao vivo.',
    status: 'available',
    topics: [
      'Tensores RGB',
      'Convolução 2D',
      'Padding & Stride',
      'Campo Receptivo',
      'MaxPool & Softmax',
      'LeNet → VGG',
      'ResNet',
      'Lab CNN 8×8',
    ],
    lessons: MODULE_2_LESSONS,
  },
  {
    id: 'module-3',
    number: 3,
    title: 'Sequências & Embeddings',
    description:
      'Como texto cru vira tokens BPE, embeddings densos e geometria semântica — e como RNNs e LSTMs carregam memória antes dos Transformers.',
    status: 'available',
    topics: [
      'Tokenização BPE',
      'Embeddings 3D',
      'Cosseno & Word2Vec',
      'Positional Encoding',
      'RNNs',
      'LSTMs',
      'Lab Tiktokenizer',
    ],
    lessons: MODULE_3_LESSONS,
  },
  {
    id: 'module-4',
    number: 4,
    title: 'Attention & Transformers',
    description:
      'A arquitetura que revolucionou a IA: Self-Attention, Queries/Keys/Values (Q, K, V), Multi-Head Attention, Máscara Causal, o Bloco Transformer completo e um laboratório ao vivo.',
    status: 'available',
    topics: [
      'Self-Attention',
      'Q, K & V (3D)',
      'Multi-Head & Causal',
      'Bloco Transformer',
      'Lab Attention',
    ],
    lessons: MODULE_4_LESSONS,
  },
  {
    id: 'module-5',
    number: 5,
    volume: 1,
    title: 'Do Bloco Transformer ao LLM Real',
    description:
      'Como transformar um bloco Transformer em um LLM prático: amostragem (Temperatura, Top-k, Top-p), KV Cache, Fine-Tuning eficiente com LoRA, Quantização e RAG.',
    status: 'available',
    topics: ['Amostragem', 'KV Cache', 'LoRA', 'Quantização', 'RAG & Contexto'],
    lessons: MODULE_5_LESSONS,
  },
  // =========================================================================
  // Vol. II — Engenharia de Sistemas de IA (Módulos 6 a 9)
  // =========================================================================
  {
    id: 'module-6',
    number: 6,
    volume: 2,
    title: 'RAG Avançado & Busca Híbrida',
    description:
      'Fecha as lacunas do RAG ingênuo e mostra como sistemas reais recuperam informação com confiabilidade: BM25, RRF híbrido, chunking avançado, reranking e avaliação.',
    status: 'coming-soon',
    topics: [
      'BM25 vs. Vetorial',
      'Busca Híbrida & RRF (slider α)',
      'Chunking Fixo / Recursivo / Semântico',
      'Reranking (Bi-encoder vs. Cross-encoder)',
      'Avaliação (Recall@k, MRR, Faithfulness)',
    ],
    lessons: [],
  },
  {
    id: 'module-7',
    number: 7,
    volume: 2,
    title: 'Agentes & Sistemas Multi-Agentes',
    description:
      'Desmistifica agentes mostrando o loop determinístico por baixo de qualquer framework: Tool Calling + MCP, ReAct, memória, padrões multi-agente e segurança.',
    status: 'coming-soon',
    topics: [
      'Tool Calling, Structured Outputs & MCP',
      'Loop ReAct (Reason → Act → Observe)',
      'Memória de Curto/Longo Prazo & Estado',
      'Orquestração Multi-Agente',
      'Prompt Injection, Sandboxing & HITL',
    ],
    lessons: [],
  },
  {
    id: 'module-8',
    number: 8,
    volume: 2,
    title: 'Evals, Observabilidade & Confiabilidade',
    description:
      'Fecha o ciclo de engenharia respondendo se uma mudança melhorou ou quebrou o sistema: testes determinísticos, LLM-as-a-Judge, golden datasets e tracing p50/p95/p99.',
    status: 'coming-soon',
    topics: [
      'Testes Determinísticos vs. LLM-as-a-Judge',
      'Golden Datasets & Regressão',
      'Tracing de Latência e Custo (p50/p95/p99)',
    ],
    lessons: [],
  },
  {
    id: 'module-9',
    number: 9,
    volume: 2,
    title: 'Inferência, Eficiência & Produção (AI Systems)',
    description:
      'Traduz a matemática de Transformers para restrições reais de GPU e latência: Prefill vs. Decode, GQA, FlashAttention, MoE, Speculative Decoding e Continuous Batching.',
    status: 'coming-soon',
    topics: [
      'Prefill vs. Decode (TTFT & TPOT)',
      'GQA, MQA, FlashAttention & MoE',
      'Speculative Decoding & Prefix Caching',
      'Continuous Batching',
      'Orçamento de Contexto & Custos',
    ],
    lessons: [],
  },
  // =========================================================================
  // Vol. III — Fronteira & Pesquisa (Módulos 10 a 12)
  // =========================================================================
  {
    id: 'module-10',
    number: 10,
    volume: 3,
    title: 'Modelos Multimodais & Generativos Não-Autoregressivos',
    description:
      'Além do texto autoregressivo: Vision Transformers (ViT) e CLIP, espaço latente com VAEs, Difusão e Flow Matching (DiT) e solvers numéricos (Euler vs. Runge-Kutta).',
    status: 'coming-soon',
    topics: [
      'Vision Transformers (ViT) & CLIP',
      'VAEs & Espaço Latente',
      'Difusão & Flow Matching (DiT)',
      'Solvers Numéricos (Euler vs. RK)',
    ],
    lessons: [],
  },
  {
    id: 'module-11',
    number: 11,
    volume: 3,
    title: 'Aprendizado por Reforço (RL Clássico)',
    description:
      'A base matemática de decisão sequencial que fundamenta o alinhamento moderno: MDP, Bellman, exploração vs. explotação (ε-greedy) e DQN vs. PPO.',
    status: 'coming-soon',
    topics: [
      'MDP, Bellman & ε-greedy (Gridworld)',
      'DQN vs. PPO (Clipped Objective)',
    ],
    lessons: [],
  },
  {
    id: 'module-12',
    number: 12,
    volume: 3,
    title: 'Pós-Treinamento, Alinhamento & Raciocínio',
    description:
      'Como um modelo base vira um assistente confiável capaz de raciocinar passo a passo: RLHF vs. DPO, GRPO com Test-Time Compute e Reward Hacking / Sycophancy.',
    status: 'coming-soon',
    topics: [
      'RLHF vs. DPO',
      'GRPO & Test-Time Compute',
      'Reward Hacking & Sycophancy',
    ],
    lessons: [],
  },
];

export function getAllLessons() {
  return CURRICULUM.flatMap((m) => m.lessons);
}

export function getLessonById(id: string) {
  return getAllLessons().find((l) => l.id === id);
}
