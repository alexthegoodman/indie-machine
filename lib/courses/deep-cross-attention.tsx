import type { Course } from "./types";
import { Bullets, Formula, Lead, Note, P, Table } from "@/components/courses/Prose";
import { CodeBlock, CodeCompare, courseSnippet } from "@/components/courses/Code";
import { MermaidBlock } from "@/components/MermaidBlock";
import { DcaStackStepper } from "@/components/courses/viz/DcaStackStepper";
import { DcaMixExplorer } from "@/components/courses/viz/DcaMixExplorer";
import { DcaParamCalc } from "@/components/courses/viz/DcaParamCalc";
import { LiveDca } from "@/components/courses/viz/DcaLive";

const PAPER = "https://arxiv.org/abs/2502.06785";

// yumon-pet src/brain/dca.rs, DcaGrn::mix (verbatim).
const RUST_GRN_MIX = `
pub fn mix(&self, g: Tensor<B, 4>, g_hat: Tensor<B, 4>) -> Tensor<B, 3> {
    let [batch, seq, slots, width] = g.dims();
    let score = relu((g_hat * self.w.val().reshape([1, 1, 1, width])).sum_dim(3));
    let weights = self.b.val().reshape([1, 1, slots, width]) + score;
    (g * weights).sum_dim(2).reshape([batch, seq, width])
}`;

// yumon-pet src/brain/dca.rs, DcaStack::push and DcaStack::stacked (verbatim).
const RUST_STACK = `
pub fn push(&mut self, out: Tensor<B, 3>) {
    self.total = self.total.clone() + out.clone();
    self.recent.push_front(out);
    if self.recent.len() > self.config.k {
        let old = self.recent.pop_back().unwrap();
        self.middle = Some(match self.middle.take() { Some(m) => m + old, None => old });
    }
}

pub fn stacked(&self) -> (Tensor<B, 4>, Tensor<B, 4>) {
    let zeros = || self.input.zeros_like();
    let mut entries = vec![self.input.clone()];
    if self.config.prelude { entries.push(self.prelude.clone().unwrap_or_else(zeros)); }
    debug_assert_eq!(entries.len(), self.config.middle());
    entries.push(self.middle.clone().unwrap_or_else(zeros));
    entries.extend((0..self.config.k).map(|i| self.recent.get(i).cloned().unwrap_or_else(zeros)));
    let g = Tensor::stack::<4>(entries, 2);
    let g_hat = if self.config.score_norm {
        g.clone() / (g.clone().powf_scalar(2.0).mean_dim(3) + 1e-6).sqrt()
    } else {
        g.clone()
    };
    (g, g_hat)
}`;

// yumon-pet src/brain/decoder_model.rs, DecBlock::forward_dca (verbatim).
const RUST_BLOCK = `
fn forward_dca(&self, [xq, xk, xv]: [Tensor<B, 3>; 3], rope: &RopeTables<B>, maps: BlockMaps<B>,
    slot: Option<&mut KvSlot<B>>) -> Tensor<B, 3> {
    let normed = [self.attn_norm.forward(xq.clone()), self.attn_norm.forward(xk), self.attn_norm.forward(xv)];
    let Qkv { q, k, v, gate } = self.qkv_normed(normed, rope, maps);
    let attn = match slot {
        Some(slot) => cached_attention(q, k, v, slot),
        None => causal_flash_attention(q, k, v),
    };
    let (_, attn, _, mlp_out) = self.attend_mlp(xq, attn, gate, maps, None);
    attn + mlp_out
}`;

const STACK_FLOW = `flowchart LR
  I["input (embeddings)"] --> S["Stack G: [batch, seq, slots, width]"]
  P["prelude (core pass 1)"] --> S
  M["middle (sum of older blocks)"] --> S
  R["recent[0..k-1] (last k blocks)"] --> S
  S --> GQ["GRN q"]
  S --> GK["GRN k"]
  S --> GV["GRN v"]
  GQ --> B["forward_dca(xq, xk, xv)"]
  GK --> B
  GV --> B
  B -->|"out = attn + mlp"| PUSH["push to recent[0]"]
  PUSH -->|"oldest past k"| M`;

