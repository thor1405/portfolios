/**
 * ILLUSTRATIVE board data for the Hardware Lab viewer.
 * This is a generic microcontroller breakout used to demonstrate the viewer —
 * it is NOT presented as one of Johan's completed boards. Replace with data
 * from your own KiCad project (or a GLB/STEP export) when available.
 */

export type V2 = [number, number];

export type PcbComponent = {
  id: string;
  ref: string;
  name: string;
  pkg: string;
  role: string;
  kind: "qfp" | "sot" | "usb" | "crystal" | "cap" | "res" | "led" | "header" | "switch";
  pos: V2;
  rot?: number;
};

export const BOARD = { w: 6, d: 4, thickness: 0.08 };

export const components: PcbComponent[] = [
  { id: "u1", ref: "U1", name: "Microcontroller", pkg: "LQFP-48", role: "Main processor: runs firmware, drives GPIO and talks USB.", kind: "qfp", pos: [0, 0] },
  { id: "u2", ref: "U2", name: "3.3 V LDO regulator", pkg: "SOT-223", role: "Drops 5 V USB power to a clean 3.3 V rail for the logic.", kind: "sot", pos: [-2, -1.1] },
  { id: "j1", ref: "J1", name: "USB Type-C receptacle", pkg: "USB-C 16-pin", role: "Power input and differential data pair (D+/D−).", kind: "usb", pos: [-2.72, 0], rot: Math.PI / 2 },
  { id: "y1", ref: "Y1", name: "Crystal oscillator", pkg: "HC-49 SMD", role: "Precise clock reference for the MCU and USB timing.", kind: "crystal", pos: [1.05, -0.9] },
  { id: "c1", ref: "C1", name: "Decoupling capacitor", pkg: "0805", role: "Local charge reservoir that suppresses supply noise at the MCU pins.", kind: "cap", pos: [-0.75, -0.45] },
  { id: "c2", ref: "C2", name: "Decoupling capacitor", pkg: "0805", role: "Second VDD decoupling cap, placed close to the power pin.", kind: "cap", pos: [0.75, 0.45] },
  { id: "c3", ref: "C3", name: "Regulator output cap", pkg: "0805", role: "Stabilises the LDO output loop.", kind: "cap", pos: [-1.45, -1.45] },
  { id: "r1", ref: "R1", name: "LED current-limit resistor", pkg: "0603", role: "Sets the status LED current.", kind: "res", pos: [1.0, 1.5] },
  { id: "d1", ref: "D1", name: "Status LED", pkg: "0603", role: "Visual heartbeat driven by a GPIO pin.", kind: "led", pos: [1.6, 1.5] },
  { id: "sw1", ref: "SW1", name: "Reset switch", pkg: "Tactile 4.5 mm", role: "Pulls the MCU reset line low.", kind: "switch", pos: [-1.2, 1.4] },
  { id: "j2", ref: "J2", name: "GPIO pin header", pkg: "1×8, 2.54 mm", role: "Breaks out eight MCU signals for prototyping.", kind: "header", pos: [2.62, 0], rot: Math.PI / 2 },
];

const headerZ = Array.from({ length: 8 }, (_, i) => -1.05 + i * 0.3);
const mcuPadZ = Array.from({ length: 8 }, (_, i) => -0.35 + i * 0.1);

/** Top copper (F.Cu) traces as polylines in board XZ coordinates. */
export const topTraces: V2[][] = [
  // USB D+/D−
  [[-2.5, 0.08], [-1.4, 0.08], [-1.2, 0.12], [-0.6, 0.12]],
  [[-2.5, -0.08], [-0.6, -0.08]],
  // VBUS → regulator in
  [[-2.5, 0.32], [-2.25, 0.32], [-2.25, -0.65], [-2.05, -0.85]],
  // 3V3 → MCU
  [[-1.7, -1.1], [-1.0, -1.1], [-0.6, -0.7], [-0.3, -0.7], [-0.3, -0.6]],
  // crystal
  [[0.3, -0.6], [0.3, -0.8], [0.85, -0.8]],
  [[0.45, -0.6], [0.45, -1.0], [0.85, -1.0]],
  // LED via resistor
  [[0.2, 0.6], [0.2, 1.2], [0.5, 1.5], [0.88, 1.5]],
  [[1.12, 1.5], [1.48, 1.5]],
  // reset
  [[-0.2, 0.6], [-0.2, 1.0], [-0.6, 1.4], [-0.95, 1.4]],
  // decoupling stubs
  [[-0.75, -0.45], [-0.6, -0.3]],
  [[0.75, 0.45], [0.6, 0.3]],
  // GPIO fan-out to header
  ...mcuPadZ.map((zp, i): V2[] => {
    const zh = headerZ[i];
    const x0 = 1.15;
    return [[0.6, zp], [x0, zp], [x0 + Math.abs(zh - zp), zh], [2.45, zh]];
  }),
];

/** Bottom copper (B.Cu) traces. */
export const bottomTraces: V2[][] = [
  [[-2.4, 1.75], [2.4, 1.75]],
  [[-2.4, -1.75], [2.4, -1.75]],
  [[-1.2, 0.12], [-1.2, 0.9], [-0.8, 1.3], [0.6, 1.3]],
  [[1.15, -0.35], [1.6, -0.8], [2.4, -0.8]],
  [[-2.25, -0.65], [-2.4, -1.0], [-2.4, -1.75]],
];

/** Plated through-hole vias that stitch the layers together. */
export const vias: V2[] = [
  [-1.2, 0.12], [0.6, 1.3], [1.15, -0.35], [2.4, -0.8], [-2.25, -0.65], [-2.4, 1.75], [2.4, 1.75], [-2.4, -1.75], [2.4, -1.75],
  [0, 1.75], [0, -1.75], [-1.6, 1.75], [1.6, -1.75],
];

export const mountingHoles: V2[] = [[-2.78, -1.78], [2.78, -1.78], [-2.78, 1.78], [2.78, 1.78]];
