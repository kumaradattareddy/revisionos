import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Initialize Supabase Client (Admin context if needed, but standard client works if RLS allows or is off)
// Using the env vars that should be present
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const project_id = "3830dc16-1f3a-44e0-9e24-3dfed8b58a1e";

const comments = [
  // Associate Editor (AE)
  {
    code: "AE-1",
    reviewer: "AE",
    section: "Experiments",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Add ablation studies, comparisons with state-of-the-art detection methods, and a simple baseline approach (even at a conceptual level).",
    required_action: "Add a new section (e.g. VII-E) with: (1) a random-swipe baseline, (2) a color-based heuristic baseline using HSV thresholding, (3) brief conceptual comparison with YOLO. Discuss UIU-Net, Fleximo, UrbanSAM in Related Work and explain why they were unsuitable. Frame existing NumPy vs Numba / library / radius comparisons explicitly as ablation choices.",
    risk_weight: 3
  },
  {
    code: "AE-2",
    reviewer: "AE",
    section: "Experiments",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Add more information about the experiments.",
    required_action: "In Section VII report: total number of automated gameplay runs (e.g. N=20 sessions), initialization procedure, sources of in-game randomness (fruit spawn timing), and add standard deviations to Table III alongside the existing mean values.",
    risk_weight: 3
  },
  {
    code: "AE-3",
    reviewer: "AE",
    section: "Introduction",
    priority: "HIGH",
    category: "Structural",
    exact_comment: "Clarify the motivation, key challenges, and contribution.",
    required_action: "Revise the Introduction to state resource constraints precisely (CPU-only consumer laptop, no GPU). Add a dedicated 'Contributions' paragraph listing the 3–4 contributions. State the 3 key challenges: (1) sub-frame latency on CPU, (2) multi-object fast-moving detection, (3) temporally precise gesture simulation.",
    risk_weight: 3
  },
  {
    code: "AE-4",
    reviewer: "AE",
    section: "Related Work",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Expand the related work section.",
    required_action: "Add: deep-learning detection methods (UIU-Net, Fleximo, UrbanSAM), RL-based game controllers for continuous-action games, pixel-based automation strategies. Explain why each is unsuitable for your setting. Add refs on games as cultural/AI testbeds and ethical implications of game bots.",
    risk_weight: 3
  },
  {
    code: "AE-5",
    reviewer: "AE",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Add quantitative analysis of computational complexity and runtime performance.",
    required_action: "Add a computational performance table (new Table V) with: per-frame inference time, pipeline end-to-end latency, effective fps, model FLOPs. Compare against the baselines. Add Big-O discussion for gesture simulation and frame queue components. Contextualize 3.33 fps against GPU alternatives.",
    risk_weight: 3
  },
  {
    code: "AE-6",
    reviewer: "AE",
    section: "Discussion",
    priority: "MEDIUM",
    category: "New Content",
    exact_comment: "Elaborate on future work, extensions, and implications.",
    required_action: "Expand Section VIII (Conclusion) with a dedicated future-work paragraph: (1) adaptive slicing trajectories, (2) RL policy for strategic decision-making, (3) GPU deployment, (4) transfer to other gesture games, (5) implications for game testing and accessibility tools.",
    risk_weight: 2
  },
  {
    code: "AE-7",
    reviewer: "AE",
    section: "General",
    priority: "MEDIUM",
    category: "Structural",
    exact_comment: "Condense or remove repeated or unnecessary technical information.",
    required_action: "Do a full pass across Sections III, IV, V: unify the circular-swipe equation to one place, consolidate all 'resource-constrained environment' justifications into the Introduction, remove any description that repeats verbatim from an earlier section. Use forward/back references instead.",
    risk_weight: 2
  },

  // Reviewer 1 (R1)
  {
    code: "R1-1",
    reviewer: "R1",
    section: "Abstract",
    priority: "MINOR",
    category: "Structural",
    exact_comment: "You don't need to describe Fruit Ninja in the abstract.",
    required_action: "Remove the Fruit Ninja game description from the abstract. Keep focus on system, method, and results.",
    risk_weight: 1
  },
  {
    code: "R1-2",
    reviewer: "R1",
    section: "Abstract",
    priority: "MINOR",
    category: "Clarity",
    exact_comment: "'Mimics human interactions' is ambiguous — does it mean standard swipe mechanics or the system acting human-like?",
    required_action: "Replace 'mimics human interactions' with 'simulates gestural mouse-swipe inputs programmatically' or similar precise wording.",
    risk_weight: 1
  },
  {
    code: "R1-3",
    reviewer: "R1",
    section: "Abstract",
    priority: "MINOR",
    category: "Clarity",
    exact_comment: "The problem with 'resources' is unclear in the abstract.",
    required_action: "Explicitly state in the abstract: 'designed to operate on a CPU-only consumer laptop without a dedicated GPU.'",
    risk_weight: 1
  },
  {
    code: "R1-4",
    reviewer: "R1",
    section: "Introduction",
    priority: "MINOR",
    category: "Formatting",
    exact_comment: "Footnotes go after commas and periods, not before.",
    required_action: "Check every footnote marker in the entire manuscript and move them to after punctuation.",
    risk_weight: 1
  },
  {
    code: "R1-5",
    reviewer: "R1",
    section: "Introduction",
    priority: "MEDIUM",
    category: "Clarity",
    exact_comment: "Resource constraints are not clearly defined.",
    required_action: "State specifically: consumer-grade laptop, Intel CPU, no discrete GPU. This motivates YOLOv12n selection and multiprocessing architecture.",
    risk_weight: 2
  },
  {
    code: "R1-6",
    reviewer: "R1",
    section: "Introduction",
    priority: "MEDIUM",
    category: "Structural",
    exact_comment: "The last paragraph of the Introduction adds nothing for the reader.",
    required_action: "Replace it with an explicit numbered contributions paragraph listing what the paper actually contributes.",
    risk_weight: 2
  },
  {
    code: "R1-7",
    reviewer: "R1",
    section: "Related Work",
    priority: "HIGH",
    category: "Structural",
    exact_comment: "The opening motivates game-AI research broadly but does NOT explain why Fruit Ninja research is important. Ms. Pacman (pathfinding) is unrelated.",
    required_action: "Rewrite the Related Work opening to specifically contextualize Fruit Ninja: reflex-based, continuous-action, multi-object simultaneous detection + timed gestures — a combination not addressed by grid-based or turn-based game-AI benchmarks.",
    risk_weight: 3
  },
  {
    code: "R1-8",
    reviewer: "R1",
    section: "Related Work",
    priority: "MEDIUM",
    category: "New Content",
    exact_comment: "Section A gives YOLO background but never says what YOLO actually is architecturally.",
    required_action: "Add 2 sentences at the start of Section II-A describing YOLO: a single-stage detector that divides input into a grid and predicts bounding boxes + class probabilities in one forward pass.",
    risk_weight: 2
  },
  {
    code: "R1-9",
    reviewer: "R1",
    section: "Related Work",
    priority: "MINOR",
    category: "Language",
    exact_comment: "The sentence starting with 'Like Justesen et al.' reads awkwardly.",
    required_action: "Rewrite that sentence for natural flow.",
    risk_weight: 1
  },
  {
    code: "R1-10",
    reviewer: "R1",
    section: "Methodology",
    priority: "MINOR",
    category: "Structural",
    exact_comment: "Equations 1 and 2 (bounding box center / width-height) are trivial — readers don't need them.",
    required_action: "Remove Equations 1 and 2. Replace with one plain-language sentence describing how bounding box centers are computed.",
    risk_weight: 1
  },
  {
    code: "R1-11",
    reviewer: "R1",
    section: "Methodology",
    priority: "MEDIUM",
    category: "Clarity",
    exact_comment: "Equation 3 (circular motion) is kept, but why a circle rather than a straight line? Reviewer always uses a line cut.",
    required_action: "Keep the equation but ADD an explanation: circular arc covers more spatial area per gesture, intercepts fruits at varying positions for higher combo potential; a straight line is limited to collinear fruits.",
    risk_weight: 2
  },
  {
    code: "R1-12",
    reviewer: "R1",
    section: "Methodology",
    priority: "MINOR",
    category: "Structural",
    exact_comment: "Section C footnote for Python docs adds nothing (Python multiprocessing link already in Introduction).",
    required_action: "Remove the redundant Python docs footnote from Section C.",
    risk_weight: 1
  },
  {
    code: "R1-13",
    reviewer: "R1",
    section: "Methodology",
    priority: "MINOR",
    category: "Structural",
    exact_comment: "Equation for Euclidean distance is unnecessary.",
    required_action: "Remove the Euclidean distance equation. Replace with a one-line inline reference to the standard formula.",
    risk_weight: 1
  },
  {
    code: "R1-14",
    reviewer: "R1",
    section: "Methodology",
    priority: "MINOR",
    category: "Grammar",
    exact_comment: "'frame queues and cache' — grammar error.",
    required_action: "Change to 'frame queues and caches.'",
    risk_weight: 1
  },
  {
    code: "R1-15",
    reviewer: "R1",
    section: "Methodology",
    priority: "MEDIUM",
    category: "Clarity",
    exact_comment: "'Custom YOLO model' is introduced here but never defined at this point — reader is confused.",
    required_action: "At first mention of 'custom YOLO model' in Section IV, add a parenthetical: '(YOLOv12n fine-tuned on our proprietary Fruit Ninja dataset; see Section V)' and a forward reference to Section V.",
    risk_weight: 2
  },
  {
    code: "R1-16",
    reviewer: "R1",
    section: "Methodology",
    priority: "MINOR",
    category: "Structural",
    exact_comment: "Equation 6 is basically a redefinition of Equation 3.",
    required_action: "Remove Equation 6. Replace in-text with a back-reference to Equation 3.",
    risk_weight: 1
  },
  {
    code: "R1-17",
    reviewer: "R1",
    section: "Implementation",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Why radius = 150? Did you try smaller values?",
    required_action: "Add a brief sensitivity analysis: report results for radii 75, 100, 150, 200 px. State that 150 px maximized hit rate while keeping gestures within screen bounds for typical fruit cluster sizes.",
    risk_weight: 3
  },
  {
    code: "R1-18",
    reviewer: "R1",
    section: "Implementation",
    priority: "MEDIUM",
    category: "Structural",
    exact_comment: "Section E repeats itself. Reader doesn't need JIT/LLVM details. Benchmark has no machine spec.",
    required_action: "Condense Section VI-E: remove repeated JIT internals, add hardware spec (CPU model, RAM, OS), clarify no other processes were running during benchmark.",
    risk_weight: 2
  },
  {
    code: "R1-19",
    reviewer: "R1",
    section: "Implementation",
    priority: "MINOR",
    category: "Grammar",
    exact_comment: "'significantly lesser' is grammatically wrong.",
    required_action: "Change to 'significantly less.'",
    risk_weight: 1
  },
  {
    code: "R1-20",
    reviewer: "R1",
    section: "Implementation",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Section F (mouse library): no comparison results shown — unlike NumPy vs Numba, we can't see which library won or why.",
    required_action: "Add a small table to Section VI-F with latency and CPU utilization for each mouse library tested (PyAutoGUI, pynput, selected library). Mirror the NumPy vs Numba format.",
    risk_weight: 3
  },
  {
    code: "R1-21",
    reviewer: "R1",
    section: "Dataset",
    priority: "MEDIUM",
    category: "Clarity",
    exact_comment: "Game is 1920×1080 but input image is 640×640 — the scale change distorts the image. No explanation given.",
    required_action: "Add a sentence explaining that the image is letterboxed (padded), NOT naively stretched, preserving aspect ratio. Note that downscaling may reduce detection of small fruits near screen edges.",
    risk_weight: 2
  },
  {
    code: "R1-22",
    reviewer: "R1",
    section: "Results",
    priority: "MEDIUM",
    category: "Clarity",
    exact_comment: "'Superior integration capabilities... more coherent programming interface' — vague. Like what specifically?",
    required_action: "Replace with concrete statement: higher-level API, fewer lines of boilerplate, cleaner integration with multiprocessing queues, no measurable performance penalty (cite new Table IV).",
    risk_weight: 2
  },
  {
    code: "R1-23",
    reviewer: "R1",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "No baseline to compare against. 95.7/100.3 fruits — is that good? What would a random swipe or average human get?",
    required_action: "ADD a new subsection VII-E with two baselines: (1) random swipe at uniformly random positions, (2) color-based HSV heuristic targeting largest fruit cluster centroid. Report or conceptually estimate their performance. Compare against your YOLO system.",
    risk_weight: 3
  },
  {
    code: "R1-24",
    reviewer: "R1",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Color-based approach (no NN) might work well — bombs have distinct colors, fruits have distinct colors from background.",
    required_action: "Acknowledge this explicitly in the new baseline subsection. Discuss where color fails (background variation, overlapping fruits) and where YOLO's spatial reasoning provides clear advantage.",
    risk_weight: 3
  },
  {
    code: "R1-25",
    reviewer: "R1",
    section: "Results",
    priority: "MEDIUM",
    category: "Clarity",
    exact_comment: "3.33 fps is pretty bad. Was it just CPU inference speed?",
    required_action: "Explicitly state: yes, CPU-based YOLOv12n inference is the bottleneck. Add a note: on a mid-range GPU, YOLOv12n typically achieves 30–60+ fps. Explain that your multiprocessing architecture minimizes idle time given this constraint.",
    risk_weight: 2
  },

  // Reviewer 2 (R2)
  {
    code: "R2-1",
    reviewer: "R2",
    section: "Introduction",
    priority: "HIGH",
    category: "Structural",
    exact_comment: "Motivation and key challenges in object detection (especially real-time / game automation) are not clarified.",
    required_action: "Revise Introduction to state 3 explicit challenges: (1) sub-frame latency on CPU, (2) simultaneous multi-object detection of fast-moving targets at variable scales, (3) temporally precise gesture simulation without perceptible lag.",
    risk_weight: 3
  },
  {
    code: "R2-2",
    reviewer: "R2",
    section: "Related Work",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Related work should include advanced DL/AI methods: Fleximo (flexible remote sensing foundation model) and UrbanSAM (segment anything for urban construction).",
    required_action: "Add these to Related Work. Explain why foundation-model approaches are unsuitable: high memory footprint, GPU dependency, latency incompatible with real-time CPU gameplay. Use this contrast to justify YOLOv12n.",
    risk_weight: 3
  },
  {
    code: "R2-3",
    reviewer: "R2",
    section: "Introduction",
    priority: "HIGH",
    category: "Structural",
    exact_comment: "Contributions are not clearly articulated. Why is this important? How does it advance beyond existing approaches?",
    required_action: "Add a clear contributions paragraph to the Introduction with 4 items: (1) end-to-end CPU-optimized pipeline, (2) first documented Fruit Ninja automation system with quantitative evaluation, (3) custom 4,252-image annotated dataset, (4) empirical Numba gesture simulation study showing 10x speedup.",
    risk_weight: 3
  },
  {
    code: "R2-4",
    reviewer: "R2",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "More comprehensive ablation studies needed to evaluate each component's contribution.",
    required_action: "Reframe existing component comparisons (NumPy vs Numba, mouse library, radius) under an explicit 'Ablation Study' heading in Section VII. Where full ablation was not feasible (e.g. removing multiprocessing), provide reasoned estimation based on per-component timing data.",
    risk_weight: 3
  },
  {
    code: "R2-5",
    reviewer: "R2",
    section: "Related Work",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "State-of-the-art detection methods such as UIU-Net should be compared or discussed to highlight strengths/weaknesses.",
    required_action: "Add UIU-Net (nested U-Net for infrared small-target detection) to Related Work. Explain: encoder-decoder segmentation architectures impose computational costs incompatible with real-time CPU inference. Provide approximate context: YOLOv12n inference is ~an order of magnitude faster on same hardware class.",
    risk_weight: 3
  },
  {
    code: "R2-6",
    reviewer: "R2",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Provide quantitative analysis of computational complexity and runtime performance vs. baselines or SOTA.",
    required_action: "Add Table V: per-frame inference time, pipeline latency, fps for your system + baselines. Report YOLOv12n FLOPs vs YOLOv8s and YOLOv5m for context. Add Big-O discussion of gesture simulation and queue management.",
    risk_weight: 3
  },
  {
    code: "R2-7",
    reviewer: "R2",
    section: "Discussion",
    priority: "MEDIUM",
    category: "New Content",
    exact_comment: "Elaborate on possible future work and potential extensions.",
    required_action: "Add dedicated future-work paragraph in Section VIII: adaptive trajectories, RL policy layer, GPU deployment, transfer to other gesture games, game testing / accessibility implications.",
    risk_weight: 2
  },

  // Reviewer 3 (R3)
  {
    code: "R3-1",
    reviewer: "R3",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "No systematic comparison with alternative approaches. At minimum, a conceptual comparison with pixel-based RL or adaptive geometric heuristics in similar continuous-action games is methodologically needed.",
    required_action: "Address with new Section VII-E (baselines). Also add a paragraph in Related Work discussing RL-based continuous-action game controllers and why RL was not adopted (no Fruit Ninja simulation env for offline training, CPU constraint for online RL).",
    risk_weight: 3
  },
  {
    code: "R3-2",
    reviewer: "R3",
    section: "Methodology",
    priority: "HIGH",
    category: "Structural",
    exact_comment: "The rule-based decision-making system is not sufficiently problematized from a Game AI / game studies perspective.",
    required_action: "Add a paragraph in Section IV discussing trade-offs of rule-based vs. learned decision-making. Situate system as a 'reactive agent' (Game AI terminology). Acknowledge limitations: no adaptability to novel variants, strong assumptions about game state (largest cluster = best target).",
    risk_weight: 3
  },
  {
    code: "R3-3",
    reviewer: "R3",
    section: "Results",
    priority: "HIGH",
    category: "New Content",
    exact_comment: "Insufficient information on inter-session variability and reproducibility: total number of automated runs, initial conditions, in-game randomness control not reported.",
    required_action: "In Section VII report: (1) N = number of independent sessions for Table III, (2) initialization procedure (fresh launch + score reset per session), (3) sources of in-game randomness (fruit spawn timing is pseudo-random, cannot be seeded externally), (4) add standard deviation columns to Table III.",
    risk_weight: 3
  },
  {
    code: "R3-4",
    reviewer: "R3",
    section: "General",
    priority: "MEDIUM",
    category: "Structural",
    exact_comment: "Manuscript repeats technical descriptions across Sections III, IV, and V (especially circular swipe, resource-constraint justification, multiprocessing architecture).",
    required_action: "Consolidate: each technical description appears exactly once. Use forward/back references everywhere else. Specifically: unify circular swipe equation, consolidate all resource-constraint text into Introduction, unify multiprocessing description.",
    risk_weight: 2
  },
  {
    code: "R3-5",
    reviewer: "R3",
    section: "Conclusion",
    priority: "MEDIUM",
    category: "New Content",
    exact_comment: "Conclusions are overly descriptive, not analytical. Broader implications for game automation research not discussed.",
    required_action: "Rewrite Section VIII to analytically reflect on: what the 95.7/100.3 hit rate tells us about reactive agents for reflex games; what 3.33 fps implies for CPU-only game-testing deployment; what open problems remain. Add brief ethical discussion of game automation (competitive fairness, terms-of-service implications).",
    risk_weight: 2
  },
  {
    code: "R3-6",
    reviewer: "R3",
    section: "References",
    priority: "MEDIUM",
    category: "Literature",
    exact_comment: "Bibliography almost exclusively covers technical-computational approaches. Missing: games as cultural systems, artificial agency testing, ethical implications of automation in commercial games.",
    required_action: "Add references on: (1) games as AI/cultural testbeds (e.g. Togelius et al.), (2) ethical dimensions of automated game-playing (ToG discussions on bots/fairness), (3) HCI gestural interface literature.",
    risk_weight: 2
  },
  {
    code: "R3-7",
    reviewer: "R3",
    section: "References",
    priority: "MINOR",
    category: "Formatting",
    exact_comment: "Some references point to generic sources like Wikipedia.",
    required_action: "Replace all Wikipedia references with primary sources: official documentation, peer-reviewed papers, or authoritative technical reports.",
    risk_weight: 1
  }
];

