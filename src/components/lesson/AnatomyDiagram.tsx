import { VisualizerType } from '../../types/curriculum';

interface AnatomyDiagramProps {
  type: VisualizerType;
  caption?: string;
}

export function AnatomyDiagram({ type, caption }: AnatomyDiagramProps) {
  return (
    <figure className="my-6">
      <div className="overflow-x-auto">
        {type === 'perceptron' && (
          <svg viewBox="0 0 680 195" className="mx-auto w-full max-w-[760px]">
            <defs>
              <marker id="arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
              <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
              <marker id="arr-terra" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
              </marker>
            </defs>

            {/* Inputs */}
            <circle cx="48" cy="60" r="22" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="48" y="64" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-semibold">x₁</text>
            <circle cx="48" cy="144" r="22" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="48" y="148" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-semibold">x₂</text>

            {/* Weight arrows */}
            <line x1="70" y1="64" x2="168" y2="94" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arr-blue)" />
            <text x="116" y="70" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-medium">w₁</text>

            <line x1="70" y1="140" x2="168" y2="110" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arr-blue)" />
            <text x="116" y="140" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-medium">w₂</text>

            {/* Bias arrow from top */}
            <rect x="212" y="10" width="76" height="28" rx="4" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.4" />
            <text x="250" y="28" textAnchor="middle" className="fill-[#B84A27] font-mono text-[11px] font-medium">bias (b)</text>
            <line x1="250" y1="38" x2="250" y2="68" stroke="#B84A27" strokeWidth="1.4" markerEnd="url(#arr-terra)" />

            {/* Neuron Core: Weighted Sum */}
            <rect x="172" y="72" width="156" height="62" rx="4" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.4" />
            <text x="250" y="95" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">Soma ponderada</text>
            <text x="250" y="116" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">z = w₁x₁ + w₂x₂ + b</text>

            {/* Arrow to Step Function */}
            <line x1="328" y1="103" x2="380" y2="103" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-ink)" />
            <text x="354" y="94" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px]">z</text>

            {/* Decision Function */}
            <rect x="384" y="72" width="144" height="62" rx="4" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.4" />
            <text x="456" y="94" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">Decisão (degrau)</text>
            <text x="456" y="111" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-medium">z ≥ 0 → 1</text>
            <text x="456" y="124" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-medium">z &lt; 0 → 0</text>

            {/* Output */}
            <line x1="528" y1="103" x2="580" y2="103" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-ink)" />
            <circle cx="610" cy="103" r="24" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="610" y="107" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">ŷ</text>
          </svg>
        )}

        {type === 'activation' && (
          <svg viewBox="0 0 680 300" className="mx-auto w-full max-w-[660px]">
            <defs>
              <marker id="arr-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
              <marker id="arr-ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
              <marker id="arr-ag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
            </defs>

            {/* Top row: x1, x2 -> Neuron 1 (z -> f(z)) -> a -> Next Neuron */}
            {/* Inputs */}
            <circle cx="34" cy="36" r="16" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="34" y="40" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-semibold">x₁</text>
            <circle cx="34" cy="96" r="16" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="34" y="100" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-semibold">x₂</text>

            <line x1="50" y1="40" x2="112" y2="58" stroke="#1D4ED8" strokeWidth="1.4" markerEnd="url(#arr-ab)" />
            <text x="80" y="42" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px]">w₁</text>
            <line x1="50" y1="92" x2="112" y2="74" stroke="#1D4ED8" strokeWidth="1.4" markerEnd="url(#arr-ab)" />
            <text x="80" y="96" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px]">w₂</text>

            {/* Neuron 1 Outer Frame */}
            <rect x="116" y="16" width="328" height="100" rx="10" fill="#FBF9F5" stroke="#C9C3B8" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="280" y="30" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px] font-semibold">
              NEURÔNIO 1 (SOMA + ATIVAÇÃO)
            </text>

            {/* Weighted sum box */}
            <rect x="128" y="42" width="124" height="54" rx="7" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="190" y="62" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">SOMA PONDERADA</text>
            <text x="190" y="80" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-semibold">z = w₁x₁+w₂x₂+b</text>

            <line x1="252" y1="69" x2="286" y2="69" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-a)" />
            <text x="269" y="62" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px]">z</text>

            {/* Activation box */}
            <rect x="290" y="38" width="142" height="62" rx="7" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.9" />
            <text x="361" y="54" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">ATIVAÇÃO f(z)</text>
            <path d="M 322 86 L 358 86 L 398 62" fill="none" stroke="#1D4ED8" strokeWidth="2.1" />
            <text x="361" y="95" textAnchor="middle" className="fill-[#625E57] font-mono text-[8px]">dobra o sinal</text>

            {/* Output a -> Next Neuron */}
            <line x1="432" y1="69" x2="520" y2="69" stroke="#2F6F4E" strokeWidth="1.8" markerEnd="url(#arr-ag)" />
            <text x="476" y="60" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10.5px] font-semibold">a = f(z)</text>

            {/* Next Neuron */}
            <rect x="524" y="36" width="136" height="66" rx="10" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="592" y="58" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">PRÓXIMO NEURÔNIO</text>
            <text x="592" y="75" textAnchor="middle" className="fill-[#625E57] text-[10px]">Recebe a como</text>
            <text x="592" y="89" textAnchor="middle" className="fill-[#625E57] text-[10px]">nova entrada</text>

            {/* Divider */}
            <line x1="20" y1="132" x2="660" y2="132" stroke="#E6E2DA" strokeWidth="1" strokeDasharray="4 4" />
            <text x="340" y="149" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
              POR QUE DOBRAR O ESPAÇO IMPORTA:
            </text>

            {/* Panel 1: Linear */}
            <rect x="20" y="162" width="200" height="124" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="120" y="182" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">SEM CURVA (LINEAR)</text>
            <line x1="56" y1="242" x2="184" y2="198" stroke="#B84A27" strokeWidth="2.2" />
            <text x="120" y="262" textAnchor="middle" className="fill-[#625E57] text-[10px]">100 camadas = 1 única reta</text>
            <text x="120" y="276" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">(trava nos 75% do XOR)</text>

            {/* Panel 2: 1 Bend (ReLU) */}
            <rect x="240" y="162" width="200" height="124" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="340" y="182" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-semibold">1 NEURÔNIO (1 DOBRA)</text>
            <path d="M 276 238 L 336 238 L 398 196" fill="none" stroke="#1D4ED8" strokeWidth="2.4" />
            <circle cx="336" cy="238" r="3.5" fill="#1A1918" />
            <text x="340" y="262" textAnchor="middle" className="fill-[#625E57] text-[10px]">Cria um vinco no espaço</text>
            <text x="340" y="276" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">(quebra a linearidade)</text>

            {/* Panel 3: Combined Bends */}
            <rect x="460" y="162" width="200" height="124" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="560" y="182" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">VÁRIAS DOBRAS JUNTAS</text>
            <polygon points="530,198 590,198 608,224 590,246 530,246 512,224" fill="rgba(47, 111, 78,0.12)" stroke="#2F6F4E" strokeWidth="2.2" />
            <circle cx="560" cy="222" r="5" fill="#1D4ED8" />
            <text x="560" y="262" textAnchor="middle" className="fill-[#625E57] text-[10px]">Cerca faixas e anéis</text>
            <text x="560" y="276" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">(resolve XOR e padrões reais)</text>
          </svg>
        )}

        {type === 'mlp' && (
          <svg viewBox="0 0 640 315" className="mx-auto w-full max-w-[620px]">
            <defs>
              <marker id="arr-mlp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
            </defs>

            {/* Top row: MLP Network */}
            <line x1="108" y1="46" x2="275" y2="46" stroke="#1D4ED8" strokeWidth="1.4" opacity="0.55" />
            <line x1="108" y1="46" x2="275" y2="104" stroke="#1D4ED8" strokeWidth="1.4" opacity="0.55" />
            <line x1="108" y1="104" x2="275" y2="46" stroke="#1D4ED8" strokeWidth="1.4" opacity="0.55" />
            <line x1="108" y1="104" x2="275" y2="104" stroke="#1D4ED8" strokeWidth="1.4" opacity="0.55" />
            <line x1="325" y1="46" x2="495" y2="75" stroke="#2F6F4E" strokeWidth="1.8" />
            <line x1="325" y1="104" x2="495" y2="75" stroke="#B84A27" strokeWidth="1.8" />

            <text x="88" y="16" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">ENTRADAS [2]</text>
            <text x="300" y="16" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">CAMADA OCULTA [2] + ReLU</text>
            <text x="520" y="16" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">SAÍDA [1] (σ)</text>

            <circle cx="88" cy="46" r="19" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="88" y="50" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">x₁</text>
            <circle cx="88" cy="104" r="19" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="88" y="108" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">x₂</text>

            <circle cx="300" cy="46" r="22" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="300" y="50" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-semibold">h₁</text>
            <circle cx="300" cy="104" r="22" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="300" y="108" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-semibold">h₂</text>

            <circle cx="520" cy="75" r="23" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="2" />
            <text x="520" y="79" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-xs font-semibold">ŷ</text>

            {/* Divider */}
            <line x1="24" y1="142" x2="616" y2="142" stroke="#E6E2DA" strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="159" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
              COMO A CAMADA OCULTA &quot;DESEMBOLA&quot; O ESPAÇO DO XOR:
            </text>

            {/* Left Panel: Original Space (x1, x2) */}
            <rect x="28" y="172" width="232" height="130" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="144" y="190" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">
              1. ESPAÇO ORIGINAL (x₁, x₂)
            </text>
            {/* Axes */}
            <line x1="78" y1="268" x2="210" y2="268" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="78" y1="268" x2="78" y2="200" stroke="#C9C3B8" strokeWidth="1.2" />
            {/* 4 XOR points crossed */}
            <circle cx="96" cy="254" r="7" fill="#B84A27" />
            <text x="96" y="257" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">0</text>
            <circle cx="186" cy="212" r="7" fill="#B84A27" />
            <text x="186" y="215" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">0</text>
            <circle cx="96" cy="212" r="7" fill="#1D4ED8" />
            <text x="96" y="215" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">1</text>
            <circle cx="186" cy="254" r="7" fill="#1D4ED8" />
            <text x="186" y="257" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">1</text>
            <text x="144" y="290" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">
              Cruzados em diagonais (1 reta falha)
            </text>

            {/* Center Transformation Arrow */}
            <line x1="270" y1="236" x2="366" y2="236" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#arr-mlp)" />
            <text x="318" y="226" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">
              Camada Oculta
            </text>
            <text x="318" y="252" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">
              + ReLU
            </text>

            {/* Right Panel: Transformed Space (h1, h2) */}
            <rect x="380" y="172" width="232" height="130" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="496" y="190" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              2. NOVO ESPAÇO (h₁, h₂)
            </text>
            {/* Axes */}
            <line x1="422" y1="268" x2="574" y2="268" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="422" y1="268" x2="422" y2="200" stroke="#C9C3B8" strokeWidth="1.2" />
            {/* Straight separating line! */}
            <line x1="452" y1="274" x2="528" y2="202" stroke="#1A1918" strokeWidth="1.8" strokeDasharray="4 2" />
            {/* Transformed points: (0,0)->(0,0), (1,0)&(0,1)->(1,0), (1,1)->(3,1) */}
            <circle cx="436" cy="258" r="7" fill="#B84A27" />
            <text x="436" y="261" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">0</text>
            <circle cx="556" cy="214" r="7" fill="#B84A27" />
            <text x="556" y="217" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">0</text>
            <circle cx="496" cy="258" r="8.5" fill="#1D4ED8" stroke="#2F6F4E" strokeWidth="1.5" />
            <text x="496" y="261" textAnchor="middle" className="fill-[#FBF9F5] font-mono text-[8px] font-bold">1</text>
            <text x="496" y="290" textAnchor="middle" className="fill-[#2F6F4E] text-[9.5px] font-medium">
              Agora 1 única reta separa 100%!
            </text>
          </svg>
        )}

        {type === 'gradient-descent' && (
          <svg viewBox="0 0 600 150" className="mx-auto w-full max-w-[580px]">
            <defs>
              <marker id="arr-gd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
              </marker>
            </defs>
            {/* Parabolic valley */}
            <path d="M 110 25 Q 300 220 490 25" fill="none" stroke="#1A1918" strokeWidth="2" />
            <text x="300" y="138" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-semibold">Mínimo (menor erro)</text>
            <circle cx="300" cy="122" r="4" fill="#2F6F4E" />

            {/* Ball on left slope */}
            <circle cx="176" cy="78" r="8" fill="#B84A27" stroke="#FBF9F5" strokeWidth="2" />
            <line x1="184" y1="84" x2="232" y2="112" stroke="#B84A27" strokeWidth="2" markerEnd="url(#arr-gd)" />
            <text x="128" y="72" textAnchor="end" className="fill-[#1A1918] font-mono text-[10px]">Peso atual (w)</text>
            <text x="242" y="102" textAnchor="start" className="fill-[#B84A27] font-mono text-[10px] font-semibold">passo = −η · ∂L/∂w</text>
          </svg>
        )}

        {type === 'backprop' && (
          <svg viewBox="0 0 620 165" className="mx-auto w-full max-w-[600px]">
            <defs>
              <marker id="arr-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
              <marker id="arr-bwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
              </marker>
            </defs>

            {/* Forward top */}
            <line x1="78" y1="68" x2="188" y2="68" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-fwd)" />
            <line x1="242" y1="68" x2="352" y2="68" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-fwd)" />
            <line x1="406" y1="68" x2="492" y2="68" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-fwd)" />
            <text x="133" y="56" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px]">w₁ (ida)</text>
            <text x="297" y="56" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px]">w₂ (ida)</text>

            {/* Backward bottom */}
            <path d="M 492 98 Q 430 135 385 98" fill="none" stroke="#B84A27" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arr-bwd)" />
            <path d="M 352 98 Q 295 135 242 98" fill="none" stroke="#B84A27" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arr-bwd)" />
            <path d="M 188 98 Q 133 135 78 98" fill="none" stroke="#B84A27" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arr-bwd)" />
            <text x="297" y="142" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-semibold">Regra da Cadeia: gradientes voltam da direita para a esquerda</text>

            {/* Nodes */}
            <circle cx="56" cy="68" r="20" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="56" y="72" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">x</text>

            <circle cx="215" cy="68" r="24" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="215" y="72" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-semibold">a₁</text>

            <circle cx="379" cy="68" r="24" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="379" y="72" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-xs font-semibold">ŷ</text>

            <rect x="498" y="46" width="84" height="44" rx="6" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.8" />
            <text x="540" y="72" textAnchor="middle" className="fill-[#B84A27] font-mono text-xs font-semibold">LOSS</text>
          </svg>
        )}

        {type === 'sandbox' && (
          <svg viewBox="0 0 600 140" className="mx-auto w-full max-w-[580px]">
            <defs>
              <marker id="arr-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            <rect x="24" y="40" width="142" height="60" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="95" y="65" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">SEUS DADOS [2]</text>
            <text x="95" y="84" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">Pontos (x₁, x₂)</text>

            <line x1="166" y1="70" x2="218" y2="70" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-s)" />

            <rect x="222" y="40" width="156" height="60" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="300" y="65" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">MLP TREINANDO</text>
            <text x="300" y="84" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">[2] → [H] → [1]</text>

            <line x1="378" y1="70" x2="430" y2="70" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-s)" />

            <rect x="434" y="40" width="142" height="60" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="505" y="65" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">RESULTADO AO VIVO</text>
            <text x="505" y="84" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">Fronteira + Loss</text>
          </svg>
        )}

        {type === 'bce' && (
          <svg viewBox="0 0 660 175" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-bce" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>

            {/* Input probability box */}
            <rect x="20" y="54" width="152" height="66" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="96" y="79" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">SAÍDA SIGMOID</text>
            <text x="96" y="99" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">ŷ ∈ (0, 1)</text>

            <line x1="172" y1="87" x2="220" y2="87" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-bce)" />

            {/* BCE box */}
            <rect x="224" y="34" width="212" height="106" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.8" />
            <text x="330" y="54" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">
              LOGARITMO NEGATIVO (−log)
            </text>
            {/* Mini -log curve */}
            <line x1="256" y1="118" x2="404" y2="118" stroke="#C9C3B8" strokeWidth="1.2" />
            <path d="M 262 66 Q 282 104 398 115" fill="none" stroke="#B84A27" strokeWidth="2.4" />
            <text x="278" y="131" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px] font-semibold">erro grave</text>
            <text x="382" y="131" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">acerto</text>

            <line x1="436" y1="87" x2="484" y2="87" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-bce)" />

            {/* Output Loss */}
            <rect x="488" y="54" width="152" height="66" rx="8" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.8" />
            <text x="564" y="79" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9px] font-semibold">PUNIÇÃO (BCE)</text>
            <text x="564" y="99" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">L ∈ [0, +∞)</text>
          </svg>
        )}

        {type === 'feature-engineering' && (
          <svg viewBox="0 0 660 175" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-fe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
            </defs>

            {/* Raw inputs */}
            <rect x="20" y="50" width="136" height="74" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="88" y="75" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">DADOS CRUS [2]</text>
            <text x="88" y="98" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">(x₁, x₂)</text>

            <line x1="156" y1="87" x2="206" y2="87" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-fe)" />

            {/* Transform box */}
            <rect x="210" y="28" width="218" height="118" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="2" />
            <text x="319" y="50" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">
              ENGENHARIA DE FEATURES
            </text>
            <text x="319" y="76" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">x₁² , x₂²   (círculos)</text>
            <text x="319" y="98" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">x₁ · x₂   (XOR)</text>
            <text x="319" y="120" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">sin(π·x₁) (espirais)</text>

            <line x1="428" y1="87" x2="478" y2="87" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-fe)" />

            {/* Network gets easier input */}
            <rect x="482" y="50" width="158" height="74" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="561" y="75" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">REDE MAIS SIMPLES</text>
            <text x="561" y="98" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">Shape: [k] → [1]</text>
          </svg>
        )}

        {type === 'regularization' && (
          <svg viewBox="0 0 660 185" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-reg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>

            {/* Term 1: Data Loss */}
            <rect x="20" y="24" width="188" height="70" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="114" y="49" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">ERRO NOS DADOS</text>
            <text x="114" y="72" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">Loss_dados (BCE)</text>

            <text x="234" y="65" textAnchor="middle" className="fill-[#1A1918] font-mono text-lg font-bold">+</text>

            {/* Term 2: Penalty */}
            <rect x="260" y="24" width="194" height="70" rx="8" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.8" />
            <text x="357" y="49" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9px] font-semibold">PENALIDADE NOS PESOS</text>
            <text x="357" y="72" textAnchor="middle" className="fill-[#1A1918] font-mono text-xs font-semibold">λ · Σ|w|  ou  λ · Σw²</text>

            <line x1="454" y1="59" x2="488" y2="59" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-reg)" />

            {/* Result: Smooth boundary */}
            <rect x="492" y="24" width="148" height="70" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="566" y="49" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">RESULTADO</text>
            <text x="566" y="72" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-semibold">Curva suave</text>

            {/* Bottom row comparing L1 vs L2 */}
            <rect x="20" y="114" width="302" height="54" rx="6" fill="#FBF9F5" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="171" y="136" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
              L1 (Lasso): λ · Σ|w|
            </text>
            <text x="171" y="154" textAnchor="middle" className="fill-[#625E57] text-[10.5px]">
              Empurra pesos fracos até exatamente zero
            </text>

            <rect x="338" y="114" width="302" height="54" rx="6" fill="#FBF9F5" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="489" y="136" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
              L2 (Ridge): (λ/2) · Σw²
            </text>
            <text x="489" y="154" textAnchor="middle" className="fill-[#625E57] text-[10.5px]">
              Encolhe todos os pesos suavemente sem zerar
            </text>
          </svg>
        )}

        {type === 'generalization' && (
          <svg viewBox="0 0 660 220" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-gen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>

            {/* Left panel: Train vs Test Loss curve */}
            <rect x="18" y="18" width="296" height="184" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="166" y="38" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
              CURVA DE TREINO vs. TESTE
            </text>
            <line x1="46" y1="168" x2="290" y2="168" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="46" y1="54" x2="46" y2="168" stroke="#C9C3B8" strokeWidth="1.2" />
            {/* Sweet spot vertical marker */}
            <line x1="176" y1="56" x2="176" y2="168" stroke="#2F6F4E" strokeWidth="1.4" strokeDasharray="3 3" />
            <text x="176" y="182" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">
              ponto ideal
            </text>
            {/* Train loss drops monotonically */}
            <path d="M 52 68 Q 116 124 282 154" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
            {/* Test loss drops then rises (overfitting) */}
            <path d="M 52 72 Q 124 128 176 126 Q 230 122 282 74" fill="none" stroke="#B84A27" strokeWidth="2.2" strokeDasharray="5 3" />
            <text x="278" y="146" textAnchor="end" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">Treino</text>
            <text x="278" y="66" textAnchor="end" className="fill-[#B84A27] font-mono text-[8.5px] font-semibold">Teste (Overfit)</text>
            <text x="108" y="182" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">Underfit</text>
            <text x="246" y="182" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px]">Overfit</text>

            {/* Arrow connecting generalization to decision threshold */}
            <line x1="316" y1="110" x2="344" y2="110" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-gen)" />

            {/* Right panel: Threshold -> Confusion Matrix */}
            <rect x="348" y="18" width="294" height="184" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="495" y="38" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
              LIMIAR (THRESHOLD) → MATRIZ 2×2
            </text>

            {/* Threshold bar */}
            <rect x="378" y="52" width="234" height="22" rx="4" fill="#FBF9F5" stroke="#C9C3B8" strokeWidth="1.2" />
            <rect x="378" y="52" width="117" height="22" rx="4" fill="rgba(184, 74, 39,0.12)" />
            <rect x="495" y="52" width="117" height="22" rx="4" fill="rgba(29, 78, 216,0.12)" />
            <line x1="495" y1="48" x2="495" y2="78" stroke="#1A1918" strokeWidth="2" />
            <text x="436" y="66" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px] font-semibold">Classe 0</text>
            <text x="554" y="66" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">Classe 1</text>
            <text x="495" y="91" textAnchor="middle" className="fill-[#1A1918] font-mono text-[8.5px] font-semibold">corte (ex.: 0.50)</text>

            {/* 2x2 Matrix */}
            <rect x="384" y="106" width="106" height="40" rx="5" fill="rgba(47, 111, 78,0.12)" stroke="#2F6F4E" strokeWidth="1.4" />
            <text x="437" y="124" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">VP</text>
            <text x="437" y="138" textAnchor="middle" className="fill-[#625E57] text-[8.5px]">Acerto (1→1)</text>

            <rect x="500" y="106" width="106" height="40" rx="5" fill="rgba(184, 74, 39,0.1)" stroke="#B84A27" strokeWidth="1.4" />
            <text x="553" y="124" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-bold">FN</text>
            <text x="553" y="138" textAnchor="middle" className="fill-[#625E57] text-[8.5px]">Omissão (1→0)</text>

            <rect x="384" y="152" width="106" height="40" rx="5" fill="rgba(184, 74, 39,0.08)" stroke="#B84A27" strokeWidth="1.4" />
            <text x="437" y="170" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-bold">FP</text>
            <text x="437" y="184" textAnchor="middle" className="fill-[#625E57] text-[8.5px]">Alarme falso (0→1)</text>

            <rect x="500" y="152" width="106" height="40" rx="5" fill="rgba(29, 78, 216,0.1)" stroke="#1D4ED8" strokeWidth="1.4" />
            <text x="553" y="170" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">VN</text>
            <text x="553" y="184" textAnchor="middle" className="fill-[#625E57] text-[8.5px]">Acerto (0→0)</text>
          </svg>
        )}

        {type === 'optimizers' && (
          <svg viewBox="0 0 660 205" className="mx-auto w-full max-w-[640px]">
            <text x="330" y="20" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
              TRAJETÓRIA EM UM VALE ESTREITO (VISTA DE CIMA)
            </text>

            {/* Narrow valley contour ellipses */}
            <rect x="20" y="32" width="620" height="148" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <ellipse cx="520" cy="106" rx="420" ry="62" fill="none" stroke="#DDE2EA" strokeWidth="1.2" />
            <ellipse cx="520" cy="106" rx="280" ry="42" fill="none" stroke="#CDD4E0" strokeWidth="1.2" />
            <ellipse cx="520" cy="106" rx="140" ry="22" fill="none" stroke="#B7C1D1" strokeWidth="1.2" />

            {/* Start and Minimum */}
            <circle cx="88" cy="142" r="6" fill="#1A1918" />
            <text x="88" y="164" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9px] font-semibold">Início</text>
            <circle cx="520" cy="106" r="7" fill="#2F6F4E" stroke="#FBF9F5" strokeWidth="2" />
            <text x="520" y="128" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">Mínimo</text>

            {/* SGD zig-zag path */}
            <polyline
              points="88,142 118,62 156,144 198,68 242,138 286,78 332,128 378,88 424,118 470,98 520,106"
              fill="none"
              stroke="#B84A27"
              strokeWidth="2"
              strokeDasharray="4 2"
            />

            {/* Momentum smoothed path */}
            <path
              d="M 88 142 Q 150 68 228 118 Q 310 132 405 102 Q 465 98 520 106"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.3"
            />

            {/* Adam direct path */}
            <path
              d="M 88 142 Q 210 100 520 106"
              fill="none"
              stroke="#2F6F4E"
              strokeWidth="2.6"
            />

            {/* Bottom legend */}
            <text x="150" y="196" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">
              -- SGD puro (zigue-zague)
            </text>
            <text x="345" y="196" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-semibold">
              — SGD + Momentum (suave)
            </text>
            <text x="540" y="196" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              — Adam / AdamW (adaptativo)
            </text>
          </svg>
        )}

        {type === 'weight-init' && (
          <svg viewBox="0 0 660 190" className="mx-auto w-full max-w-[640px]">
            {/* Panel 1: Zero Init */}
            <rect x="16" y="18" width="198" height="154" rx="8" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.5" />
            <text x="115" y="40" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">
              TUDO ZERO (SIMETRIA)
            </text>
            {[0, 1, 2].map((r) => (
              <g key={r}>
                <circle cx="62" cy={72 + r * 30} r="10" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.4" />
                <text x="62" y={75 + r * 30} textAnchor="middle" className="fill-[#B84A27] font-mono text-[8px]">0</text>
                <line x1="72" y1={72 + r * 30} x2="152" y2={72 + r * 30} stroke="#C9C3B8" strokeWidth="1.2" />
                <circle cx="162" cy={72 + r * 30} r="10" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.4" />
                <text x="162" y={75 + r * 30} textAnchor="middle" className="fill-[#B84A27] font-mono text-[8px]">=</text>
              </g>
            ))}
            <text x="115" y="159" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">
              Neurônios sempre idênticos
            </text>

            {/* Panel 2: Too large / too small */}
            <rect x="231" y="18" width="198" height="154" rx="8" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.5" />
            <text x="330" y="40" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">
              VARIÂNCIA ERRADA
            </text>
            <line x1="255" y1="132" x2="405" y2="132" stroke="#C9C3B8" strokeWidth="1.2" />
            <path d="M 258 106 Q 318 102 400 54" fill="none" stroke="#B84A27" strokeWidth="2.2" />
            <path d="M 258 106 Q 318 124 400 130" fill="none" stroke="#625E57" strokeWidth="2" strokeDasharray="4 2" />
            <text x="398" y="64" textAnchor="end" className="fill-[#B84A27] font-mono text-[8.5px]">explode (10²⁷)</text>
            <text x="398" y="124" textAnchor="end" className="fill-[#625E57] font-mono text-[8.5px]">zera (0.0001)</text>
            <text x="330" y="159" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">
              Sinal some ou estoura NaN
            </text>

            {/* Panel 3: Xavier / He */}
            <rect x="446" y="18" width="198" height="154" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.6" />
            <text x="545" y="40" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              XAVIER / KAIMING (HE)
            </text>
            <line x1="470" y1="132" x2="620" y2="132" stroke="#C9C3B8" strokeWidth="1.2" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={478 + i * 28}
                y={82 + (i % 2 === 0 ? -3 : 3)}
                width="18"
                height={50 + (i % 2 === 0 ? 3 : -3)}
                rx="3"
                fill="#1D4ED8"
                opacity="0.82"
              />
            ))}
            <text x="545" y="71" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">
              std ≈ 1.0 em toda camada
            </text>
            <text x="545" y="159" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">
              Sinal estável até 50+ camadas
            </text>
          </svg>
        )}

        {type === 'lr-schedules' && (
          <svg viewBox="0 0 660 190" className="mx-auto w-full max-w-[640px]">
            <text x="330" y="20" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">
              EVOLUÇÃO DA LEARNING RATE (η) AO LONGO DO TREINO
            </text>
            <rect x="24" y="32" width="612" height="134" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <line x1="60" y1="146" x2="606" y2="146" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="60" y1="48" x2="60" y2="146" stroke="#C9C3B8" strokeWidth="1.2" />

            {/* Warmup highlight zone */}
            <rect x="60" y="48" width="84" height="98" fill="rgba(29, 78, 216,0.06)" />
            <line x1="144" y1="48" x2="144" y2="146" stroke="#1D4ED8" strokeWidth="1.2" strokeDasharray="3 3" />

            {/* Constant LR */}
            <line x1="60" y1="68" x2="602" y2="68" stroke="#625E57" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="600" y="61" textAnchor="end" className="fill-[#625E57] font-mono text-[8.5px]">Constante</text>

            {/* Step Decay */}
            <polyline
              points="60,68 230,68 230,104 415,104 415,128 602,128"
              fill="none"
              stroke="#B84A27"
              strokeWidth="1.9"
              opacity="0.85"
            />

            {/* Warmup + Cosine Decay */}
            <path
              d="M 60 146 L 144 62 C 260 62 390 138 602 140"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.8"
            />

            <text x="102" y="159" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">
              1. Warmup
            </text>
            <text x="144" y="45" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">
              lr_max
            </text>
            <text x="370" y="159" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px] font-semibold">
              2. Cosine Decay (suave) · Step Decay (degraus)
            </text>
            <text x="585" y="135" textAnchor="end" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">
              lr_min
            </text>
          </svg>
        )}

        {type === 'debugging' && (
          <svg viewBox="0 0 660 185" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-dbg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>

            {/* Step 0: Overfit 1 batch */}
            <rect x="18" y="60" width="150" height="66" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="93" y="83" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">TESTE DE 60s</text>
            <text x="93" y="102" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-semibold">Overfit 1 batch</text>
            <text x="93" y="116" textAnchor="middle" className="fill-[#625E57] text-[9px]">8–32 exemplos → 100%?</text>

            {/* Arrows to 3 symptoms */}
            <line x1="168" y1="78" x2="228" y2="38" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-dbg)" />
            <line x1="168" y1="93" x2="228" y2="93" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-dbg)" />
            <line x1="168" y1="108" x2="228" y2="148" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-dbg)" />

            {/* Symptom 1 */}
            <rect x="234" y="16" width="174" height="44" rx="6" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.5" />
            <text x="321" y="34" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">Loss = NaN / Inf</text>
            <text x="321" y="49" textAnchor="middle" className="fill-[#625E57] text-[9px]">explosão numérica</text>
            <line x1="408" y1="38" x2="438" y2="38" stroke="#1A1918" strokeWidth="1.3" markerEnd="url(#arr-dbg)" />
            <rect x="444" y="16" width="198" height="44" rx="6" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.4" />
            <text x="543" y="34" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">↓ LR · clip grad · clamp log</text>
            <text x="543" y="49" textAnchor="middle" className="fill-[#625E57] text-[9px]">estabiliza pesos e BCE</text>

            {/* Symptom 2 */}
            <rect x="234" y="71" width="174" height="44" rx="6" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.5" />
            <text x="321" y="89" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">Loss travada</text>
            <text x="321" y="104" textAnchor="middle" className="fill-[#625E57] text-[9px]">não desce nunca</text>
            <line x1="408" y1="93" x2="438" y2="93" stroke="#1A1918" strokeWidth="1.3" markerEnd="url(#arr-dbg)" />
            <rect x="444" y="71" width="198" height="44" rx="6" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.4" />
            <text x="543" y="89" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">zero_grad · checar LR · ReLU</text>
            <text x="543" y="104" textAnchor="middle" className="fill-[#625E57] text-[9px]">reativa fluxo de gradiente</text>

            {/* Symptom 3 */}
            <rect x="234" y="126" width="174" height="44" rx="6" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.5" />
            <text x="321" y="144" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">Treino 100%, Teste 55%</text>
            <text x="321" y="159" textAnchor="middle" className="fill-[#625E57] text-[9px]">decorou ruído (overfit)</text>
            <line x1="408" y1="148" x2="438" y2="148" stroke="#1A1918" strokeWidth="1.3" markerEnd="url(#arr-dbg)" />
            <rect x="444" y="126" width="198" height="44" rx="6" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.4" />
            <text x="543" y="144" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">Dropout · L2/AdamW · dados</text>
            <text x="543" y="159" textAnchor="middle" className="fill-[#625E57] text-[9px]">recupera generalização</text>
          </svg>
        )}

        {type === 'image-tensors' && (
          <svg viewBox="0 0 660 190" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-img" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {/* Input image */}
            <rect x="20" y="42" width="136" height="106" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="88" y="64" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">IMAGEM COLORIDA</text>
            <rect x="46" y="76" width="84" height="48" rx="4" fill="#FBF9F5" stroke="#C9C3B8" />
            <rect x="52" y="82" width="24" height="36" fill="rgba(184, 74, 39,0.22)" />
            <rect x="76" y="82" width="24" height="36" fill="rgba(47, 111, 78,0.22)" />
            <rect x="100" y="82" width="24" height="36" fill="rgba(29, 78, 216,0.22)" />
            <text x="88" y="139" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">H × W × 3 (uint8)</text>

            <line x1="158" y1="95" x2="206" y2="95" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-img)" />
            <text x="182" y="84" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">÷ 255</text>

            {/* 3 separated RGB channels */}
            <rect x="212" y="32" width="204" height="126" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="314" y="53" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">3 CANAIS (R, G, B)</text>
            <rect x="236" y="70" width="66" height="58" rx="4" fill="rgba(184, 74, 39,0.14)" stroke="#B84A27" strokeWidth="1.4" />
            <text x="269" y="103" textAnchor="middle" className="fill-[#B84A27] font-mono text-[10px] font-bold">R</text>
            <rect x="280" y="78" width="66" height="58" rx="4" fill="rgba(47, 111, 78,0.14)" stroke="#2F6F4E" strokeWidth="1.4" />
            <text x="313" y="111" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">G</text>
            <rect x="324" y="86" width="66" height="58" rx="4" fill="rgba(29, 78, 216,0.14)" stroke="#1D4ED8" strokeWidth="1.4" />
            <text x="357" y="119" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">B</text>

            <line x1="418" y1="95" x2="466" y2="95" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-img)" />
            <text x="442" y="84" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">CHW</text>

            {/* Output PyTorch Tensor */}
            <rect x="472" y="42" width="168" height="106" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.7" />
            <text x="556" y="64" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">TENSOR PYTORCH</text>
            <text x="556" y="96" textAnchor="middle" className="fill-[#1A1918] font-mono text-[12px] font-bold">[N, 3, H, W]</text>
            <text x="556" y="116" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">float32 · normalizado</text>
            <text x="556" y="136" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">(x − média) / desvio</text>
          </svg>
        )}

        {type === 'conv2d' && (
          <svg viewBox="0 0 660 190" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-c2d" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
            </defs>
            {/* 5x5 input grid */}
            <text x="95" y="24" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">IMAGEM 5×5</text>
            <g transform="translate(30,36)">
              {Array.from({ length: 25 }).map((_, i) => {
                const r = Math.floor(i / 5);
                const c = i % 5;
                const hi = r < 3 && c < 3;
                return (
                  <rect
                    key={i}
                    x={c * 26}
                    y={r * 26}
                    width="24"
                    height="24"
                    rx="3"
                    fill={hi ? 'rgba(29, 78, 216,0.14)' : '#F3EFE8'}
                    stroke={hi ? '#1D4ED8' : '#C9C3B8'}
                    strokeWidth={hi ? 1.4 : 1}
                  />
                );
              })}
              <rect x="-1" y="-1" width="78" height="78" rx="4" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
            </g>

            <text x="200" y="108" textAnchor="middle" className="fill-[#1A1918] font-mono text-lg font-bold">∗</text>

            {/* 3x3 kernel */}
            <text x="275" y="24" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">KERNEL 3×3</text>
            <g transform="translate(230,52)">
              {[1, 0, -1, 1, 0, -1, 1, 0, -1].map((v, i) => {
                const r = Math.floor(i / 3);
                const c = i % 3;
                return (
                  <g key={i}>
                    <rect x={c * 30} y={r * 30} width="28" height="28" rx="4" fill={v > 0 ? 'rgba(29, 78, 216,0.12)' : v < 0 ? 'rgba(184, 74, 39,0.12)' : '#F3EFE8'} stroke="#1A1918" strokeWidth="1.2" />
                    <text x={c * 30 + 14} y={r * 30 + 18} textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-bold">{v}</text>
                  </g>
                );
              })}
            </g>
            <text x="275" y="164" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">mesmos 9 pesos em todo lugar</text>

            <line x1="334" y1="98" x2="392" y2="98" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#arr-c2d)" />
            <text x="363" y="86" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">Σ(x·w)+b</text>

            {/* 3x3 output */}
            <text x="466" y="24" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">MAPA DE SAÍDA 3×3</text>
            <g transform="translate(414,46)">
              {Array.from({ length: 9 }).map((_, i) => {
                const r = Math.floor(i / 3);
                const c = i % 3;
                const active = r === 0 && c === 0;
                return (
                  <rect
                    key={i}
                    x={c * 34}
                    y={r * 34}
                    width="32"
                    height="32"
                    rx="4"
                    fill={active ? 'rgba(47, 111, 78,0.22)' : '#F3EFE8'}
                    stroke={active ? '#2F6F4E' : '#C9C3B8'}
                    strokeWidth={active ? 2 : 1.1}
                  />
                );
              })}
            </g>
            <text x="580" y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">Equivariância</text>
            <text x="580" y="108" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">moveu a entrada →</text>
            <text x="580" y="122" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">move o mapa igual</text>
          </svg>
        )}

        {type === 'conv-arithmetic' && (
          <svg viewBox="0 0 660 185" className="mx-auto w-full max-w-[640px]">
            {/* Padding */}
            <rect x="18" y="20" width="194" height="145" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="115" y="42" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-semibold">PADDING (P = 1)</text>
            <g transform="translate(65,54)">
              {Array.from({ length: 25 }).map((_, i) => {
                const r = Math.floor(i / 5);
                const c = i % 5;
                const isPad = r === 0 || r === 4 || c === 0 || c === 4;
                return (
                  <rect key={i} x={c * 20} y={r * 20} width="18" height="18" rx="2" fill={isPad ? '#FBF9F5' : 'rgba(29, 78, 216,0.2)'} stroke={isPad ? '#625E57' : '#1D4ED8'} strokeDasharray={isPad ? '2 2' : undefined} />
                );
              })}
            </g>
            <text x="115" y="172" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">Borda de zeros preserva H × W</text>

            {/* Stride */}
            <rect x="233" y="20" width="194" height="145" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="330" y="42" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">STRIDE (S = 2)</text>
            <g transform="translate(270,62)">
              {Array.from({ length: 15 }).map((_, i) => {
                const r = Math.floor(i / 5);
                const c = i % 5;
                return <rect key={i} x={c * 24} y={r * 24} width="22" height="22" rx="2" fill="#FBF9F5" stroke="#C9C3B8" />;
              })}
              <rect x="0" y="0" width="70" height="70" rx="3" fill="rgba(47, 111, 78,0.12)" stroke="#2F6F4E" strokeWidth="2" />
              <rect x="48" y="0" width="70" height="70" rx="3" fill="none" stroke="#1D4ED8" strokeWidth="2" strokeDasharray="4 2" />
            </g>
            <text x="330" y="172" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">Pulo maior reduz o mapa pela metade</text>

            {/* Dilation */}
            <rect x="448" y="20" width="194" height="145" rx="8" fill="#F3EFE8" stroke="#E6E2DA" strokeWidth="1.4" />
            <text x="545" y="42" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">DILATION (D = 2)</text>
            <g transform="translate(495,54)">
              {Array.from({ length: 25 }).map((_, i) => {
                const r = Math.floor(i / 5);
                const c = i % 5;
                const hit = (r === 0 || r === 2 || r === 4) && (c === 0 || c === 2 || c === 4);
                return <rect key={i} x={c * 20} y={r * 20} width="18" height="18" rx="2" fill={hit ? 'rgba(184, 74, 39,0.28)' : '#FBF9F5'} stroke={hit ? '#B84A27' : '#C9C3B8'} strokeWidth={hit ? 1.5 : 1} />;
              })}
            </g>
            <text x="545" y="172" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">Kernel 3×3 enxerga área 5×5</text>
          </svg>
        )}

        {type === 'receptive-field' && (
          <svg viewBox="0 0 660 185" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-rf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            <rect x="20" y="34" width="136" height="114" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.5" />
            <text x="88" y="56" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">ENTRADA</text>
            <rect x="44" y="66" width="88" height="62" rx="4" fill="rgba(29, 78, 216,0.12)" stroke="#1D4ED8" strokeWidth="1.5" />
            <text x="88" y="101" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">7 × 7</text>
            <text x="88" y="140" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">[C_in, H, W]</text>

            <line x1="158" y1="90" x2="198" y2="90" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-rf)" />

            <rect x="202" y="44" width="118" height="94" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="261" y="66" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">CONV 3×3 #1</text>
            <text x="261" y="96" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">RF: 3×3</text>
            <text x="261" y="118" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">+ ReLU</text>

            <line x1="322" y1="90" x2="362" y2="90" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-rf)" />

            <rect x="366" y="44" width="118" height="94" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="425" y="66" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">CONV 3×3 #2</text>
            <text x="425" y="96" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">RF: 5×5</text>
            <text x="425" y="118" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">+ ReLU</text>

            <line x1="486" y1="90" x2="526" y2="90" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-rf)" />

            <rect x="530" y="44" width="112" height="94" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="586" y="66" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">CONV 3×3 #3</text>
            <text x="586" y="96" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">RF: 7×7</text>
            <text x="586" y="118" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">27C² vs 49C²!</text>
          </svg>
        )}

        {type === 'pooling-softmax' && (
          <svg viewBox="0 0 660 175" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-ps" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            <rect x="16" y="44" width="132" height="86" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="82" y="67" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">MAXPOOL 2×2</text>
            <text x="82" y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">4×4 → 2×2</text>
            <text x="82" y="112" textAnchor="middle" className="fill-[#625E57] text-[9px]">guarda o maior valor</text>

            <line x1="150" y1="87" x2="180" y2="87" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-ps)" />

            <rect x="184" y="44" width="128" height="86" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="248" y="67" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">FLATTEN</text>
            <text x="248" y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">[C, H, W] → [D]</text>
            <text x="248" y="112" textAnchor="middle" className="fill-[#625E57] text-[9px]">estica em vetor 1D</text>

            <line x1="314" y1="87" x2="344" y2="87" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-ps)" />

            <rect x="348" y="44" width="128" height="86" rx="8" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="412" y="67" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">LINEAR (LOGITS)</text>
            <text x="412" y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">[z₀, z₁, z₂]</text>
            <text x="412" y="112" textAnchor="middle" className="fill-[#625E57] text-[9px]">notas brutas</text>

            <line x1="478" y1="87" x2="508" y2="87" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-ps)" />

            <rect x="512" y="44" width="132" height="86" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="578" y="67" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">SOFTMAX</text>
            <text x="578" y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">Σ pᵢ = 100%</text>
            <text x="578" y="112" textAnchor="middle" className="fill-[#625E57] text-[9px]">prob. por classe</text>
          </svg>
        )}

        {type === 'cnn-arch' && (
          <svg viewBox="0 0 660 175" className="mx-auto w-full max-w-[640px]">
            <line x1="48" y1="106" x2="612" y2="106" stroke="#C9C3B8" strokeWidth="2" />
            {[
              { x: 96, year: '1998', name: 'LeNet-5', note: '60K params · MNIST', color: '#625E57' },
              { x: 252, year: '2012', name: 'AlexNet', note: '60M · ReLU + GPU', color: '#1D4ED8' },
              { x: 408, year: '2014', name: 'VGG-16', note: '138M · só 3×3', color: '#2F6F4E' },
              { x: 564, year: '2015', name: 'VGG-32?', note: 'degradação!', color: '#B84A27' },
            ].map((item) => (
              <g key={item.name}>
                <rect x={item.x - 66} y="32" width="132" height="58" rx="7" fill="#F3EFE8" stroke={item.color} strokeWidth="1.6" />
                <text x={item.x} y="54" textAnchor="middle" fill={item.color} className="font-mono text-[10.5px] font-bold">{item.name}</text>
                <text x={item.x} y="73" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">{item.note}</text>
                <circle cx={item.x} cy="106" r="5.5" fill={item.color} stroke="#FBF9F5" strokeWidth="1.5" />
                <text x={item.x} y="128" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">{item.year}</text>
              </g>
            ))}
            <text x="330" y="156" textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Mais camadas ajudaram até ~20 — depois a otimização falhou, abrindo caminho para a ResNet.
            </text>
          </svg>
        )}

        {type === 'resnet' && (
          <svg viewBox="0 0 660 190" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-res" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
              <marker id="arr-skip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
            </defs>
            {/* Input x */}
            <rect x="24" y="72" width="84" height="44" rx="7" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.7" />
            <text x="66" y="99" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-xs font-bold">x</text>

            {/* Main branch F(x) */}
            <line x1="108" y1="94" x2="178" y2="94" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-res)" />
            <rect x="184" y="64" width="120" height="60" rx="7" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.5" />
            <text x="244" y="89" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">Conv 3×3 + BN</text>
            <text x="244" y="108" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px]">+ ReLU</text>

            <line x1="304" y1="94" x2="342" y2="94" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-res)" />
            <rect x="348" y="64" width="120" height="60" rx="7" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.5" />
            <text x="408" y="89" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-semibold">Conv 3×3 + BN</text>
            <text x="408" y="108" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">saída F(x)</text>

            <line x1="468" y1="94" x2="500" y2="94" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-res)" />

            {/* Skip connection */}
            <path d="M 134 94 L 134 26 L 520 26 L 520 72" fill="none" stroke="#2F6F4E" strokeWidth="2.4" markerEnd="url(#arr-skip)" />
            <text x="330" y="19" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              Atalho de identidade (+ x) · ou Conv 1×1 se mudar shape
            </text>

            {/* Sum node */}
            <circle cx="520" cy="94" r="18" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="2.2" />
            <text x="520" y="99" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-base font-bold">+</text>

            <line x1="538" y1="94" x2="562" y2="94" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-res)" />
            <rect x="566" y="72" width="76" height="44" rx="7" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.7" />
            <text x="604" y="91" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">ReLU</text>
            <text x="604" y="107" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-bold">F(x)+x</text>

            <text x="330" y="160" textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Se o bloco não ajudar, basta aprender F(x) = 0 e passar x direto — gradiente atravessa 100+ camadas.
            </text>
          </svg>
        )}

        {type === 'cnn-lab' && (
          <svg viewBox="0 0 660 155" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-clab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {[
              { x: 18, w: 128, top: 'DESENHO 8×8', bot: 'pixels 0 ou 1', color: '#1A1918' },
              { x: 174, w: 138, top: 'KERNEL 3×3', bot: 'preset ou editável', color: '#B84A27' },
              { x: 340, w: 136, top: 'CONV + ReLU', bot: 'mapa 6×6', color: '#1D4ED8' },
              { x: 504, w: 138, top: 'MAXPOOL 2×2', bot: 'mapa 3×3 final', color: '#2F6F4E' },
            ].map((b, i) => (
              <g key={b.top}>
                <rect x={b.x} y="42" width={b.w} height="70" rx="8" fill="#F3EFE8" stroke={b.color} strokeWidth="1.6" />
                <text x={b.x + b.w / 2} y="70" textAnchor="middle" fill={b.color} className="font-mono text-[9.5px] font-semibold">{b.top}</text>
                <text x={b.x + b.w / 2} y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">{b.bot}</text>
                {i < 3 && (
                  <line x1={b.x + b.w + 2} y1="77" x2={b.x + b.w + 24} y2="77" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-clab)" />
                )}
              </g>
            ))}
          </svg>
        )}

        {type === 'bpe-tokenization' && (
          <svg viewBox="0 0 660 165" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-bpe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {[
              { x: 16, w: 132, top: 'TEXTO CRU', bot: '"aaabdaaabac"', color: '#1A1918' },
              { x: 176, w: 140, top: 'BYTES UTF-8', bot: '[97,97,97,98…]', color: '#625E57' },
              { x: 344, w: 142, top: 'FUSÕES BPE', bot: 'aa → 256 (mais freq.)', color: '#1D4ED8' },
              { x: 514, w: 130, top: 'TOKENS FINAIS', bot: '[258,100,258,97,99]', color: '#2F6F4E' },
            ].map((b, i) => (
              <g key={b.top}>
                <rect x={b.x} y="44" width={b.w} height="74" rx="8" fill="#F3EFE8" stroke={b.color} strokeWidth="1.6" />
                <text x={b.x + b.w / 2} y="71" textAnchor="middle" fill={b.color} className="font-mono text-[9.5px] font-semibold">{b.top}</text>
                <text x={b.x + b.w / 2} y="95" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-bold">{b.bot}</text>
                {i < 3 && (
                  <line x1={b.x + b.w + 2} y1="81" x2={b.x + b.w + 26} y2="81" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-bpe)" />
                )}
              </g>
            ))}
            <text x="330" y="144" textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Sem tokens desconhecidos (&lt;unk&gt;): qualquer texto, acento ou emoji vira bytes 0–255 e depois subpalavras.
            </text>
          </svg>
        )}

        {type === 'cosine-word2vec' && (
          <svg viewBox="0 0 660 185" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-cos-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
              <marker id="arr-cos-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
              <marker id="arr-cos-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
              </marker>
            </defs>
            {/* Left: angle = similarity */}
            <rect x="20" y="18" width="290" height="150" rx="8" fill="#F3EFE8" stroke="#E6E2DA" />
            <text x="165" y="38" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
              ÂNGULO θ = SIMILARIDADE
            </text>
            <line x1="76" y1="142" x2="256" y2="142" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="76" y1="142" x2="76" y2="54" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="76" y1="142" x2="226" y2="76" stroke="#1D4ED8" strokeWidth="2.2" markerEnd="url(#arr-cos-b)" />
            <text x="234" y="75" className="fill-[#1D4ED8] font-mono text-[9.5px] font-bold">gato</text>
            <line x1="76" y1="142" x2="232" y2="98" stroke="#2F6F4E" strokeWidth="2.2" markerEnd="url(#arr-cos-g)" />
            <text x="240" y="102" className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold">cão</text>
            <line x1="76" y1="142" x2="100" y2="62" stroke="#B84A27" strokeWidth="2.2" markerEnd="url(#arr-cos-r)" />
            <text x="108" y="64" className="fill-[#B84A27] font-mono text-[9.5px] font-bold">geladeira</text>

            {/* Right: parallelogram analogy */}
            <rect x="342" y="18" width="298" height="150" rx="8" fill="#F3EFE8" stroke="#E6E2DA" />
            <text x="491" y="38" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
              ARITMÉTICA DE SIGNIFICADO
            </text>
            <circle cx="406" cy="128" r="5.5" fill="#625E57" />
            <text x="406" y="146" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">homem</text>
            <circle cx="570" cy="128" r="5.5" fill="#625E57" />
            <text x="570" y="146" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">mulher</text>
            <circle cx="430" cy="68" r="6" fill="#1D4ED8" />
            <text x="430" y="57" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-bold">rei</text>
            <circle cx="594" cy="68" r="6.5" fill="#2F6F4E" />
            <text x="594" y="57" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold">rainha</text>
            <line x1="412" y1="128" x2="564" y2="128" stroke="#1A1918" strokeWidth="1.5" strokeDasharray="4 2" />
            <line x1="436" y1="68" x2="587" y2="68" stroke="#2F6F4E" strokeWidth="2" markerEnd="url(#arr-cos-g)" />
            <line x1="408" y1="122" x2="428" y2="74" stroke="#1D4ED8" strokeWidth="1.6" markerEnd="url(#arr-cos-b)" />
            <line x1="572" y1="122" x2="592" y2="74" stroke="#2F6F4E" strokeWidth="1.6" markerEnd="url(#arr-cos-g)" />
          </svg>
        )}

        {type === 'positional-encoding' && (
          <svg viewBox="0 0 660 165" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-pe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            <rect x="24" y="42" width="166" height="80" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
            <text x="107" y="70" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-semibold">TOKEN EMBEDDING</text>
            <text x="107" y="94" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">E_tok("gato")</text>

            <text x="218" y="90" textAnchor="middle" className="fill-[#1A1918] font-mono text-2xl font-bold">+</text>

            <rect x="246" y="42" width="166" height="80" rx="8" fill="#F3EFE8" stroke="#B84A27" strokeWidth="1.6" />
            <text x="329" y="70" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">POSITIONAL ENCODING</text>
            <text x="329" y="94" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">PE(posição = 1)</text>

            <line x1="414" y1="82" x2="458" y2="82" stroke="#1A1918" strokeWidth="1.8" markerEnd="url(#arr-pe)" />

            <rect x="464" y="42" width="172" height="80" rx="8" fill="#F3EFE8" stroke="#2F6F4E" strokeWidth="1.8" />
            <text x="550" y="70" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">ENTRADA FINAL</text>
            <text x="550" y="94" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">[B, T, d_model]</text>

            <text x="330" y="148" textAnchor="middle" className="fill-[#625E57] text-[10px]">
              Agora "gato" na posição 1 e "gato" na posição 4 geram vetores distintos — preservando quem agiu sobre quem.
            </text>
          </svg>
        )}

        {type === 'rnn' && (
          <svg viewBox="0 0 660 175" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-rnn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
            </defs>
            {['t=1 ("O")', 't=2 ("gato")', 't=3 ("fugiu")', 't=4 ("rápido")'].map((lbl, i) => {
              const cx = 100 + i * 150;
              return (
                <g key={lbl}>
                  <rect x={cx - 46} y="56" width="92" height="48" rx="8" fill="#F3EFE8" stroke="#1D4ED8" strokeWidth="1.6" />
                  <text x={cx} y="85" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[11px] font-bold">
                    h{i + 1} (tanh)
                  </text>
                  <line x1={cx} y1="138" x2={cx} y2="106" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-rnn)" />
                  <text x={cx} y="154" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
                    {lbl}
                  </text>
                  {i < 3 && (
                    <line x1={cx + 46} y1="80" x2={cx + 102} y2="80" stroke="#1D4ED8" strokeWidth="2" markerEnd="url(#arr-rnn)" />
                  )}
                </g>
              );
            })}
            <text x="330" y="30" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">
              Mesmos pesos W_h e W_x em cada passo · memória antiga vai se diluindo em frases longas
            </text>
          </svg>
        )}

        {type === 'lstm' && (
          <svg viewBox="0 0 660 185" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-lstm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
            </defs>
            {/* Outer cell box */}
            <rect x="86" y="28" width="488" height="128" rx="10" fill="#F3EFE8" stroke="#C9C3B8" strokeWidth="1.5" />
            {/* Conveyor belt C_t */}
            <line x1="26" y1="56" x2="634" y2="56" stroke="#2F6F4E" strokeWidth="3.5" markerEnd="url(#arr-lstm)" />
            <text x="48" y="46" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">C(t−1)</text>
            <text x="610" y="46" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">C(t)</text>
            <text x="330" y="20" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              Esteira de memória longa C_t (informação flui quase intacta)
            </text>

            {/* 3 gates */}
            {[
              { x: 185, title: 'Forget (f)', desc: '0 apaga · 1 mantém', color: '#B84A27', op: '×' },
              { x: 330, title: 'Input (i + C̃)', desc: 'grava info nova', color: '#1D4ED8', op: '+' },
              { x: 475, title: 'Output (o)', desc: 'filtra saída h(t)', color: '#1A1918', op: '×' },
            ].map((g) => (
              <g key={g.title}>
                <circle cx={g.x} cy="56" r="12" fill="#FBF9F5" stroke={g.color} strokeWidth="2" />
                <text x={g.x} y="60.5" textAnchor="middle" fill={g.color} className="font-mono text-sm font-bold">{g.op}</text>
                <line x1={g.x} y1="98" x2={g.x} y2="70" stroke={g.color} strokeWidth="1.6" />
                <rect x={g.x - 58} y="98" width="116" height="44" rx="6" fill="#FBF9F5" stroke={g.color} strokeWidth="1.5" />
                <text x={g.x} y="116" textAnchor="middle" fill={g.color} className="font-mono text-[9.5px] font-bold">{g.title}</text>
                <text x={g.x} y="132" textAnchor="middle" className="fill-[#625E57] text-[9px]">{g.desc}</text>
              </g>
            ))}
          </svg>
        )}

        {type === 'seq-lab' && (
          <svg viewBox="0 0 660 155" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-sl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {[
              { x: 24, w: 184, top: 'ABA 1 · TIKTOKENIZER', bot: 'BPE ao vivo em PT-BR', color: '#1D4ED8' },
              { x: 238, w: 184, top: 'ABA 2 · WORD2VEC', bot: 'cos(θ) e A − B + C', color: '#2F6F4E' },
              { x: 452, w: 184, top: 'PRÓXIMO MÓDULO', bot: 'Attention & Transformers', color: '#B84A27' },
            ].map((b, i) => (
              <g key={b.top}>
                <rect x={b.x} y="42" width={b.w} height="70" rx="8" fill="#F3EFE8" stroke={b.color} strokeWidth="1.6" />
                <text x={b.x + b.w / 2} y="70" textAnchor="middle" fill={b.color} className="font-mono text-[9.5px] font-semibold">{b.top}</text>
                <text x={b.x + b.w / 2} y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">{b.bot}</text>
                {i < 2 && (
                  <line x1={b.x + b.w + 2} y1="77" x2={b.x + b.w + 26} y2="77" stroke="#1A1918" strokeWidth="1.6" markerEnd="url(#arr-sl)" />
                )}
              </g>
            ))}
          </svg>
        )}

        {type === 'self-attention' && (
          <svg viewBox="0 0 660 198" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-sa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
            </defs>

            {/* Weighted arcs from "banco" to context tokens */}
            <path d="M 330 84 Q 210 24 90 84" fill="none" stroke="#1D4ED8" strokeWidth="2.4" opacity="0.6" />
            <text x="206" y="47" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9px] font-bold">24%</text>

            <path d="M 330 84 Q 270 54 210 84" fill="none" stroke="#625E57" strokeWidth="1.1" strokeDasharray="3 2" />
            <text x="270" y="64" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">4%</text>

            <path d="M 330 84 Q 390 54 450 84" fill="none" stroke="#625E57" strokeWidth="1.1" strokeDasharray="3 2" />
            <text x="390" y="64" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">4%</text>

            <path d="M 330 84 Q 450 18 570 84" fill="none" stroke="#2F6F4E" strokeWidth="4.2" opacity="0.88" />
            <text x="456" y="42" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold">58%</text>

            {/* Token boxes */}
            {[
              { cx: 90, word: 'Sentei', note: 'ação física', color: '#1D4ED8' },
              { cx: 210, word: 'no', note: 'conector', color: '#625E57' },
              { cx: 330, word: 'banco', note: 'em foco (10%)', color: '#B84A27' },
              { cx: 450, word: 'da', note: 'conector', color: '#625E57' },
              { cx: 570, word: 'praça', note: 'âncora forte', color: '#2F6F4E' },
            ].map((tok) => (
              <g key={tok.word}>
                <rect
                  x={tok.cx - 46}
                  y="86"
                  width="92"
                  height="38"
                  rx="6"
                  fill={tok.word === 'banco' ? '#FBF9F5' : '#F3EFE8'}
                  stroke={tok.color}
                  strokeWidth={tok.word === 'banco' || tok.word === 'praça' ? 2 : 1.3}
                />
                <text x={tok.cx} y="109" textAnchor="middle" fill="#1A1918" className="font-mono text-[11px] font-bold">
                  {tok.word}
                </text>
                <text x={tok.cx} y="138" textAnchor="middle" fill="#625E57" className="font-mono text-[8.5px]">
                  {tok.note}
                </text>
              </g>
            ))}

            {/* Output contextual vector */}
            <line x1="330" y1="146" x2="330" y2="161" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-sa)" />
            <rect x="96" y="163" width="468" height="28" rx="6" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="1.5" />
            <text x="330" y="181" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
              Novo vetor de "banco" = soma ponderada → sentido: assento de parque
            </text>
          </svg>
        )}

        {type === 'multi-head' && (
          <svg viewBox="0 0 660 205" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-mh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {/* Input X */}
            <rect x="18" y="64" width="88" height="72" rx="7" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.6" />
            <text x="62" y="96" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">X</text>
            <text x="62" y="114" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">[n, d_model]</text>

            {/* Split arrows */}
            <line x1="106" y1="84" x2="136" y2="54" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-mh)" />
            <line x1="106" y1="116" x2="136" y2="146" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-mh)" />

            {/* Head 1 */}
            <rect x="140" y="22" width="198" height="62" rx="7" fill="#FBF9F5" stroke="#1D4ED8" strokeWidth="1.7" />
            <text x="239" y="45" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">Cabeça 1 · Gramática</text>
            <text x="239" y="62" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">sujeito ↔ verbo · [n, d_head]</text>
            <text x="239" y="76" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8px]">+ Máscara Causal (j &gt; i = −∞)</text>

            {/* Head 2 */}
            <rect x="140" y="116" width="198" height="62" rx="7" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="1.7" />
            <text x="239" y="139" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">Cabeça 2 · Local</text>
            <text x="239" y="156" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">vizinhos próximos · [n, d_head]</text>
            <text x="239" y="170" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8px]">+ Máscara Causal (j &gt; i = −∞)</text>

            {/* Merge arrows */}
            <line x1="338" y1="54" x2="368" y2="86" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-mh)" />
            <line x1="338" y1="146" x2="368" y2="114" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-mh)" />

            {/* Concat */}
            <rect x="372" y="64" width="102" height="72" rx="7" fill="#F3EFE8" stroke="#1A1918" strokeWidth="1.5" />
            <text x="423" y="95" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10.5px] font-bold">Concat</text>
            <text x="423" y="114" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">[n, h·d_head]</text>

            <line x1="474" y1="100" x2="508" y2="100" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-mh)" />

            {/* Projection W_o */}
            <rect x="514" y="64" width="128" height="72" rx="7" fill="#FBF9F5" stroke="#1D4ED8" strokeWidth="1.8" />
            <text x="578" y="92" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10.5px] font-bold">Projeção W_o</text>
            <text x="578" y="110" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">mistura cabeças</text>
            <text x="578" y="125" textAnchor="middle" className="fill-[#1A1918] font-mono text-[8.5px] font-semibold">[n, d_model]</text>

            <text x="330" y="197" textAnchor="middle" className="fill-[#625E57] text-[9px]">
              Cada cabeça aprende um padrão em paralelo; depois Concat + W_o fundem tudo no formato original.
            </text>
          </svg>
        )}

        {type === 'transformer-block' && (
          <svg viewBox="0 0 660 206" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-tb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
              <marker id="arr-tb-res" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
            </defs>

            {/* Outer block frame */}
            <rect x="78" y="20" width="504" height="162" rx="10" fill="#F3EFE8" stroke="#C9C3B8" strokeWidth="1.5" strokeDasharray="5 3" />
            <text x="330" y="38" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
              1 Bloco Transformer Pre-Norm · Shape constante [B, T, d_model] (empilhado N×)
            </text>

            {/* Residual 1 */}
            <path d="M 96 106 L 96 58 L 302 58 L 302 88" fill="none" stroke="#2F6F4E" strokeWidth="2.2" markerEnd="url(#arr-tb-res)" />
            <text x="199" y="52" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">residual (+ x)</text>

            {/* Residual 2 */}
            <path d="M 332 106 L 332 58 L 542 58 L 542 88" fill="none" stroke="#2F6F4E" strokeWidth="2.2" markerEnd="url(#arr-tb-res)" />
            <text x="437" y="52" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">residual (+ h)</text>

            {/* Input x */}
            <rect x="14" y="88" width="54" height="36" rx="5" fill="#FBF9F5" stroke="#1A1918" strokeWidth="1.5" />
            <text x="41" y="110" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">x</text>
            <line x1="68" y1="106" x2="108" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            {/* Sublayer 1 */}
            <rect x="114" y="88" width="76" height="36" rx="5" fill="#FBF9F5" stroke="#625E57" strokeWidth="1.4" />
            <text x="152" y="109" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">Pre-LN</text>
            <line x1="190" y1="106" x2="204" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            <rect x="208" y="84" width="66" height="44" rx="5" fill="#FBF9F5" stroke="#1D4ED8" strokeWidth="1.7" />
            <text x="241" y="104" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[9.5px] font-bold">MHA</text>
            <text x="241" y="118" textAnchor="middle" className="fill-[#625E57] font-mono text-[7.5px]">atenção</text>
            <line x1="274" y1="106" x2="286" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            <circle cx="302" cy="106" r="14" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="2" />
            <text x="302" y="111" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-sm font-bold">+</text>
            <line x1="316" y1="106" x2="346" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            {/* Sublayer 2 */}
            <rect x="352" y="88" width="76" height="36" rx="5" fill="#FBF9F5" stroke="#625E57" strokeWidth="1.4" />
            <text x="390" y="109" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">Pre-LN</text>
            <line x1="428" y1="106" x2="442" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            <rect x="446" y="84" width="66" height="44" rx="5" fill="#FBF9F5" stroke="#B84A27" strokeWidth="1.7" />
            <text x="479" y="104" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-bold">FFN</text>
            <text x="479" y="118" textAnchor="middle" className="fill-[#625E57] font-mono text-[7.5px]">MLP 4×d</text>
            <line x1="512" y1="106" x2="526" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            <circle cx="542" cy="106" r="14" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="2" />
            <text x="542" y="111" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-sm font-bold">+</text>
            <line x1="556" y1="106" x2="590" y2="106" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tb)" />

            {/* Output */}
            <rect x="594" y="88" width="54" height="36" rx="5" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="1.7" />
            <text x="621" y="110" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[11px] font-bold">out</text>

            {/* Bottom role captions */}
            <text x="200" y="156" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[8.5px] font-semibold">
              1. Mistura informação ENTRE tokens
            </text>
            <text x="442" y="156" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px] font-semibold">
              2. Processa CADA token isoladamente
            </text>
            <text x="330" y="196" textAnchor="middle" className="fill-[#625E57] text-[9.5px]">
              GPT-3 usa 96 blocos desse empilhados; Llama 3 8B usa 32 blocos com RMSNorm, SwiGLU e GQA.
            </text>
          </svg>
        )}

        {type === 'transformer-lab' && (
          <svg viewBox="0 0 660 155" className="mx-auto w-full max-w-[640px]">
            <defs>
              <marker id="arr-tl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {[
              { x: 18, w: 142, top: 'TOKENS & HOVER', bot: 'arcos ponderados', color: '#1D4ED8' },
              { x: 184, w: 142, top: 'ESCALA 1/√d_k', bot: 'evita saturação', color: '#625E57' },
              { x: 350, w: 142, top: 'MÁSCARA CAUSAL', bot: 'j > i → peso 0.00', color: '#B84A27' },
              { x: 516, w: 126, top: 'TEMPERATURA', bot: 'foca ou suaviza', color: '#2F6F4E' },
            ].map((b, i) => (
              <g key={b.top}>
                <rect x={b.x} y="42" width={b.w} height="70" rx="8" fill="#F3EFE8" stroke={b.color} strokeWidth="1.6" />
                <text x={b.x + b.w / 2} y="70" textAnchor="middle" fill={b.color} className="font-mono text-[9px] font-semibold">{b.top}</text>
                <text x={b.x + b.w / 2} y="92" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-bold">{b.bot}</text>
                {i < 3 && (
                  <line x1={b.x + b.w + 2} y1="77" x2={b.x + b.w + 20} y2="77" stroke="#1A1918" strokeWidth="1.5" markerEnd="url(#arr-tl)" />
                )}
              </g>
            ))}
          </svg>
        )}

        {(type === 'transfer-learning' ||
          type === 'fine-tuning-sft' ||
          type === 'llm-sampling' ||
          type === 'kv-cache' ||
          type === 'lora' ||
          type === 'quantization' ||
          type === 'context-window') && (
          <svg viewBox="0 0 680 150" className="mx-auto w-full max-w-[760px]">
            <defs>
              <marker id="arr-m5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>
            {(type === 'context-window'
              ? [
                  { x: 24, w: 136, top: 'System Prompt', bot: 'regras fixas', stroke: '#1A1918' },
                  { x: 192, w: 136, top: 'Histórico', bot: 'turnos anteriores', stroke: '#625E57' },
                  { x: 360, w: 140, top: 'Docs / Contexto', bot: 'texto colado', stroke: '#1D4ED8' },
                  { x: 532, w: 124, top: 'Resposta', bot: 'soma ≤ T_max', stroke: '#B84A27' },
                ]
              : type === 'transfer-learning'
              ? [
                  { x: 24, w: 136, top: 'Imagem [3,224,224]', bot: 'novo domínio', stroke: '#1A1918' },
                  { x: 192, w: 136, top: 'Backbone', bot: 'congelado (ImageNet)', stroke: '#625E57' },
                  { x: 360, w: 140, top: 'Vetor [512]', bot: 'bordas + texturas', stroke: '#1D4ED8' },
                  { x: 532, w: 124, top: 'Nova Cabeça', bot: 'Linear [512 → K]', stroke: '#1D4ED8' },
                ]
              : type === 'fine-tuning-sft'
                ? [
                    { x: 24, w: 136, top: 'Modelo Base', bot: 'só completa texto', stroke: '#625E57' },
                    { x: 192, w: 136, top: 'Pares SFT', bot: 'Instrução → Resposta', stroke: '#1D4ED8' },
                    { x: 360, w: 140, top: 'Loss mascarada', bot: 'só na resposta', stroke: '#B84A27' },
                    { x: 532, w: 124, top: 'Assistente', bot: 'segue instruções', stroke: '#1D4ED8' },
                  ]
                : type === 'llm-sampling'
              ? [
                  { x: 24, w: 136, top: 'Logits [V]', bot: 'saída do LM Head', stroke: '#1A1918' },
                  { x: 192, w: 136, top: '÷ Temperatura', bot: 'foca ou suaviza', stroke: '#1D4ED8' },
                  { x: 360, w: 140, top: 'Top-k / Top-p', bot: 'corta a cauda', stroke: '#B84A27' },
                  { x: 532, w: 124, top: 'Softmax', bot: 'sorteia 1 token', stroke: '#1D4ED8' },
                ]
              : type === 'kv-cache'
                ? [
                    { x: 24, w: 136, top: 'Token novo x_t', bot: 'apenas 1 posição', stroke: '#1D4ED8' },
                    { x: 192, w: 136, top: 'Projeta k_t, v_t', bot: 'sem recomputar tudo', stroke: '#1A1918' },
                    { x: 360, w: 140, top: 'Concat KV Cache', bot: 'ocupa VRAM linear', stroke: '#B84A27' },
                    { x: 532, w: 124, top: 'Atenção', bot: 'q_t · K_cacheᵀ', stroke: '#1D4ED8' },
                  ]
                : type === 'lora'
                  ? [
                      { x: 24, w: 136, top: 'Entrada x', bot: 'shape [d]', stroke: '#1A1918' },
                      { x: 192, w: 136, top: 'W congelada', bot: '0 gradientes', stroke: '#625E57' },
                      { x: 360, w: 140, top: '(α/r) · B · A', bot: 'posto baixo r', stroke: '#1D4ED8' },
                      { x: 532, w: 124, top: 'Soma final', bot: 'W·x + ΔW·x', stroke: '#1D4ED8' },
                    ]
                  : type === 'quantization'
                    ? [
                        { x: 24, w: 136, top: 'Peso w (FP32)', bot: '4 bytes/param', stroke: '#1A1918' },
                        { x: 192, w: 136, top: 'Divide por s', bot: 'escala do bloco', stroke: '#625E57' },
                        { x: 360, w: 140, top: 'round → INT4/8', bot: '0,5 a 1 byte', stroke: '#1D4ED8' },
                        { x: 532, w: 124, top: 'Reconstrução', bot: 'ŵ = q·s (± Δ)', stroke: '#B84A27' },
                      ]
                    : [
                        { x: 24, w: 136, top: 'Pergunta q', bot: 'vira embedding', stroke: '#1D4ED8' },
                        { x: 192, w: 136, top: 'Cosseno', bot: 'busca na base', stroke: '#1A1918' },
                        { x: 360, w: 140, top: 'Top-k ≤ budget', bot: 'cabe na janela', stroke: '#B84A27' },
                        { x: 532, w: 124, top: 'LLM gera', bot: 'resposta ancorada', stroke: '#1D4ED8' },
                      ]
            ).map((b, i) => (
              <g key={b.top}>
                <rect
                  x={b.x}
                  y="40"
                  width={b.w}
                  height="68"
                  rx="4"
                  fill="#F3EFE8"
                  stroke={b.stroke}
                  strokeWidth="1.4"
                />
                <text
                  x={b.x + b.w / 2}
                  y="68"
                  textAnchor="middle"
                  fill={b.stroke}
                  className="font-mono text-[10px] font-medium"
                >
                  {b.top}
                </text>
                <text
                  x={b.x + b.w / 2}
                  y="90"
                  textAnchor="middle"
                  className="fill-[#1A1918] font-mono text-[9.5px]"
                >
                  {b.bot}
                </text>
                {i < 3 && (
                  <line
                    x1={b.x + b.w + 2}
                    y1="74"
                    x2={b.x + b.w + 28}
                    y2="74"
                    stroke="#1A1918"
                    strokeWidth="1.3"
                    markerEnd="url(#arr-m5)"
                  />
                )}
              </g>
            ))}
          </svg>
        )}

        {type === 'rag-context' && (
          <svg viewBox="0 0 680 220" className="mx-auto w-full max-w-[760px]">
            <defs>
              <marker id="arr-rag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
              </marker>
            </defs>

            {/* Fase 1: Offline */}
            <text x="24" y="20" className="fill-[#625E57] font-mono text-[10px] font-medium">
              Fase 1 · Offline (preparação da base)
            </text>
            {[
              { x: 24, w: 136, top: 'Documentos', bot: 'PDFs, manuais', stroke: '#625E57' },
              { x: 192, w: 136, top: 'Chunking', bot: 'fatia em trechos', stroke: '#1A1918' },
              { x: 360, w: 140, top: 'Embeddings', bot: 'trecho → vetor d', stroke: '#1D4ED8' },
              { x: 532, w: 124, top: 'Banco Vetorial', bot: 'índice salvo', stroke: '#1D4ED8' },
            ].map((b, i) => (
              <g key={`off-${b.top}`}>
                <rect x={b.x} y="30" width={b.w} height="58" rx="4" fill="#F3EFE8" stroke={b.stroke} strokeWidth="1.3" />
                <text x={b.x + b.w / 2} y="54" textAnchor="middle" fill={b.stroke} className="font-mono text-[10px] font-medium">
                  {b.top}
                </text>
                <text x={b.x + b.w / 2} y="73" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9px]">
                  {b.bot}
                </text>
                {i < 3 && (
                  <line x1={b.x + b.w + 2} y1="59" x2={b.x + b.w + 28} y2="59" stroke="#1A1918" strokeWidth="1.2" markerEnd="url(#arr-rag)" />
                )}
              </g>
            ))}

            {/* Divider */}
            <line x1="24" y1="108" x2="656" y2="108" stroke="#E6E2DA" strokeDasharray="4 4" />

            {/* Fase 2: Online */}
            <text x="24" y="128" className="fill-[#1D4ED8] font-mono text-[10px] font-medium">
              Fase 2 · Online (hora da pergunta)
            </text>
            {[
              { x: 24, w: 136, top: 'Pergunta → q', bot: 'mesmo embedding', stroke: '#1D4ED8' },
              { x: 192, w: 136, top: 'Busca Cosseno', bot: 'cos(q, d) no banco', stroke: '#1D4ED8' },
              { x: 360, w: 140, top: 'Top-k trechos', bot: 'cabe na janela', stroke: '#B84A27' },
              { x: 532, w: 124, top: 'Prompt → LLM', bot: 'resposta com fonte', stroke: '#1A1918' },
            ].map((b, i) => (
              <g key={`on-${b.top}`}>
                <rect x={b.x} y="138" width={b.w} height="58" rx="4" fill="#F3EFE8" stroke={b.stroke} strokeWidth="1.3" />
                <text x={b.x + b.w / 2} y="162" textAnchor="middle" fill={b.stroke} className="font-mono text-[10px] font-medium">
                  {b.top}
                </text>
                <text x={b.x + b.w / 2} y="181" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9px]">
                  {b.bot}
                </text>
                {i < 3 && (
                  <line x1={b.x + b.w + 2} y1="167" x2={b.x + b.w + 28} y2="167" stroke="#1A1918" strokeWidth="1.2" markerEnd="url(#arr-rag)" />
                )}
              </g>
            ))}
          </svg>
        )}
      </div>

      {caption && (
        <figcaption className="mx-auto mt-4 max-w-[65ch] border-t border-[#E6E2DA] pt-3 text-center text-xs leading-relaxed text-[#625E57]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