const BLOCK_FLOW = `flowchart LR
  XQ["mix q: xq"] --> NQ["attn_norm"] --> PQ["W_q + RoPE"] --> ATTN["Attention (+ gate from xq)"]
  XK["mix k: xk"] --> NK["attn_norm"] --> PK["W_k + RoPE"] --> ATTN
  XV["mix v: xv"] --> NV["attn_norm"] --> PV["W_v"] --> ATTN
  XQ --> ADD1(("+"))
  ATTN --> ADD1
  ADD1 --> FN["ffn_norm"] --> MLP["MLP"] --> ADD2(("+"))
  ATTN --> ADD2
  ADD2 --> OUT["out = attn + mlp (to stack)"]`;

export const dcaCourse: Course = {
  slug: "deep-cross-attention",
  title: "The DeepCrossAttention Course",
  tagline: "Supercharging transformer residual connections, from stack to GRN mix.",
  description:
    "A free, interactive course on DeepCrossAttention (k-DCA): replacing the plain residual sum with a fixed-slot depth stack, GRN-v3 mixes for Q/K/V, score normalization, looped cores, and our Rust Burn + Hyperfield (TypeScript) implementations.",
  intro: (
    <>
      DeepCrossAttention (Heddes et al., 2025; featured by Google Research in November 2026) keeps a transformer&apos;s earlier layer outputs apart
      instead of collapsing them into one equal-weight residual sum. This course breaks down how we implemented <code>k</code>-DCA in{" "}
      <code>yumon-pet</code> (Rust/Burn) and ported it to Hyperfield (TypeScript): the fixed-slot stack, the GRN-v3 mix for queries, keys, and
      values, why score normalization and non-zero init matter in practice, and a live multi-block DCA pass running in your browser.
    </>
  ),
  level: "Intermediate",
  prerequisites: [
    "Basic Rust or TypeScript",
    "What a tensor shape like [batch, seq, width] means",
    "How a standard pre-norm transformer block and residual connection work",
  ],
  teaches: [
    "Why an equal-weight residual sum bottlenecks deep and looped transformers",
    "How k-DCA (first and last-k) bounds stack memory to a fixed number of slots",
    "The GRN-v3 mix formula and why score_norm fixes scale mismatches",
    "Wiring separate Q, K, and V mixes into attention, MLP residual, and looped cores",
    "Translating DcaGrn and DcaStack from Rust Burn (dca.rs) to Hyperfield (TypeScript)",
    "Plain-residual initialization, the ReLU dead-gradient trap, parameter cost, and f32 quantization",
  ],
  updated: "2026-12-06",
  lessons: [
    {
      slug: "residual-bottleneck",
      title: "Why plain residual streams bottleneck",
      kind: "concept",
      minutes: 6,
      summary: "What the standard residual connection throws away, and what DeepCrossAttention puts in its place.",
      takeaways: [
        "A plain residual stream feeds every block the exact same equal-weight sum of all earlier outputs.",
        "DeepCrossAttention (DCA) keeps depth outputs apart as a stack G and lets each block mix them separately for Q, K, and V.",
        "Because mixing happens per token along the depth axis, the KV cache layout is unchanged.",
      ],
      slides: [
        {
          id: "plain-sum",
          title: "One sum for everything",
          body: (
            <>
              <Lead>In a standard transformer, every block reads and writes the exact same tensor: the running sum of all earlier blocks.</Lead>
              <Formula note="Every block adds its delta into one shared stream x.">
                x<sub>l</sub> = x<sub>0</sub> + Σ<sub>j &lt; l</sub> block<sub>j</sub>(x<sub>j</sub>)
              </Formula>
              <P>
                That design is simple and cheap, which is why it survived from ResNets to modern LLMs. Once a model gets deep — or loops over a shared
                core — two problems show up:
              </P>
              <Bullets
                items={[
                  <>
                    <strong>Dilution:</strong> token embeddings and early syntactic features are buried under dozens of later updates. A block cannot
                    re-read <code>x₀</code> without also reading everything added since.
                  </>,
                  <>
                    <strong>One mix for Q, K, and V:</strong> queries, keys, and values all project from the same <code>x_l</code>. A layer that wants
                    early token identity in its keys and late semantic state in its values has to pack both into one vector.
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          id: "what-dca-changes",
          title: "Keep the depths apart",
          body: (
            <>
              <P>
                <a href={PAPER} target="_blank" rel="noreferrer" className="text-accent underline">
                  DeepCrossAttention (Heddes et al., 2025)
                </a>{" "}
                replaces the single running sum with a stack <code>G</code> of separate depth entries. Before a block runs, three tiny learned mixers
                combine the entries of <code>G</code> into separate inputs for queries, keys, and values.
              </P>
              <Table
                head={["Aspect", "Plain residual stream", "DeepCrossAttention (DCA)"]}
                rows={[
                  ["State between blocks", "One tensor x [b, s, w]", "Stack G [b, s, slots, w]"],
                  ["Input to Q, K, V", "Same x for all three", "Three learned depth mixes: xq, xk, xv"],
                  ["Early features", "Diluted by later additions", "Kept in their own slot (input / prelude)"],
                  ["KV cache", "Caches projected k, v per slot", "Unchanged — mixing is strictly per token"],
                ]}
              />
              <Note title="CROSS-LAYER ATTENTION IN ONE TOKEN">
                Despite the name, DCA does not attend across sequence positions between layers. It mixes across the <em>depth</em> axis at each token
                independently, then hands those three mixes to standard causal self-attention.
              </Note>
            </>
          ),
        },
        {
          id: "q-residual-base",
          title: "Quick check",
          quiz: {
            question: "Why does DCA compute three separate depth mixes per block instead of one?",
            options: [
              "To increase the sequence context length without changing RoPE",
              "So queries, keys, and values can each read a different weighted combination of earlier depths",
              "Because Burn and WebGPU cannot broadcast a single tensor into three linear layers",
              "To replace the causal attention mask",
            ],
            answer: 1,
            explain:
              "Each block gets three GRN-v3 mixes — one for Q, one for K, and one for V — letting attention pull different depths into each role.",
          },
        },
        {
          id: "kv-cache-quiz",
          title: "Quick check",
          quiz: {
            question: "What changes in the KV cache when you enable DCA on a decoder?",
            options: [
              "Every slot in the stack G has to be cached across tokens",
              "The cache grows by a factor of 3 for Q, K, and V mixes",
              "Nothing — mixing happens per token before K and V are projected, so the cache stores the same k and v tensors",
              "DCA disables KV caching during generation",
            ],
            answer: 2,
            explain:
              "GRN mixing operates along the depth axis at each token position independently. Once k and v are projected, the KV cache works identically.",
          },
        },
      ],
    },
    {
      slug: "the-k-dca-stack",
      title: "The k-DCA stack: first and last-k",
      kind: "concept",
      minutes: 6,
      summary: "How k-DCA bounds memory with a fixed-slot stack: input, optional prelude, middle sum, and the last k outputs.",
      takeaways: [
        "Full DCA keeps every block output, growing memory with depth; k-DCA keeps a fixed number of slots.",
        "Yumon's k-DCA stack holds: input, optional prelude (pass 1 of a looped core), middle sum, and the last k outputs newest-first.",
        "Absent slots are zeros so every slot index always means the same thing.",
      ],
      slides: [
        {
          id: "fixed-slots",
          title: "Why bound the stack with k",
          body: (
            <>
              <Lead>Keeping every layer&apos;s output separately costs O(L) memory in activation tensors and parameter slots.</Lead>
              <P>
                The paper&apos;s practical variant — <strong>first and last-k</strong> (<code>k-DCA</code>) — keeps only a fixed number of entries:
              </P>
              <Bullets
                items={[
                  <>
                    <strong>Slot 0 — input:</strong> the token embeddings (plus anything added before block 0). Never overwritten.
                  </>,
                  <>
                    <strong>Optional Slot 1 — prelude:</strong> when <code>prelude: true</code> on a looped model, the stream entering the core on pass 1.
                  </>,
                  <>
                    <strong>Middle slot:</strong> the running sum of older block outputs that have aged out past <code>k</code>.
                  </>,
                  <>
                    <strong>Last k slots (newest first):</strong> <code>recent[0]</code> through <code>recent[k-1]</code>, the most recent block outputs.
                  </>,
                ]}
              />
              <Formula note="Total slots in DcaConfig::slots(). For k = 2 with prelude: 2 + 1 + 2 = 5 slots.">
                slots = 2 + (prelude ? 1 : 0) + k
              </Formula>
            </>
          ),
        },
        {
          id: "stepper",
          title: "Watch the stack fill and age out",
          body: (
            <>
              <P>
                Step through an 8-block pass below (with a 2-layer looped core at blocks 2–3). Watch how <code>recent[0]</code> gets the newest block
                output, how older outputs spill into <code>middle</code> once <code>recent.len() &gt; k</code>, and how absent slots stay zero so every
                slot index keeps its meaning.
              </P>
              <DcaStackStepper />
            </>
          ),
        },
        {
          id: "plain-stream-sync",
          title: "Staying in sync with N-Grammer and Engram",
          body: (
            <>
              <P>
                Yumon&apos;s decoder also runs N-Grammer and Engram layers before certain blocks. Those layers expect a single residual vector, not a
                4D stack. So <code>DcaStack</code> maintains <code>total</code> — the exact sum of <code>input + middle + recent</code> (excluding{" "}
                <code>prelude</code>, which only duplicates earlier entries).
              </P>
              <MermaidBlock chart={STACK_FLOW} />
              <P>
                When an N-Grammer or Engram layer updates <code>total</code>, <code>DcaStack::update(next)</code> computes{" "}
                <code>delta = next - total</code> and adds that delta into <code>recent[0]</code> (or <code>input</code> if no block has run yet).
              </P>
            </>
          ),
        },
        {
          id: "q-slots",
          title: "Quick check",
          quiz: {
            question: "For a looped model with k = 3 and prelude = true, how many slots does the DCA stack have?",
            options: ["4", "5", "6", "7"],
            answer: 2,
            explain: "slots = 2 + 1 (prelude) + 3 (k) = 6 slots: input, prelude, middle, recent[0], recent[1], recent[2].",
          },
        },
        {
          id: "q-absent",
          title: "Quick check",
          quiz: {
            question: "Before any block has aged out past k, what sits in the middle slot?",
            options: [
              "A copy of input",
              "Zeros, so the middle slot index never shifts",
              "The mean of recent[0..k-1]",
              "The slot is omitted until k+1 blocks have run",
            ],
            answer: 1,
            explain:
              "Absent entries are padded with zeros. That way, slot 2 (or 1 without prelude) is always middle and recent[0] is always at the same index.",
          },
        },
      ],
    },
    {
      slug: "grn-mix-and-score-norm",
      title: "The GRN-v3 mix and score normalization",
      kind: "math",
      minutes: 7,
      summary: "Inside DcaGrn: static per-feature weights b, input-dependent score w, and why score_norm fixes scale mismatch.",
      takeaways: [
        "Each GRN-v3 mix computes sum_i G_i * (b_i + relu(w · norm(G_i))).",
        "b [slots, width] is a static per-slot, per-channel weight; w [width] is an input-dependent score shared across slots.",
        "score_norm RMS-normalizes each entry inside the dot product so large middle sums don't drown out small tied embeddings.",
      ],
      slides: [
        {
          id: "grn-formula",
          title: "Static weights plus a token-dependent score",
          body: (
            <>
              <Lead>A plain linear combination over depth cannot react to the current token. GRN-v3 adds a cheap per-token gate.</Lead>
              <Formula note="G has shape [batch, seq, slots, width]. b is [slots, width], w is [width].">
                mix(G) = Σ<sub>i</sub> G<sub>i</sub> · (b<sub>i</sub> + relu(w · norm(G<sub>i</sub>)))
              </Formula>
              <Bullets
                items={[
                  <>
                    <strong>
                      <code>b [slots, width]</code>:
                    </strong>{" "}
                    static per-slot, per-feature weights. A channel can learn to read mostly <code>input</code> while another reads mostly{" "}
                    <code>recent[0]</code>.
                  </>,
                  <>
                    <strong>
                      <code>w [width]</code>:
                    </strong>{" "}
                    a single direction vector. Dot-producting <code>norm(G_i)</code> with <code>w</code> and passing through <code>relu</code> gives a
                    non-negative scalar boost per slot and token.
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          id: "score-norm",
          title: "Why we added score_norm",
          body: (
            <>
              <P>
                The original paper scores raw stack entries: <code>relu(w · G_i)</code>. In Yumon, we hit a scale problem documented in{" "}
                <code>docs/DCA.md</code>: the tied token embedding entry has standard deviation around <code>0.02</code>, while the accumulated{" "}
                <code>middle</code> sum grows orders of magnitude larger.
              </P>
              <P>
                With raw dot products, <code>w · G_middle</code> completely dominates <code>w · G_input</code> simply because <code>G_middle</code> has
                a larger norm. Setting <code>score_norm: true</code> (the default in <code>yumon-pet</code>) RMS-normalizes each entry inside the score:
              </P>
              <Formula note="G is still multiplied un-normalized; only the score input G_hat is RMS-normalized.">
                Ĝ<sub>i</sub> = G<sub>i</sub> / √(mean(G<sub>i</sub>²) + 10⁻⁶)
              </Formula>
              <DcaMixExplorer />
            </>
          ),
        },
        {
          id: "q-grn-shapes",
          title: "Quick check",
          quiz: {
            question: "In DcaGrn, what are the shapes of b and w?",
            options: [
              "b is [width] and w is [slots, width]",
              "b is [slots, width] and w is [width]",
              "Both are [slots, width]",
              "b is [slots] and w is [slots, width]",
            ],
            answer: 1,
            explain: "b [slots, width] gives each slot and feature its own static weight; w [width] scores each normalized slot vector per token.",
          },
        },
        {
          id: "q-score-norm",
          title: "Quick check",
          quiz: {
            question: "What does score_norm: true normalize?",
            options: [
              "Only the final output of mix(G)",
              "The input G_hat passed into the w dot product, leaving G itself un-normalized in G_i * (b_i + score)",
              "Both G and G_hat before multiplying",
              "Only the prelude slot",
            ],
            answer: 1,
            explain:
              "Normalizing G_hat keeps the score fair across small embeddings and large middle sums, while multiplying un-normalized G preserves the identity mix(G) = sum G_i at init.",
          },
        },
      ],
    },
    {
      slug: "inside-the-dca-block",
      title: "Inside a DCA block (and looped cores)",
      kind: "math",
      minutes: 6,
      summary: "How xq, xk, xv flow through attention and MLP, how looped cores share blocks with distinct mixes, and exact parameter cost.",
      takeaways: [
        "xq, xk, xv each pass through attn_norm before Q/K/V projections; gated attention reads norm(xq).",
        "The MLP residual base is xq + attn, and the block pushes attn + mlp onto the stack.",
        "A model with S block applications uses 3S + 1 GRN mixes (~0.2% of total parameters).",
      ],
      slides: [
        {
          id: "block-wiring",
          title: "Attention, gate, and MLP base",
          body: (
            <>
              <Lead>Inside the block, only three things change — and they matter.</Lead>
              <MermaidBlock chart={BLOCK_FLOW} />
              <Bullets
                items={[
                  <>
                    <strong>Normed inputs:</strong> <code>xq</code>, <code>xk</code>, and <code>xv</code> each pass through the block&apos;s{" "}
                    <code>attn_norm</code> before <code>q</code>, <code>k</code>, <code>v</code>. If headwise gated attention is enabled, the gate also
                    reads <code>norm(xq)</code>.
                  </>,
                  <>
                    <strong>MLP residual base:</strong> the MLP reads <code>ffn_norm(xq + attn)</code>, using the query mix <code>xq</code> as its
                    residual base.
                  </>,
                  <>
                    <strong>What gets pushed:</strong> the block returns <code>attn + mlp</code> (its delta), which <code>DcaStack::push</code> puts into{" "}
                    <code>recent[0]</code>.
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          id: "looped-cores",
          title: "Looped cores and prelude",
          body: (
            <>
              <P>
                Yumon&apos;s Wavebird models loop a shared core of blocks multiple passes. Previously, pass 2+ needed manual loop injection (
                <code>loop.inject</code>) to keep the core&apos;s input from vanishing.
              </P>
              <P>
                With DCA, every <em>block application</em> <code>(layer, pass)</code> gets its own three GRN mixes — even though the attention and MLP
                weights are shared across passes. Setting <code>dca.prelude: true</code> pins the stream entering the core on pass 1 into slot 1,
                replacing manual injection with a learned mix per pass (<code>loop.inject</code> must be <code>&quot;none&quot;</code>).
              </P>
              <Note title="FINAL MIX">
                After all <code>S</code> block applications finish, one last GRN mix (index <code>3S</code>) combines the final stack into the stream
                passed to the decoder&apos;s final <code>RMSNorm</code> and token head.
              </Note>
            </>
          ),
        },
        {
          id: "param-calc",
          title: "How many parameters does DCA add?",
          body: (
            <>
              <P>
                Each GRN has <code>(slots + 1) × width</code> weights (<code>b</code> plus <code>w</code>), and there are <code>3 × steps + 1</code>{" "}
                mixes total. Explore the Yumon Wavebird 64M and 128M configs below:
              </P>
              <DcaParamCalc />
            </>
          ),
        },
        {
          id: "q-mlp-base",
          title: "Quick check",
          quiz: {
            question: "In forward_dca, what is the residual base fed into ffn_norm for the MLP, and what does the block push to the stack?",
            options: [
              "Base is total + attn; pushes total + attn + mlp",
              "Base is xq + attn; pushes attn + mlp",
              "Base is xv + attn; pushes xq + mlp",
              "Base is xk + attn; pushes attn only",
            ],
            answer: 1,
            explain:
              "The MLP reads ffn_norm(xq + attn), and the block returns only its delta (attn + mlp) so DcaStack::push can store it as recent[0].",
          },
        },
        {
          id: "q-grn-count",
          title: "Quick check",
          quiz: {
            question: "A decoder has 22 block applications (steps). How many DcaGrn modules does it allocate?",
            options: ["22", "44", "66", "67"],
            answer: 3,
            explain: "3 mixes (q, k, v) per block application plus 1 final mix before the output norm: 3 × 22 + 1 = 67.",
          },
        },
      ],
    },
    {
      slug: "rust-burn-to-hyperfield",
      title: "Coding it: Rust Burn to Hyperfield",
      kind: "code",
      minutes: 8,
      summary: "Side-by-side translation of DcaGrn, DcaStack, and forward_dca from Rust Burn (dca.rs) to TypeScript (Hyperfield).",
      takeaways: [
        "Every Burn tensor op in dca.rs maps 1-to-1 to Hyperfield ops: sum_dim, relu, reshape, cat/stack, and square/mean/sqrt.",
        "Hyperfield's examples/yumon/model.ts and this course's tiny-dca.ts run the exact same math on CPU or WebGPU.",
        "You can inspect slot norms and |y - plain_y| live in the browser.",
      ],
      slides: [
        {
          id: "code-grn",
          title: "DcaGrn::mix in Rust Burn and Hyperfield",
          body: (
            <>
              <P>
                Compare <code>DcaGrn::mix</code> in <code>yumon-pet/src/brain/dca.rs</code> against <code>dcaMix</code> in{" "}
                <code>lib/courses/tiny-dca.ts</code> (and <code>DcaGrn.forward</code> in <code>hyperfield/examples/yumon/model.ts</code>).
              </P>
              <CodeCompare>
                <CodeBlock code={RUST_GRN_MIX} lang="rust" label="RUST / BURN" source="yumon-pet/src/brain/dca.rs" />
                <CodeBlock code={courseSnippet("tiny-dca.ts", "export function dcaMix(")} lang="typescript" label="TYPESCRIPT / HYPERFIELD" source="lib/courses/tiny-dca.ts" />
              </CodeCompare>
            </>
          ),
        },
        {
          id: "code-stack",
          title: "DcaStack: push and stacked",
          body: (
            <>
              <P>
                Burn&apos;s <code>Tensor::stack::&lt;4&gt;(entries, 2)</code> stacks 3D tensors along a new axis 2; in Hyperfield we{" "}
                <code>unsqueeze(2)</code> each entry and call <code>hf.cat(..., 2)</code>.
              </P>
              <CodeCompare>
                <CodeBlock code={RUST_STACK} lang="rust" label="RUST / BURN" source="yumon-pet/src/brain/dca.rs" />
                <CodeBlock code={courseSnippet("tiny-dca.ts", "  push(out: Tensor)", "  }")} lang="typescript" label="TYPESCRIPT / HYPERFIELD" source="lib/courses/tiny-dca.ts" />
              </CodeCompare>
            </>
          ),
        },
        {
          id: "code-block",
          title: "The block and op-by-op table",
          body: (
            <>
              <CodeBlock code={RUST_BLOCK} lang="rust" label="RUST / BURN — forward_dca" source="yumon-pet/src/brain/decoder_model.rs" />
              <Table
                head={["Operation", "Rust / Burn (dca.rs)", "TypeScript / Hyperfield"]}
                rows={[
                  ["Stack entries on axis 2", "Tensor::stack::<4>(entries, 2)", "hf.cat(entries.map(e => e.unsqueeze(2)), 2)"],
                  ["RMS score norm", "g.clone() / (g.clone().powf_scalar(2.0).mean_dim(3) + 1e-6).sqrt()", "g.div(g.square().mean(-1, true).add(EPS).sqrt())"],
                  ["Dot product + ReLU", "relu((g_hat * w.reshape([1, 1, 1, width])).sum_dim(3))", "gHat.mul(w).sum(-1, true).relu()"],
                  ["Sum over slots", "(g * weights).sum_dim(2).reshape([batch, seq, width])", "g.mul(weights).sum(2)"],
                ]}
              />
            </>
          ),
        },
        {
          id: "live-dca",
          title: "Run it in your browser",
          body: (
            <>
              <P>
                This widget runs <code>lib/courses/tiny-dca.ts</code> on Hyperfield&apos;s active backend right inside this page. Drag{" "}
                <code>w SCORE SCALE</code> to <code>0</code> to see DCA collapse to the plain residual stream, or raise it to watch the per-slot mix
                gates diverge.
              </P>
              <LiveDca initialWScale={0.6} />
            </>
          ),
        },
        {
          id: "q-op-map",
          title: "Quick check",
          quiz: {
            question: "Why does Burn's DcaGrn::mix call .reshape([batch, seq, width]) after .sum_dim(2) while Hyperfield does .sum(2)?",
            options: [
              "Burn's sum_dim keeps the reduced dimension of size 1, whereas Hyperfield's sum(2) squeezes it by default",
              "Hyperfield's sum(2) reduces the last two dimensions at once",
              "Burn sums along the width dimension instead of slots",
              "TypeScript arrays are always 3D",
            ],
            answer: 0,
            explain:
              "Burn's sum_dim(2) leaves a singleton axis [batch, seq, 1, width], so reshape drops it to 3D; Hyperfield's sum(2) drops the axis unless keepDim=true is passed.",
          },
        },
      ],
    },
    {
      slug: "init-training-and-quantization",
      title: "Init, training traps, and serving",
      kind: "concept",
      minutes: 6,
      summary: "Plain-residual initialization, Burn's relu_backward trap, training overhead on UHD 770, and why DCA stays f32.",
      takeaways: [
        "Initializing b = 1 (0 for prelude) and w near 0 starts a DCA model identical to the plain residual stream.",
        "Burn's relu_backward masks output <= 0 to zero, so w = 0 would never move; yumon-pet initializes w ~ N(0, 1e-3).",
        "DCA adds ~20% batch time on UHD 770 and stays f32 under quantize:yumon because parameter names don't end in weight.",
      ],
      slides: [
        {
          id: "plain-init",
          title: "Start as the plain residual stream",
          body: (
            <>
              <Lead>You can retrofit DCA onto a pre-trained plain checkpoint without breaking its predictions at step 0.</Lead>
              <P>
                Set <code>b = 1.0</code> for every entry except <code>prelude</code> (which gets <code>b = 0.0</code>, since it duplicates earlier
                entries), and keep <code>w</code> near <code>0</code>. Then:
              </P>
              <Formula note="At b = 1, w = 0: every GRN returns the exact plain residual stream total.">
                mix(G) = Σ<sub>i ≠ prelude</sub> G<sub>i</sub> · (1 + 0) = total
              </Formula>
              <LiveDca showInitPreset />
            </>
          ),
        },
        {
          id: "relu-trap",
          title: "The Burn relu_backward trap",
          body: (
            <>
              <P>
                The paper initializes <code>w = 0</code>. When we tried <code>w = 0</code> in Burn, <code>w</code> stayed <code>0</code> forever.
              </P>
              <P>
                Why? At <code>w = 0</code>, the pre-activation <code>w · norm(G_i)</code> is <code>0</code>, so <code>relu(0) = 0</code>. Burn&apos;s{" "}
                <code>relu_backward</code> masks gradients where <code>output &lt;= 0</code> to <code>0</code>, killing the gradient into <code>w</code>{" "}
                on step 1. Initializing <code>w ~ N(0, 1e-3)</code> (<code>W_INIT_STD = 1e-3</code>) puts half the slots above zero so gradients flow
                immediately.
              </P>
              <Note title="LIMITATION: RESIDUAL JL MAPS">
                Because <code>DcaStack</code> stacks entries into <code>[b, s, slots, width]</code>, every entry must share the same{" "}
                <code>width</code>. Models that change residual width mid-trunk with a residual JL map cannot enable DCA.
              </Note>
            </>
          ),
        },
        {
          id: "cost-and-quant",
          title: "Training cost and f32 quantization",
          body: (
            <>
              <Table
                head={["Metric", "Measured value", "Source"]}
                rows={[
                  ["Yumon 64M DCA params", "0.15M of 63.73M (0.24%)", "yumon-wavebird-64m-dca.json"],
                  ["Yumon 128M DCA params", "0.26M of 128.45M (0.20%)", "yumon-wavebird-128m-dca.json"],
                  ["Batch time (UHD 770, b=2, s=512)", "1.42 s/batch (--dca none) → 1.70 s/batch (+20%)", "docs/DCA.md"],
                  ["Quantization (quantize:yumon)", "dca.N.b and dca.N.w stay f32", "docs/DCA.md"],
                ]}
              />
              <P>
                When <code>export_dec_safetensors</code> writes a checkpoint for Hyperfield, DCA tensors are named <code>dca.N.b</code> and{" "}
                <code>dca.N.w</code>. Because those names do not end in <code>weight</code>, <code>quantize:yumon</code> leaves them in{" "}
                <code>f32</code> automatically — zero accuracy loss on the tiny 0.2% mixer weights.
              </P>
            </>
          ),
        },
        {
          id: "q-relu-trap",
          title: "Quick check",
          quiz: {
            question: "Why does yumon-pet initialize w ~ N(0, 1e-3) instead of exact 0 like the paper?",
            options: [
              "To make the model output random tokens at step 0",
              "Because Burn's relu_backward masks output <= 0 to zero, so an exact-zero w would get zero gradient",
              "Because f16 quantization rounds exact zeros to NaN",
              "To prevent score_norm from dividing by zero",
            ],
            answer: 1,
            explain:
              "When w = 0, relu(w · norm(G_i)) = 0, and Burn's relu_backward blocks gradients wherever output <= 0. Small N(0, 1e-3) noise breaks the tie.",
          },
        },
        {
          id: "q-quant-f32",
          title: "Last check",
          quiz: {
            question: "What happens to dca.N.b and dca.N.w when you run Hyperfield's quantize:yumon?",
            options: [
              "They are quantized to int4 with group size 32",
              "They are dropped and re-initialized to 1",
              "They stay in f32 because their tensor names do not end in weight",
              "They are fused into attn_norm",
            ],
            answer: 2,
            explain:
              "quantize:yumon only quantizes weight matrices; dca.N.b and dca.N.w stay f32, preserving the exact mixer weights at negligible size cost.",
          },
        },
      ],
    },
  ],
};
