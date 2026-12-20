import type { ModuleStepsOverrideMap } from './module5En';

export const MODULE_1_EN: ModuleStepsOverrideMap = {
  perceptron: {
    'p-1': {
      title: 'How an artificial neuron makes a decision',
      blocks: {
        context: [
          'Every neural network — from classic image classifiers to modern LLMs — starts from one simple building block: the Perceptron. Before writing if/else rules by hand for every edge case, we want a mathematical unit that weighs numerical evidence and outputs a binary decision (0 or 1).',
          'A single Perceptron multiplies each input xᵢ by a learned importance weight wᵢ, adds a bias b (strictness threshold), and checks whether the sum crosses zero. Its trade-off is geometric: it can only draw a single straight line (hyperplane) to separate classes.',
        ],
        anatomyCaption:
          'Inputs x₁ and x₂ are multiplied by weights w₁ and w₂, summed with bias b into raw score z, and passed through a step rule to decide 0 or 1.',
        equation: 'z = w₁·x₁ + w₂·x₂ + b   |   ŷ = 1 if z ≥ 0 else 0',
        theory: [
          'Each symbol plays a distinct role:\n• Inputs (x₁, x₂): real-world measurements (e.g., 0 = absent, 1 = present).\n• Weights (w₁, w₂): learned importance of each evidence; geometrically they tilt the separating line.\n• Bias (b): learned offset controlling how strict the neuron is; geometrically it shifts the line without tilting it.',
        ],
        guidedExample: {
          title: 'Worked example: deciding whether to go out (OR gate)',
          intro:
            'Step through the Perceptron decision rule on concrete (x₁, x₂) pairs to see how weights and bias separate the plane:',
          dictionary: [
            'w₁, w₂ = Learned importance of each input',
            'b = Bias (negative = stricter; positive = more permissive)',
            'z ≥ 0 → class 1 (blue)  |  z < 0 → class 0 (terracotta)',
          ],
        },
        simulatorBridge:
          'In the simulator below, drag w₁, w₂, and b to watch the straight decision boundary tilt and shift in real time across the 2D plane.',
      },
    },
    'p-2': {
      title: 'Mission: Solve the AND scenario (2FA Authentication)',
      blocks: {
        context: [
          'In 2-Factor Authentication (AND gate), access is granted (1) ONLY when BOTH password (x₁ = 1) AND SMS code (x₂ = 1) are valid.',
          'Adjust w₁, w₂, and b in the simulator below so the straight line isolates (1, 1) on the blue side and keeps (0, 0), (1, 0), and (0, 1) on the terracotta side.',
        ],
        equation: 'AND: z ≥ 0 only when x₁ = 1 AND x₂ = 1',
      },
      mission: {
        objective: 'Reach 100% accuracy (4/4) on the AND gate by tuning w₁, w₂, and b.',
      },
    },
    'p-3': {
      title: 'Where the Perceptron breaks: the XOR wall',
      blocks: {
        context: [
          'In the XOR gate, output is 1 when inputs are DIFFERENT — (1, 0) and (0, 1) — and 0 when they are EQUAL — (0, 0) and (1, 1).',
          'No matter how you rotate or shift a single straight line, you can never separate opposite corners of a square. A single Perceptron is mathematically stuck at 75% (3/4) — proving why we need non-linear activations and hidden layers (Lessons 1.2 & 1.3).',
        ],
        equation: 'XOR is not linearly separable → max 75% accuracy with 1 line',
      },
    },
  },
  activation: {
    'a-1': {
      title: 'What an activation function is (without mystery)',
      blocks: {
        context: [
          'If we stack two linear layers without an activation function, W₂(W₁·x + b₁) + b₂ collapses algebraically into one single linear layer. Stacking 100 linear layers still draws only one straight line.',
          'Activation functions (ReLU, Sigmoid, Tanh) inject non-linearity after each neuron so stacked layers can bend space and solve problems like XOR.',
        ],
        anatomyCaption:
          'Raw score z passes through a non-linear filter f(z) before leaving the neuron: ReLU zeroes negatives, Sigmoid maps to (0, 1), Tanh maps to (−1, +1).',
        equation: 'ReLU(z) = max(0, z)   |   σ(z) = 1 / (1 + e⁻ᶻ)   |   tanh(z) ∈ (−1, +1)',
        theory: [
          '• ReLU: default in hidden layers — fast, sparse, and avoids positive saturation.\n• Sigmoid: squashes any real number into (0, 1), ideal for binary probabilities at the output.\n• Tanh: zero-centered smooth S-curve in (−1, +1).',
        ],
        guidedExample: {
          title: 'Interactive aquarium temperature demo (ReLU ON vs. OFF)',
          intro:
            'Toggle ReLU below to see how two simple neurons combine to detect a safe temperature band only when non-linearity is active:',
          dictionary: [
            'z = Raw linear score before activation',
            'a = f(z) = Activated output sent to the next layer',
          ],
        },
      },
      prediction: {
        question: 'What happens if you stack 10 hidden layers with NO activation function?',
        options: [
          'They collapse into a single linear transformation and still fail on XOR',
          'They automatically learn XOR 10× faster',
          'They turn into a CNN',
        ],
        correctIndex: 0,
        explanation:
          'A composition of linear functions is always linear — non-linear activations are essential for deep networks to bend space.',
      },
    },
    'a-2': {
      title: 'Bonus: why Sigmoid saturates at the extremes',
      blocks: {
        context: [
          'When z is very large (e.g., +6) or very negative (−6), Sigmoid flattens near 1 or 0. Its slope (derivative) approaches zero — causing vanishing gradients in deep layers, which is why ReLU/GELU replaced Sigmoid inside hidden layers.',
        ],
        equation: "σ'(z) = σ(z)·(1 − σ(z)) ≤ 0.25",
      },
    },
  },
  mlp: {
    'm-1': {
      title: 'How a hidden layer solves XOR step by step',
      blocks: {
        context: [
          'A single Perceptron failed on XOR because it had only one straight line. A Multi-Layer Perceptron (MLP) adds a hidden layer of neurons with non-linear activations: each hidden neuron draws its own line, and the output neuron combines them to carve out a non-linear region.',
        ],
        anatomyCaption:
          'Shape [2] → [2] → [1]: two hidden neurons fold the 2D input space so the final output neuron can separate XOR with a single straight cut.',
        equation: 'Shape: [2] → [H] → [1]   |   h = ReLU(W₁·x + b₁)   |   ŷ = σ(W₂·h + b₂)',
        theory: [
          'Think of XOR as two simple rules combined: "at least one input is 1 (OR)" AND "not both are 1 (NAND)". Hidden neuron 1 learns OR, hidden neuron 2 learns NAND, and the output neuron combines both.',
        ],
        guidedExample: {
          title: 'Step-by-step XOR forward pass ([2] → [2] → [1])',
          intro:
            'Walk through all stages below and switch between (0,0), (1,0), (0,1), and (1,1) to verify every number by hand:',
          dictionary: [
            'h₁, h₂ = Hidden neuron activations after ReLU',
            'ŷ = Final output prediction (0 or 1)',
          ],
        },
      },
    },
    'm-2': {
      title: 'Visual proof: turning ReLU off',
      blocks: {
        context: [
          'In the MLP visualizer below, compare training on XOR with ReLU/Tanh active vs. Linear (no activation) to see why non-linearity is what lets the boundary bend.',
        ],
        equation: 'With ReLU: curved boundary (100% XOR)  |  Without ReLU: straight line (75%)',
      },
    },
  },
  'gradient-descent': {
    'g-1': {
      title: 'How a network discovers its weights automatically',
      blocks: {
        context: [
          'Tuning 3 weights by hand works for 1 Perceptron, but real networks have millions or billions of weights. We need an automatic algorithm that measures how wrong the model is (Loss) and nudges every weight downhill (Gradient Descent).',
        ],
        anatomyCaption:
          'The Loss curve forms a valley; the derivative ∂L/∂w acts as a compass pointing uphill, so we step in the opposite direction (−η · ∂L/∂w).',
        equation: 'w_new = w_current − η · (∂L / ∂w)',
        theory: [
          '• Loss (L): measures how wrong the prediction is.\n• Gradient (∂L/∂w): slope telling which way increases Loss.\n• Learning Rate (η): step size — too small crawls, too large overshoots and diverges.',
        ],
        guidedExample: {
          title: 'Walking downhill step by step',
          intro:
            'Inspect each update w_new = w_current − η · grad below and compare small vs. large learning rates:',
          dictionary: [
            'η = Learning Rate (step size)',
            '∂L/∂w = Derivative (slope of Loss w.r.t. weight w)',
          ],
        },
      },
    },
    'g-2': {
      title: 'The danger of high Learning Rates and local minima',
      blocks: {
        context: [
          'Test a large learning rate in the visualizer below to watch the ball bounce across the valley and diverge — then lower η to settle cleanly into the minimum.',
        ],
        equation: 'Divergence: step > valley width → Loss explodes',
      },
      mission: {
        objective: 'Guide the weight into the minimum of the Loss curve without diverging.',
      },
    },
  },
  backprop: {
    'b-1': {
      title: 'How error flows backward to adjust earlier layers',
      blocks: {
        context: [
          'In a deep network, the final Loss only sees the output layer directly. Backpropagation applies the Chain Rule of calculus from output back to input so every weight in every hidden layer learns its exact share of responsibility (∂L/∂w).',
        ],
        anatomyCaption:
          'Forward pass computes activations left-to-right; Backward pass multiplies local derivatives right-to-left to deliver ∂L/∂w to every weight.',
        equation: '∂L / ∂w₁ = (∂L / ∂ŷ) · (∂ŷ / ∂h) · (∂h / ∂w₁)',
        theory: [
          'Backpropagation is simply the Chain Rule cached efficiently: each node receives an upstream gradient, multiplies by its local derivative, and passes the result backward.',
        ],
        guidedExample: {
          title: 'Worked Chain Rule walkthrough (Forward → Loss → Backward)',
          intro:
            'Follow exact numbers flowing forward and gradients flowing backward across a 2-layer chain:',
          dictionary: [
            'Forward = Computes predictions and caches intermediate activations',
            'Backward = Multiplies local derivatives right-to-left to get ∂L/∂w',
          ],
        },
      },
    },
  },
  bce: {
    'bce-1': {
      title: 'Why we replace MSE with Binary Cross-Entropy',
      blocks: {
        context: [
          'When predicting probabilities with Sigmoid, Mean Squared Error (MSE) produces tiny gradients even when the model is 99% confidently wrong. Binary Cross-Entropy (BCE) uses −log(p), punishing confident mistakes heavily and keeping gradients crisp.',
        ],
        anatomyCaption:
          'As predicted probability p approaches 0 for a true class y = 1, −log(p) shoots toward infinity — forcing fast correction.',
        equation: 'BCE(y, p) = −[ y·log(p) + (1 − y)·log(1 − p) ]',
        theory: [
          'With Sigmoid + BCE combined, the gradient simplifies cleanly to (p − y) — removing Sigmoid’s saturation slowdown at the output layer.',
        ],
        guidedExample: {
          title: 'Comparing MSE vs. BCE on confident mistakes',
          intro:
            'Step through concrete predictions (0.95 vs. 0.05) to see why BCE corrects confident errors dramatically faster:',
          dictionary: [
            'p = Predicted probability for class 1 (0 to 1)',
            'y = Ground-truth label (0 or 1)',
          ],
        },
      },
    },
  },
  'feature-engineering': {
    'fe-1': {
      title: 'When better inputs beat dozens of extra neurons',
      blocks: {
        context: [
          'On circular data (inner ring vs. outer ring), raw (x₁, x₂) cannot be separated by a line. Adding engineered features like x₁² and x₂² transforms circles into a simple linear plane.',
        ],
        anatomyCaption:
          'Mapping [x₁, x₂] → [x₁, x₂, x₁², x₂²] lifts the inner circle above the outer ring so a single linear cut separates them.',
        equation: 'r² = x₁² + x₂²   →   linearly separable!',
        theory: [
          'Good features inject domain knowledge directly; deep networks learn equivalent features automatically when you have enough data and depth.',
        ],
        guidedExample: {
          title: 'Transforming circular data with x₁² and x₂²',
          intro: 'Step through how squaring coordinates makes a circular dataset linearly separable:',
          dictionary: [
            'x₁², x₂² = Quadratic features measuring squared distance from the origin',
          ],
        },
      },
    },
  },
  regularization: {
    'reg-1': {
      title: 'Acing training is not enough: learning vs. memorizing',
      blocks: {
        context: [
          'A large network can memorize noisy training points (train loss ≈ 0) while failing miserably on unseen test points (overfitting). Splitting into Train/Test sets reveals the gap, and Regularization (L1/L2) penalizes excessive weight magnitudes to keep boundaries smooth.',
        ],
        anatomyCaption:
          'L2 adds λ·Σw² to the Loss, pulling weights gently toward zero; L1 adds λ·Σ|w|, pushing irrelevant weights to exact zero.',
        equation: 'L_total = L_data + λ · Σ w²  (L2)   |   L_data + λ · Σ |w|  (L1)',
        theory: [
          '• Underfitting: model too simple, high error on both train and test.\n• Overfitting: model memorizes noise, low train error but high test error.\n• L2 (Weight Decay): shrinks large weights smoothly.\n• L1: drives unneeded weights to exact zero (sparsity).',
        ],
        guidedExample: {
          title: 'Spotting overfitting and applying L1/L2 regularization',
          intro: 'Compare train vs. test curves and see how L1 and L2 reshape weights:',
          dictionary: [
            'λ = Regularization strength',
            'Generalization gap = testLoss − trainLoss',
          ],
        },
      },
    },
  },
  optimizers: {
    'opt-1': {
      title: 'The Gradient gives direction; the Optimizer chooses the strategy',
      blocks: {
        context: [
          'Vanilla SGD zig-zags in narrow ravines and crawls across flat plateaus. Modern optimizers like Momentum, Adam, and AdamW use velocity and per-parameter adaptive scaling to converge faster and more reliably.',
        ],
        anatomyCaption:
          'Momentum accumulates velocity across steps; Adam/AdamW also scale each weight’s step by its historical gradient variance.',
        equation: 'vₜ = β·vₜ₋₁ + gₜ  (Momentum)   |   AdamW: adaptive step + decoupled weight decay',
        theory: [
          '• SGD + Momentum: smooths zig-zags in ravines.\n• Adam: adaptive learning rate per weight using 1st and 2nd moments.\n• AdamW: decouples L2 weight decay from Adam’s scaling — the standard for Transformers and LLMs.',
        ],
        guidedExample: {
          title: 'Comparing SGD, Momentum, Adam, and AdamW',
          intro: 'Step through how each optimizer updates weights across narrow vs. flat loss landscapes:',
          dictionary: [
            'mₜ, vₜ = Exponential moving averages of gradients and squared gradients',
          ],
        },
      },
    },
  },
  'weight-init': {
    'wi-1': {
      title: 'Your starting point decides whether a deep network can train',
      blocks: {
        context: [
          'Initializing all weights to 0 traps every neuron in identical symmetry forever. Initializing too large explodes activations; too small vanishes them. Xavier (Tanh/Sigmoid) and He (ReLU) scale initial variance by 1/fan_in to keep signals balanced across deep layers.',
        ],
        anatomyCaption:
          'Healthy initialization keeps activation variance near 1 from layer 1 to layer 20 instead of collapsing to 0 or exploding to NaN.',
        equation: 'Xavier: Var(w) = 1 / fan_in   |   He (ReLU): Var(w) = 2 / fan_in',
        theory: [
          'He initialization multiplies variance by 2 to compensate for ReLU zeroing half of its inputs.',
        ],
        guidedExample: {
          title: 'Symmetry breaking, Xavier, and He initialization',
          intro: 'Compare zero init, too-large init, and He/Xavier init across deep layers:',
          dictionary: ['fan_in = Number of input connections entering a neuron'],
        },
      },
    },
  },
  'lr-schedules': {
    'lrs-1': {
      title: 'The right speed at the start is not the right speed at the end',
      blocks: {
        context: [
          'A fixed learning rate forces a compromise: large steps escape early plateaus but bounce around the minimum; tiny steps settle cleanly but take forever. Warmup + Cosine Decay ramps η up gently at the start and smoothly decays it near the end.',
        ],
        anatomyCaption:
          'Warmup stabilizes early Adam moments; Cosine Decay lowers η smoothly so weights settle deeply into the loss basin.',
        equation: 'Warmup (linear ramp) → Cosine Decay: η(t) = η_min + ½(η_max − η_min)(1 + cos(π·t/T))',
        theory: [
          'Almost every modern LLM pre-training run uses linear Warmup followed by Cosine Decay.',
        ],
        guidedExample: {
          title: 'Comparing Constant LR vs. Step Decay vs. Warmup + Cosine',
          intro: 'Inspect how each schedule shapes the learning rate curve and final convergence:',
          dictionary: ['Warmup = Gradual initial ramp-up preventing early gradient spikes'],
        },
      },
    },
  },
  debugging: {
    'dbg-1': {
      title: 'Neural networks fail silently: how to diagnose fast',
      blocks: {
        context: [
          'Unlike syntax errors, neural net bugs rarely crash Python — they just produce flat loss, NaNs, or terrible test accuracy. Learning to read training curves like a clinician saves days of blind tuning.',
        ],
        anatomyCaption:
          'Four classic signatures: flat loss (LR too low / dead ReLUs), NaN explosion (LR too high), diverging val loss (overfitting), and suspicious 99% val (data leakage).',
        equation: 'Sanity check: overfit 1 tiny batch first → verify loss → 0',
        theory: [
          'Karpathy’s golden checklist: check initial loss (≈ ln(K)), overfit a single tiny batch to near-zero loss, verify input normalization, and watch train vs. validation curves together.',
        ],
        guidedExample: {
          title: 'Diagnosing 4 classic training failures',
          intro: 'Step through real loss-curve symptoms and their exact root causes:',
          dictionary: [
            'NaN = Overflow from exploding gradients or excessive LR',
            'Data leakage = Test data accidentally leaking into training',
          ],
        },
      },
    },
  },
  threshold: {
    'thr-1': {
      title: 'Beyond Accuracy: choosing the right Sigmoid cutoff',
      blocks: {
        context: [
          'A binary classifier outputs a probability (0 to 1), not a hard label. Using 0.50 blindly can be dangerous: in medical screening, missing a sick patient (False Negative) is far worse than a follow-up alarm (False Positive).',
        ],
        anatomyCaption:
          'Sliding the threshold lower boosts Recall (catches more real positives) at the cost of lower Precision (more false alarms).',
        equation: 'Precision = TP / (TP + FP)   |   Recall = TP / (TP + FN)   |   F1 = 2·P·R / (P + R)',
        theory: [
          'Tune the threshold to match business/clinical cost — not an arbitrary 0.50 default.',
        ],
        guidedExample: {
          title: 'Sliding the threshold on 12 simulated medical exams',
          intro: 'Drag the cutoff slider below to see TP, FP, FN, TN, Precision, Recall, and F1 update live:',
          dictionary: [
            'TP / TN = True Positives / True Negatives',
            'FP = False Positive (false alarm)  |  FN = False Negative (missed case)',
          ],
        },
      },
      mission: {
        objective: 'Adjust the threshold until Recall reaches 100% (0 False Negatives).',
      },
    },
  },
  sandbox: {
    's-1': {
      title: 'Module 1 synthesis: build and train your own network live',
      blocks: {
        context: [
          'Everything from Module 1 — datasets, features, hidden layers, activations, learning rate, regularization, and train/test curves — is live in the interactive playground below, including two pre-broken diagnostic challenges (Diverging LR and Severe Overfitting).',
        ],
        anatomyCaption:
          'Configure layers, features, activation, LR, and regularization, then train live and inspect the 2D decision boundary and train/test loss curves.',
        equation: 'Design → Train → Diagnose (LR / Overfitting) → Generalize',
        theory: [
          'Try both diagnostic challenges at the top of the playground ("Cenário quebrado: LR divergindo" and "Overfitting severo") or build your own network on Circles, XOR, and Spiral.',
        ],
        guidedExample: {
          title: 'Experiment freely or solve the live diagnostic challenges',
          intro: 'Use the controls below to train, pause, step +5 epochs, or share your experiment link:',
          dictionary: [
            'Blue / Terracotta regions = Model confidence for class 1 vs. class 0',
          ],
        },
      },
      mission: {
        objective: 'Train a network to reach ≥ 95% test accuracy on the selected dataset.',
      },
    },
  },
};
