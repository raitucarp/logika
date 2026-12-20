/**
 * The running example of the rakit "musi-twin", shared by the diorama and its diagram: the coffee stall on the left
 * bank; Tukang Ulu's bamboo raft house (ordinary pairs ⟨a, b⟩ = {{a}, {a, b}}) and Tukang Ilir's timber-log raft
 * house (mirrored pairs ‖a, b‖ = {{b}, {a, b}}); the same cargo on both, three crates of pempek and one float,
 * recorded by Ulu with ⟨3, 1⟩ and by Ilir with ‖3, 1‖ (other sets), yet both ride two units deep on the gauge; and three mooring posts for the three
 * zeros 0, 0_ℤ = [0, 0] and 0_ℚ = [0_ℤ, 1_ℤ], at brace depths 0, 3 and 6. Lengths in world units, the river's
 * surface at WATER above the floor.
 */
export const WATER = 0.1;
/** The raft houses are the lab's rafts at this scale. */
export const RAFT_SCALE = 0.7;
export const KEDAI = { x: -2.0, z: -0.05 };
export const ULU = { x: -0.55, z: -0.25 };
export const ILIR = { x: 1.4, z: -0.25 };
export const GAUGE = { x: (ULU.x + ILIR.x) / 2, z: 0.28 };
/** Crates and floats each raft carries: three of pempek and one float, a net load of 2. */
export const CARGO = { crates: 3, floats: 1 };
/** The three zeros: their plates and how tall each post stands (taller the more braces it hides). */
export const ZERO_POSTS = [
  { text: "0", depth: 0, x: 0.8, width: 0.34 },
  { text: "0ℤ", depth: 3, x: 1.45, width: 0.56 },
  { text: "0ℚ", depth: 6, x: 2.1, width: 0.56 },
];
export const POSTS_Z = 0.95;
export const postHeight = (depth: number) => 0.35 + depth * 0.08;
