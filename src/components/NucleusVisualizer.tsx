import React, { useEffect, useRef, useState } from "react";
import { ElementPreset, Spark } from "../types";
import { ELEMENT_PRESETS } from "../data";
import { Sparkles, Zap, Atom, HelpCircle } from "lucide-react";

interface NucleusVisualizerProps {
  selectedElement: ElementPreset;
  onSelectElement: (element: ElementPreset) => void;
  triggerExcitation: boolean;
  onExcitationComplete: () => void;
}

interface Nucleon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: "proton" | "neutron";
  radius: number;
  color: string;
  label: string;
}

export const NucleusVisualizer: React.FC<NucleusVisualizerProps> = ({
  selectedElement,
  onSelectElement,
  triggerExcitation,
  onExcitationComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [nucleons, setNucleons] = useState<Nucleon[]>([]);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const nucleonsRef = useRef<Nucleon[]>([]);
  const animationFrameId = useRef<number | null>(null);

  // Initialize nucleons when selected element changes
  useEffect(() => {
    const numProtons = selectedElement.Z;
    const numNeutrons = selectedElement.A - selectedElement.Z;
    const totalNucleons = numProtons + numNeutrons;

    const newNucleons: Nucleon[] = [];
    
    // Distribute nucleons in a cluster using Fermat's spiral or concentric rings
    for (let i = 0; i < totalNucleons; i++) {
      // Determine if this nucleon is a proton or a neutron
      // Try to interleave them for a balanced cluster
      let type: "proton" | "neutron" = "proton";
      if (numProtons === 0) {
        type = "neutron";
      } else if (numNeutrons === 0) {
        type = "proton";
      } else {
        // Interleave based on ratio
        type = (i % (Math.ceil(totalNucleons / numProtons) || 1) === 0) && newNucleons.filter(n => n.type === "proton").length < numProtons
          ? "proton"
          : "neutron";
        
        // Final fallback to ensure exact counts
        const currentProtons = newNucleons.filter(n => n.type === "proton").length;
        if (currentProtons >= numProtons) {
          type = "neutron";
        } else if (i - currentProtons >= numNeutrons) {
          type = "proton";
        }
      }

      // Physics positioning: distribute around center (0,0) initially with some random spread
      const angle = i * 2.39996; // Golden angle in radians
      const distance = Math.sqrt(i) * 14 + 5; // Spread outwards
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;

      newNucleons.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        type,
        radius: 12,
        color: type === "proton" ? "#ef4444" : "#ec4899", // Proton: Red, Neutron: Pink
        label: type === "proton" ? "+" : "0",
      });
    }

    setNucleons(newNucleons);
    nucleonsRef.current = newNucleons;

    // Create entry burst of sparks
    createSparkExplosion(200, 200, 40);
  }, [selectedElement]);

  // Handle excitation request from parent (e.g. when chatbot speaks)
  useEffect(() => {
    if (triggerExcitation) {
      const canvas = canvasRef.current;
      if (canvas) {
        createSparkExplosion(canvas.width / 2, canvas.height / 2, 70);
        // Jiggle nucleons intensely
        nucleonsRef.current = nucleonsRef.current.map(n => ({
          ...n,
          vx: n.vx + (Math.random() - 0.5) * 15,
          vy: n.vy + (Math.random() - 0.5) * 15,
        }));
      }
      onExcitationComplete();
    }
  }, [triggerExcitation]);

  // Spark generator helper
  const createSparkExplosion = (x: number, y: number, count: number) => {
    const newSparks: Spark[] = [];
    const colors = [
      "#ec4899", // Pink
      "#ef4444", // Red
      "#f43f5e", // Rose
      "#db2777", // Deep pink
      "#dc2626", // Deep red
      "#ffffff", // White-hot
      "#fef08a", // Soft yellow spark
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      const maxLife = Math.random() * 30 + 20;

      newSparks.push({
        id: Math.random() + i,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3.5 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: maxLife,
        maxLife,
      });
    }

    sparksRef.current = [...sparksRef.current, ...newSparks];
  };

  // Main Canvas Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.width = 400;
    let height = canvas.height = 400;

    // Update canvas size dynamically if possible
    if (containerRef.current) {
      width = canvas.width = containerRef.current.clientWidth;
      height = canvas.height = containerRef.current.clientHeight || 400;
    }

    let electronAngle = 0;

    const updateAndDraw = () => {
      ctx.clearRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;

      // Draw Bohr Orbits (shells) - Class 9 NCERT representation
      const shellRadii = [80, 130, 180];
      const shellNames = ["K Shell", "L Shell", "M Shell"];
      
      // Draw background space grids or orbital rings
      ctx.strokeStyle = "rgba(236, 72, 153, 0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      shellRadii.forEach((r, idx) => {
        if (selectedElement.Z > (idx === 0 ? 0 : idx === 1 ? 2 : 10)) {
          ctx.beginPath();
          ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
          ctx.stroke();

          // Shell Label
          ctx.font = "9px monospace";
          ctx.fillStyle = "rgba(236, 72, 153, 0.4)";
          ctx.fillText(shellNames[idx], centerX + r - 35, centerY - 5);
        }
      });
      ctx.setLineDash([]); // Reset line dash

      // Physics update for Nucleons (Nucleus clustering)
      const nucleonsList = nucleonsRef.current;
      const k = 0.06; // Strong force bounding attraction
      const repulsionDist = 24; // Diameters

      for (let i = 0; i < nucleonsList.length; i++) {
        const n1 = nucleonsList[i];

        // Gravitate towards nucleus center
        const ax = -n1.x * k;
        const ay = -n1.y * k;
        n1.vx += ax;
        n1.vy += ay;

        // Repel from other nucleons (collision resolution)
        for (let j = i + 1; j < nucleonsList.length; j++) {
          const n2 = nucleonsList[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < repulsionDist) {
            const overlap = repulsionDist - dist;
            // Normalized collision normal vector
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);

            // Separate them
            n1.x -= nx * overlap * 0.5;
            n1.y -= ny * overlap * 0.5;

            // Simple elastic bounce
            const force = 0.4;
            n1.vx -= nx * force;
            n1.vy -= ny * force;
            n2.vx += nx * force;
            n2.vy += ny * force;
          }
        }

        // Apply friction
        n1.vx *= 0.85;
        n1.vy *= 0.85;

        // Update positions
        n1.x += n1.vx;
        n1.y += n1.vy;
      }

      // Draw Protons and Neutrons
      // Draw shadow first for all nucleons to give a beautiful glowing depth
      ctx.shadowBlur = 15;
      nucleonsList.forEach((n) => {
        ctx.shadowColor = n.color;
        ctx.beginPath();
        ctx.arc(centerX + n.x, centerY + n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.fill();

        // Highlighting glossy bubble effect
        const gradient = ctx.createRadialGradient(
          centerX + n.x - 4, centerY + n.y - 4, 1,
          centerX + n.x, centerY + n.y, n.radius
        );
        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.3, n.color);
        gradient.addColorStop(1, "rgba(0,0,0,0.5)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX + n.x, centerY + n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();

        // Text labels inside particle (+ for Proton, 0 for Neutron)
        ctx.shadowBlur = 0; // Turn off shadow for text
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.label, centerX + n.x, centerY + n.y);
      });

      // Draw Orbiting Electrons (Yellow speedsters)
      electronAngle += 0.02;
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#fef08a"; // Yellow glow
      ctx.fillStyle = "#fef08a";

      const numElectrons = selectedElement.Z;
      // Distribute electrons in shells (K: up to 2, L: up to 8, M: rest)
      let electronsLeft = numElectrons;
      const shellConfigurations = [
        { radius: 80, max: 2, speedMult: 1.5 },
        { radius: 130, max: 8, speedMult: 1.0 },
        { radius: 180, max: 18, speedMult: 0.7 }
      ];

      shellConfigurations.forEach((shell, shellIdx) => {
        if (electronsLeft <= 0) return;
        const countInThisShell = Math.min(electronsLeft, shell.max);
        electronsLeft -= countInThisShell;

        for (let eIdx = 0; eIdx < countInThisShell; eIdx++) {
          const spacingAngle = (Math.PI * 2 / countInThisShell) * eIdx;
          const currentAngle = electronAngle * shell.speedMult + spacingAngle;
          
          const ex = centerX + Math.cos(currentAngle) * shell.radius;
          const ey = centerY + Math.sin(currentAngle) * shell.radius;

          // Draw electron
          ctx.beginPath();
          ctx.arc(ex, ey, 5, 0, Math.PI * 2);
          ctx.fill();

          // Subtle tail/trail for electrons
          ctx.strokeStyle = "rgba(254, 240, 138, 0.3)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(
            centerX,
            centerY,
            shell.radius,
            currentAngle - 0.4,
            currentAngle
          );
          ctx.stroke();
        }
      });
      ctx.shadowBlur = 0; // Turn off shadows

      // Update and Draw Sparks
      const activeSparks = sparksRef.current;
      for (let i = activeSparks.length - 1; i >= 0; i--) {
        const s = activeSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05; // slight gravity
        s.life--;
        s.alpha = s.life / s.maxLife;

        if (s.life <= 0) {
          activeSparks.splice(i, 1);
          continue;
        }

        // Draw glowing spark
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = s.color;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId.current = requestAnimationFrame(updateAndDraw);
    };

    updateAndDraw();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [selectedElement]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Trigger high-intensity sparks
    createSparkExplosion(x, y, 35);

    // Apply impulse force to nucleons outwards from the click point
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const clickXFromCenter = x - centerX;
    const clickYFromCenter = y - centerY;

    nucleonsRef.current = nucleonsRef.current.map((n) => {
      const dx = n.x - clickXFromCenter;
      const dy = n.y - clickYFromCenter;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      
      if (dist < 100) {
        // Exert explosive force
        const force = (100 - dist) * 0.15;
        return {
          ...n,
          vx: n.vx + (dx / dist) * force,
          vy: n.vy + (dy / dist) * force,
        };
      }
      return n;
    });
  };

  const triggerManualFission = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    createSparkExplosion(cx, cy, 100);

    // Explode nucleons outwards
    nucleonsRef.current = nucleonsRef.current.map((n) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 6;
      return {
        ...n,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      };
    });
  };

  const protons = selectedElement.Z;
  const neutrons = selectedElement.A - selectedElement.Z;

  return (
    <div className="flex flex-col h-full select-none" id="nucleus-visualizer-container">
      {/* Header Info */}
      <div className="p-4 bg-red-950/45 border-b border-rose-900/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Atom className="w-5 h-5 text-rose-400 animate-spin" style={{ animationDuration: '6s' }} />
            <h2 className="text-sm font-mono font-bold text-rose-200 tracking-wider">
              NCERT NUCLEUS MODEL
            </h2>
          </div>
          <div className="bg-rose-950/80 border border-rose-800/60 rounded px-2 py-0.5 text-xs text-rose-300 font-mono">
            {selectedElement.name} ({selectedElement.symbol})
          </div>
        </div>

        {/* NCERT Equation */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono">
          <div className="bg-red-950/60 border border-red-900/50 rounded p-1.5">
            <p className="text-[10px] text-gray-400">MASS NUMBER (A)</p>
            <p className="text-base font-bold text-red-400">{selectedElement.A}</p>
          </div>
          <div className="bg-red-950/60 border border-red-900/50 rounded p-1.5">
            <p className="text-[10px] text-gray-400">PROTONS (Z)</p>
            <p className="text-base font-bold text-rose-400">{protons}</p>
          </div>
          <div className="bg-red-950/60 border border-red-900/50 rounded p-1.5">
            <p className="text-[10px] text-gray-400">NEUTRONS (N)</p>
            <p className="text-base font-bold text-pink-400">{neutrons}</p>
          </div>
        </div>

        {/* NCERT Formula Display */}
        <div className="mt-2 text-center text-xs font-mono text-rose-300/95 bg-pink-950/40 border border-pink-900/30 rounded py-1">
          Formula: <span className="text-pink-400 font-bold">N = A - Z</span> ➜ {selectedElement.A} - {protons} = <span className="text-pink-400 font-bold">{neutrons} Neutrons</span>
        </div>
      </div>

      {/* Interactive Stage */}
      <div 
        ref={containerRef} 
        className="flex-1 relative bg-gradient-to-b from-red-950/80 via-black to-red-950/70 overflow-hidden cursor-crosshair min-h-[220px]"
      >
        <canvas 
          ref={canvasRef} 
          onClick={handleCanvasClick}
          className="absolute inset-0 w-full h-full"
        />

        {/* Floating instruction */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-none bg-black/60 backdrop-blur-md border border-rose-950/80 rounded-full px-3 py-1 text-[10px] text-rose-300 flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-pink-400 animate-pulse" />
          Click nucleus or orbits to release subatomic sparks!
        </div>

        {/* Left indicators */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 text-[9px] font-mono pointer-events-none bg-black/40 backdrop-blur-sm p-1.5 rounded border border-rose-950/40">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-pink-400 to-pink-600 border border-pink-300" />
            <span className="text-pink-300 font-bold">Neutron (0)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-red-400 to-red-600 border border-red-300" />
            <span className="text-red-300 font-bold">Proton (+)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-200 border border-yellow-100" />
            <span className="text-yellow-200 font-bold">Electron (-)</span>
          </div>
        </div>
      </div>

      {/* Preset Selector & Action triggers */}
      <div className="p-4 bg-red-950/30 border-t border-rose-900/30 flex flex-col gap-3">
        {/* Preset list */}
        <div>
          <label className="text-[10px] font-mono font-bold text-rose-300 uppercase block mb-1">
            Choose NCERT Element Preset:
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-rose-900 scrollbar-track-transparent">
            {ELEMENT_PRESETS.map((elem) => (
              <button
                key={elem.name}
                onClick={() => onSelectElement(elem)}
                className={`px-2.5 py-1 text-xs rounded font-mono font-medium transition-all whitespace-nowrap border shrink-0 ${
                  selectedElement.name === elem.name
                    ? "bg-gradient-to-r from-pink-600 to-red-600 border-rose-400 text-white shadow-lg shadow-pink-900/30"
                    : "bg-red-950/40 hover:bg-red-900/35 border-rose-950 text-rose-300"
                }`}
              >
                {elem.symbol} <span className="text-[10px] opacity-80">{elem.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Presets Description */}
        <p className="text-xs text-rose-200/90 leading-relaxed italic bg-black/20 p-2 rounded border border-rose-950/30">
          "{selectedElement.description}"
        </p>

        {/* Energy Boost Buttons */}
        <div className="flex gap-2">
          <button
            onClick={triggerManualFission}
            className="flex-1 bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 hover:from-pink-600 hover:via-rose-600 hover:to-red-600 active:scale-95 text-white font-mono font-bold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md border border-rose-400/45"
          >
            <Zap className="w-4 h-4 text-yellow-200 animate-pulse" />
            TRIGGER ATOMIC EXCITATION!
          </button>
        </div>
      </div>
    </div>
  );
};