// New Missing Items identified by User
const missingItems = [
  {
    code: "MISSING-A",
    reviewer: "Editor",
    section: "General",
    priority: "HIGH",
    category: "Administrative",
    exact_comment: "IEEE ToG expects a Point-by-point response document.",
    required_action: "Draft a separate 'Response to Reviewers' document listing every comment, author response, and location of change.",
    risk_weight: 3,
    phase: 1
  },
  {
    code: "MISSING-B",
    reviewer: "Editor",
    section: "General",
    priority: "HIGH",
    category: "Administrative",
    exact_comment: "Highlight changes using bold or colored text / track changes.",
    required_action: "Prepare two versions: a clean manuscript and a marked version with revisions highlighted.",
    risk_weight: 3,
    phase: 4
  },
  {
    code: "MISSING-C",
    reviewer: "Self-Correction",
    section: "Related Work",
    priority: "HIGH",
    category: "Content",
    exact_comment: "Justify why certain SOTA (UIU-Net, Fleximo, UrbanSAM) were NOT tested.",
    required_action: "Add rigorous arguments on memory footprint and latency incompatibility to justify not experimentally testing these SOTA models.",
    risk_weight: 3,
    phase: 1
  },
  {
    code: "MISSING-D",
    reviewer: "Self-Correction",
    section: "Experiments",
    priority: "HIGH",
    category: "Reproducibility",
    exact_comment: "Reproducibility details are under-specified.",
    required_action: "State explicitly: Arcade mode randomness cannot be seeded; browser version used; frame region fixed; code availability statement.",
    risk_weight: 3,
    phase: 2
  },
  {
    code: "MISSING-E",
    reviewer: "Self-Correction",
    section: "Conclusion",
    priority: "HIGH",
    category: "Ethics",
    exact_comment: "Ethical implications of game automation.",
    required_action: "Add section on Competitive fairness, ToS issues, and Bot usage vs testing tools.",
    risk_weight: 3,
    phase: 3
  }
];

