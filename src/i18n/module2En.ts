import type { ModuleStepsOverrideMap } from './module5En';

export const MODULE_2_EN: ModuleStepsOverrideMap = {
  'image-tensors': {
    'img-1': {
      title: 'Before seeing shapes, a network sees numbers',
      blocks: {
        context: [
          'In Module 1 our inputs were short lists of numbers (such as x₁ and x₂, shape [2]). In computer vision the input is an entire photograph — yet neural networks still only accept numbers arranged in tensors (multidimensional arrays).',
          'A pixel is not a magic colored square: it is a numeric light intensity sample from a camera sensor. The biggest practical bug here happens silently: different libraries store images in different scales and axis orders (HWC vs. CHW, uint8 0–255 vs. float32 0–1, RGB vs. BGR). Passing the wrong layout raises no Python exception — it quietly drops accuracy by several points.',
        ],
        anatomyCaption:
          'Click "Decompor cubo (CHW)" above to watch the 3D HWC [4, 4, 3] cube unfold into 3 independent RGB matrices — the exact layout ToTensor() produces for PyTorch.',
        equation: 'Shape: [H, W, 3] (uint8)   →   [3, H, W] (float32)   →   [N, 3, H, W]   |   x_norm = (x/255 − μ) / σ',
        theory: [
          'Recalling healthy input scaling (Lessons 1.10 & 1.12): neural networks train best when inputs are centered near 0 with standard deviation near 1. Here H is height, W is width, C = 3 are RGB color channels, N is batch size, μ is channel mean, and σ is channel std.',
          'Step 1 — Why 3 channels (RGB): each pixel stores 3 integers from 0 (no light) to 255 (max light). Even a small 224 × 224 × 3 photo holds 150,528 numbers!',
          'Step 2 — uint8 → float32 [0, 1]: feeding raw 255 into weights initialized near 0 causes huge products and unstable training. Dividing by 255 scales everything into [0, 1].',
          'Step 3 — Standardization with μ and σ (e.g., ImageNet):\nMATH: Pixel R = 255  →  255 / 255 = 1.00  →  (1.00 − 0.485) / 0.229 = +2.25\nMATH: Pixel R =  20  →   20 / 255 = 0.08  →  (0.08 − 0.485) / 0.229 = −1.77',
          'Step 4 — HWC vs. CHW: PNG/JPEG files and PIL/OpenCV return [Height, Width, Channels] (HWC). PyTorch Conv2d requires [Channels, Height, Width] (CHW), with batch N in front ([N, C, H, W]).',
          'Limit and next step: connecting 150,528 pixels directly to a Module 1 MLP explodes parameter count — in Lesson 2.2 we solve this with 2D Convolution.',
        ],
        guidedExample: {
          title: 'Inspecting a 4×4 RGB thumbnail all the way to a PyTorch tensor',
          intro:
            'Below is a 4×4 image transitioning from red (left) to blue (right). Step through all 4 stages and toggle uint8, ÷ 255, Standardized, and HWC/CHW layouts:',
          dictionary: [
            'R, G, B = Red, Green, and Blue light intensity channels (0 to 255)',
            'HWC = [Height, Width, Channels] (PIL, OpenCV, Matplotlib)',
            'CHW = [Channels, Height, Width] (PyTorch nn.Conv2d default)',
            'N = Number of images processed together in one batch',
          ],
        },
      },
    },
  },
  conv2d: {
    'c2d-1': {
      title: 'Why a standard MLP fails on images (and how a sliding kernel fixes it)',
      blocks: {
        context: [
          'A standard MLP (Lesson 1.3) does not understand 2D grids or 3D cubes: every neuron expects a flat list [x₁, …, xₙ]. Feeding a 224×224×3 photo forces us to flatten it into 150,528 inputs.',
          'That causes a parameter explosion: 1,000 dense neurons need 1,000 × 150,528 = 150.5 million weights in the very first layer — and destroy spatial geometry so a cat on the left and a cat on the right use completely separate weights.',
          '2D Convolution solves this with two simple ideas: locality (each neuron inspects a small neighborhood, e.g., 3×3) and weight sharing (the same small kernel slides across the entire image). That drops 150.5M weights down to 896 weights and reuses learned detectors everywhere.',
        ],
        anatomyCaption:
          'A 3×3 kernel (just 9 shared weights) slides across the 5×5 image multiplying pixel × weight and summing (+ bias) to fill each cell of the 3×3 output feature map.',
        equation: 'Y[i, j] = Σ_u Σ_v X[i+u, j+v] · K[u, v] + b   |   Equivariance: f(t(x)) = t(f(x))',
        theory: [
          'A 2D Convolution is literally a miniature Perceptron (z = Σ wᵢ·xᵢ + b) sliding across every window of the image reusing the exact same weights K[u, v].',
          'Two key geometric properties (UDL Book, Ch. 10):\n• Translation equivariance — f(t(x)) = t(f(x)): shift an object 5 pixels right in the input, and its activation shifts 5 pixels right in the output.\n• Translation invariance — f(t(x)) = f(x): the classification goal ("there is a cat anywhere in the photo"), built progressively with pooling (Lesson 2.5).',
          'Parameter cost on a 224 × 224 × 3 RGB photo:\nMATH: 1 dense neuron (MLP)     = 150,528 weights\nMATH: 1,000 neurons (MLP)      = 150,528,000 weights\nMATH: 1 Conv2d 3×3 RGB filter  = (3 × 3 × 3) + 1 bias = 28 weights\nMATH: 32 Conv2d 3×3 filters    = 32 × 28 = 896 weights',
          'Limit and next step: below, the 5×5 image shrinks to 3×3 because we did not treat borders. In Lesson 2.3 we control exact output size with Padding, Stride, and Dilation.',
        ],
        guidedExample: {
          title: 'Sliding a 3×3 kernel across a 5×5 image',
          intro:
            'Step through the element-wise products of a Vertical Edge kernel on a black/white image, then switch to Horizontal Edge to see why it outputs zero:',
          dictionary: [
            'Pixel 0 = Black (dark)  |  Pixel 1 = White (bright)',
            'Kernel (+1, 0, −1) = Subtracts right from left to detect vertical transitions',
            'Feature map = Output grid lighting up wherever the pattern appears',
          ],
        },
      },
      prediction: {
        question:
          'Why does a sliding 3×3 kernel (Conv2D) use far fewer parameters than connecting every pixel to an MLP?',
        options: [
          'Because it ignores half of the image colors',
          'Because it shares the exact same 9 weights across every position in the image',
          'Because it only inspects the outer border',
        ],
        correctIndex: 1,
        explanation:
          'Weight sharing exploits visual locality: a vertical edge detector useful on the left is equally useful on the right.',
      },
    },
  },
  'conv-arithmetic': {
    'ca-1': {
      title: 'Controlling shrinkage and filter reach',
      blocks: {
        context: [
          'In Lesson 2.2 a 5×5 image shrank to 3×3 after one 3×3 filter. Stacking layers without protection shrinks small images to nothing and under-uses border pixels.',
          'Convolution arithmetic gives three independent knobs to control [N, C, H, W]: Padding (P) adds border zeros to preserve size; Stride (S) increases step size to downsample deliberately; Dilation (D) spaces kernel weights apart to widen reach with zero extra parameters.',
        ],
        anatomyCaption:
          'Visual signature of each knob: Padding (left) adds a dashed frame of zeros; Stride (center) spaces windows apart; Dilation (right) spreads the 9 weights across a 5×5 area.',
        equation: "k' = K + (K − 1)(D − 1)   |   H_out = ⌊(H + 2P − k') / S⌋ + 1",
        theory: [
          'From conv_arithmetic (Dumoulin & Visin), this formula predicts exact output height/width from 5 integers: H, K, P, S, and D:\nMATH: H + 2P        →  total size after adding P zeros on each side\nMATH: (H + 2P) − k\' →  remaining room to slide after the 1st position\nMATH: ÷ S  and ⌊…⌋  →  how many full jumps of size S fit\nMATH: + 1           →  adds the initial 1st position',
          'Step 1 — Padding (P): P = (K − 1) / 2 ("same padding") preserves H_out = H with S = 1, D = 1 — used throughout VGG and ResNet.\nVISUAL3D:padding',
          'Step 2 — Stride (S): S = 2 halves height and width (~4× smaller H×W area) to save memory across deeper stages.\nVISUAL3D:stride',
          'Step 3 — Dilation (D): inserts D − 1 gaps between weights so a 3×3 kernel (9 weights) covers an effective 5×5 area — essential for segmentation and audio.\nVISUAL3D:dilation',
          'Four classic cases by hand (H = 32, K = 3):\nMATH: Valid    (P=0, S=1, D=1) → 30\nMATH: Same     (P=1, S=1, D=1) → 32\nMATH: Stride 2 (P=1, S=2, D=1) → 16\nMATH: Dilated  (P=2, S=1, D=2) → 32',
        ],
        guidedExample: {
          title: 'Visual Padding, Stride & Dilation calculator (7×7 input)',
          intro:
            'Explore the 4 stages and toggle K, P, S, and D below to watch border zeros, dilation spacing, and exact output dimensions update live:',
          dictionary: [
            'K = Kernel width/height (3 or 5)',
            'P = Zero-padding layers on each side (0, 1, or 2)',
            'S = Jump size between consecutive windows (1 or 2)',
            'D = Spacing between kernel weights (D = 1 normal; D = 2 skips 1 pixel)',
          ],
        },
      },
      prediction: {
        question:
          'Applying a 3×3 kernel with padding = 1 and stride = 1 to a 7×7 input, what is the output size?',
        options: ['5×5 (shrinks by 2)', '7×7 (same size)', '9×9 (grows by 2)'],
        correctIndex: 1,
        explanation:
          'floor((7 + 2·1 − 3) / 1) + 1 = 7. Same padding exactly offsets the border lost by a 3×3 kernel.',
      },
    },
  },
  'receptive-field': {
    'rf-1': {
      title: 'From local edges to whole objects with fewer parameters',
      blocks: {
        context: [
          'A single 3×3 filter detects one simple pattern. Recognizing eyes, wheels, or faces requires dozens of parallel filters (channels) and deeper layers seeing larger regions of the original photo.',
          'That region of the original image influencing one deep neuron is the Receptive Field (CS231n). VGG’s key insight: stacking three 3×3 filters reaches the same 7×7 receptive field as one 7×7 filter with 45% fewer parameters and 3× more ReLU non-linearities.',
        ],
        anatomyCaption:
          'Stacking three 3×3 convolutions (each with ReLU) grows the receptive field from 3×3 → 5×5 → 7×7 while cutting nearly half the weights.',
        equation: 'Shape: [N, C_in, H, W]  →  [N, C_out, H\', W\']   |   Params = C_out · (K² · C_in + 1)',
        theory: [
          'Step 1 — Growing receptive field: layer 1 sees 3×3, layer 2 sees 5×5, layer 3 sees 7×7.',
          'Step 2 — 3× Conv 3×3 vs. 1× Conv 7×7 (C_in = C_out = 64):\nMATH: 3 layers 3×3 → 110,592 weights (3 ReLUs)\nMATH: 1 layer  7×7 → 200,704 weights (1 ReLU)\nMATH: Savings      → 45% fewer parameters and stronger non-linearity!',
          'Step 3 — 1×1 Convolution: mixes channels at each pixel without touching H×W, widely used to compress channels (e.g., 256 → 64) before heavier layers.',
        ],
        guidedExample: {
          title: 'Stacking 3×3 filters vs. one 7×7 filter',
          intro:
            'Watch the receptive field expand across the 7×7 input as you step through 3 layers and compare parameter bars:',
          dictionary: [
            'C_in, C_out = Input and output channel counts (filters)',
            'RF = Receptive Field (input area seen by 1 neuron at the current layer)',
            'Conv 1×1 = Channel mixer at the same pixel (depth compression/expansion)',
          ],
        },
      },
    },
  },
  'pooling-softmax': {
    'ps-1': {
      title: 'Bridging 2D feature maps to multiclass classification',
      blocks: {
        context: [
          'After several convolutions we have a [C, H, W] volume — great for locating textures, but not yet a class probability ("cat 78%, dog 18%, car 4%").',
          'Three simple pieces close the loop (CNN Explainer style): Max Pooling shrinks 2×2 blocks keeping the strongest signal (adding local invariance with zero weights), Flatten stretches [C, H, W] into a 1D vector, and Softmax generalizes Sigmoid to K classes summing to 100%.',
        ],
        anatomyCaption:
          'The 4×4 map shrinks to 2×2 via MaxPool, flattens into 1D, gets scored by a Linear head (logits), and normalizes via Softmax into probabilities summing to 100%.',
        equation: 'Shape: [N, C, H, W] → [N, C, H/2, W/2] → [N, D] → [N, K]   |   Softmax(zᵢ) = e^{zᵢ} / Σⱼ e^{zⱼ}',
        theory: [
          'Step 1 — MaxPool 2×2 (stride 2): keeps the max in each 2×2 block, cutting H×W by 75% with zero trainable weights.',
          'Step 2 — Flatten: unfolds [C, H, W] into a single 1D vector for the Linear head.',
          'Step 3 — Logits & Softmax:\nMATH: logits = [3.2, 1.4, −0.5]\nMATH: probs  = [84.0%, 13.9%, 2.1%] (always positive, always sums to 100%)',
        ],
        guidedExample: {
          title: 'From 4×4 feature map to final decision (MaxPool → Flatten → Softmax)',
          intro:
            'Watch the 4 colored quadrants travel through MaxPool and Flatten into Softmax probability bars:',
          dictionary: [
            'MaxPool 2×2 = Picks the max value in each 2×2 block (0 params)',
            'Flatten = Reshapes [C, H, W] into a 1D vector for Linear',
            'Logit = Raw score before probability normalization',
            'Softmax = Turns K logits into K probabilities summing to 100%',
          ],
        },
      },
    },
  },
  'cnn-arch': {
    'arch-1': {
      title: 'The classic vision recipe — and where it hit a wall',
      blocks: {
        context: [
          'Between 1998 and 2014 computer vision converged on a simple recipe: halve height and width while doubling channels at each stage (LeNet-5 60K → AlexNet 60M → VGG-16 138M).',
          'In 2015 researchers hit a surprise: stacking 32 plain VGG-style layers made BOTH test error AND training error worse — the degradation problem.',
        ],
        anatomyCaption:
          'Scale timeline in computer vision: depth drove breakthroughs up to ~20 layers, where plain-network optimization broke down.',
        equation: 'Classic pattern:  H, W ÷ 2   and   C × 2   (e.g., [64, 112, 112] → [128, 56, 56] → [256, 28, 28])',
        theory: [
          'Overfitting vs. Degradation: in overfitting, training error drops near zero while test error rises. In degradation, even TRAINING error worsens in deeper plain nets!',
          'Step 1 — LeNet-5 (1998): ~60K params, 5×5 convs, commercial check digit reader.',
          'Step 2 — AlexNet (2012): ~60M params, ReLU + Dropout + GPUs, kicked off modern Deep Learning.',
          'Step 3 — VGG-16 (2014): ~138M params, clean 3×3 stacks doubling channels after each MaxPool.',
          'Step 4 — Degradation (VGG-32+): multiplying gradients across 30+ plain layers makes learning even an identity mapping hard — solved by ResNet in Lesson 2.7.',
        ],
        guidedExample: {
          title: 'Shape and scale evolution: LeNet-5 → VGG-32',
          intro:
            'Step through the 4 architectures below to compare parameter growth, spatial downsampling, and where plain networks fail:',
          dictionary: [
            'MNIST = Classic handwritten digits 0–9 dataset',
            'ImageNet = 1.2M color photos across 1,000 classes',
            'Degradation = Worse training error as depth grows (not overfitting)',
          ],
        },
      },
    },
  },
  resnet: {
    'res-1': {
      title: 'The single line of code that changed all of modern Deep Learning',
      blocks: {
        context: [
          'In Lesson 2.6 plain networks past 20 layers degraded because learning an identity mapping through stacked convolutions and ReLUs is surprisingly hard for Gradient Descent.',
          'In 2015, He et al. (ResNet) added the input x directly to the block output: y = F(x) + x. Now any unneeded block can simply push F(x) → 0, unlocking stable 50-, 152-, and 1,000-layer networks — and later enabling Transformers and LLMs.',
        ],
        anatomyCaption:
          'In a ResNet BasicBlock, the main branch learns only residual F(x) while the green shortcut carries x straight to (+), giving gradients an unobstructed highway.',
        equation: 'y = F(x) + x   |   Backprop:  ∂y / ∂x = ∂F / ∂x + 1',
        theory: [
          'Step 1 — Learning the residual is easier: if identity is optimal, pushing weights toward F(x) = 0 gives y = x for free.',
          'Step 2 — The gradient highway (+ 1):\nMATH: y = F(x) + x   →   ∂y / ∂x = ∂F(x)/∂x + 1\nEven when ∂F/∂x ≈ 0, gradients still flow back through +1!',
          'Step 3 — Critical shape rule: h and skip(x) must share the exact same [N, C, H, W]. When stride = 2 or channels change, the shortcut uses a 1×1 Conv + BatchNorm.',
        ],
        guidedExample: {
          title: 'Why the "+ x" shortcut saves gradients across 30 layers',
          intro:
            'Toggle between "Rede Plana" and "ResNet (+ x)" and watch gradient bars travel back from layer 30 to layer 1:',
          dictionary: [
            'x = Block input tensor ([N, C, H, W])',
            'F(x) = Main branch (two 3×3 convs + BatchNorm + ReLU)',
            'BN = BatchNorm stabilizing mini-batch activations',
            'Skip connection = Shortcut adding x directly to F(x)',
          ],
        },
      },
      prediction: {
        question:
          'In residual block y = F(x) + x, what guarantees gradients can cross 30 layers without vanishing?',
        options: [
          'The derivative of + x is exactly 1, creating a direct gradient highway',
          'ResNet replaces all convolutions with MaxPool',
          'It automatically multiplies the Learning Rate by 30×',
        ],
        correctIndex: 0,
        explanation:
          'Because ∂(F(x) + x)/∂x = F\'(x) + 1, the +1 term carries gradient straight back to early layers even when F\'(x) is tiny.',
      },
    },
  },
  'transfer-learning': {
    'tl-1': {
      title: 'Reusing what a network already learned on millions of images',
      blocks: {
        context: [
          'Training an 11M-parameter ResNet from scratch needs hundreds of thousands of labeled images. With only 200 photos (e.g., medical scans), training from scratch memorizes background noise and overfits badly.',
          'Transfer Learning reuses a pre-trained ImageNet backbone: early layers already detect universal edges and textures, so we freeze them (requires_grad = False) and train only a new linear head for your classes.',
        ],
        anatomyCaption:
          'Pre-trained ResNet backbone blocks stay frozen as feature extractors; only the new linear head [512 → K] receives gradients.',
        equation: 'Shape: [3, 224, 224] → Frozen backbone [512] → Linear [K]',
        theory: [
          'Three classic regimes based on dataset size:\n• From scratch (100% trainable): only when you have tens of thousands of images.\n• Feature Extraction (frozen backbone, <0.1% trainable): best for small datasets (e.g., 200 photos).\n• Partial Fine-Tuning (last block + head): great for medium/large datasets with a 10× smaller LR.',
        ],
        guidedExample: {
          title: 'Comparing all 3 regimes on ResNet-18 (200 vs. 50,000 photos)',
          intro:
            'Switch regimes and dataset sizes below to inspect trainable weights and validation accuracy:',
          dictionary: [
            'Backbone = Pre-trained convolutional blocks (Conv 1–4)',
            'Head = Final Linear [512 → K] layer for your classes',
            'requires_grad = False stops Backprop from modifying frozen weights',
          ],
        },
      },
      prediction: {
        question:
          'With only 200 labeled medical scan photos, which strategy has the LOWEST risk of overfitting?',
        options: [
          'Training all 11M ResNet-18 weights from scratch',
          'Freezing the pre-trained backbone and training only the new final layer (Feature Extraction)',
          'Increasing depth to 152 layers',
        ],
        correctIndex: 1,
        explanation:
          'Freezing the backbone drops trainable parameters from 11M to ~1k, preventing the network from memorizing noise.',
      },
    },
  },
  'cnn-lab': {
    'clab-1': {
      title: 'Module 2 synthesis: experiment with real kernels live',
      blocks: {
        context: [
          'Every piece of Module 2 runs live in the browser below: 8×8 image matrix (2.1), sliding 3×3 kernel (2.2), shape arithmetic 8×8 → 6×6 → 3×3 (2.3), ReLU (1.2), and MaxPool 2×2 (2.5).',
        ],
        anatomyCaption:
          'Exact simulator pipeline: 8×8 input → 3×3 kernel (6×6) → optional ReLU → MaxPool 2×2 (3×3).',
        equation: 'Shape: [1, 1, 8, 8]  →  Conv 3×3  →  [1, 1, 6, 6]  →  MaxPool 2×2  →  [1, 1, 3, 3]',
        theory: [
          'Quick lab guide:\n• Grid 1 (8×8 Input): click pixels or pick presets (including MNIST digits 7 and 3).\n• Grid 2 (Editable 3×3 Kernel): pick classic edge/blur filters or type your own weights.\n• Grid 3 (6×6 Output): hover any cell to highlight its exact 3×3 input window.\n• Grid 4 (3×3 MaxPool): condenses each 2×2 block to its strongest response.',
        ],
        guidedExample: {
          title: 'Three quick experiments inspired by CNN Explainer',
          intro: 'Try these patterns before drawing freely below:',
          dictionary: [
            'Strong blue = High positive response to the kernel pattern',
            'Strong red = High negative response (opposite edge direction)',
            'ReLU ON = Zeroes all negative (red) responses',
          ],
        },
        simulatorBridge:
          'Use the lab below: select "Quadrado", apply "Borda Vertical" (or "Sobel X") with ReLU ON and MaxPool 2×2 ON to complete the mission.',
      },
      mission: {
        objective: 'Apply Vertical Edge (or Sobel X) with ReLU and MaxPool 2×2 active to detect a strong edge.',
      },
    },
  },
};
