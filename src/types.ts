export interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

export interface ElementPreset {
  name: string;
  symbol: string;
  Z: number; // Atomic Number (Protons)
  A: number; // Mass Number (Protons + Neutrons)
  description: string;
}

export interface Spark {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}