export async function GET() {
  // Clear existing
  const { error: delError } = await supabase
    .from("comments")
    .delete()
    .eq("project_id", project_id);
    
  if (delError) console.error("Error clearing:", delError);

  // Combine and Map Phases
  const allComments = [...comments, ...missingItems];
  
  const phasedComments = allComments.map(c => {
    let phase = 4; // Default to Cleanup
    const code = c.code;

    // Phase 1: Structural Rewrite (Intro, Related Work, Tech Foundations)
    if (["AE-3", "AE-4", "AE-7", "R1-1", "R1-2", "R1-3", "R1-4", "R1-5", "R1-6", "R1-7", "R1-8", "R1-9", "R1-10", "R1-11", "R1-12", "R1-13", "R1-14", "R1-15", "R1-16", "R1-19", "R2-1", "R2-2", "R2-3", "R2-5", "R3-4", "R3-7", "MISSING-A", "MISSING-C"].includes(code)) {
        phase = 1;
    }

    // Phase 2: Experimental Additions (Baselines, Ablation, Complexity, Reproducibility)
    if (["AE-1", "AE-2", "AE-5", "R1-17", "R1-18", "R1-20", "R1-21", "R1-23", "R1-24", "R2-4", "R2-6", "R3-1", "R3-3", "MISSING-D"].includes(code)) {
        phase = 2;
    }

    // Phase 3: Analytical Rewrite (Interpretation, Conclusion)
    if (["AE-6", "R1-22", "R1-25", "R2-7", "R3-2", "R3-5", "R3-6", "MISSING-E"].includes(code)) {
        phase = 3;
    }

    // Phase 4: Cleanup (Admin, Final touches)
    if (["MISSING-B"].includes(code)) {
        phase = 4;
    }

    return { ...c, project_id, phase };
  });

  const { data, error } = await supabase
    .from("comments")
    .insert(phasedComments)
    .select();

  if (error) {
    return NextResponse.json({ success: false, error }, { status: 500 });
  }

  return NextResponse.json({ success: true, count: data.length });
}
