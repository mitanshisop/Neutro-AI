import { useState, useRef, useEffect } from "react";
import { Message, ElementPreset } from "./types";
import { ELEMENT_PRESETS, SUGGESTED_QUESTIONS, NEUTRON_FUN_FACTS } from "./data";
import { NucleusVisualizer } from "./components/NucleusVisualizer";
import { 
  Send, 
  Sparkles, 
  Atom, 
  HelpCircle, 
  BookOpen, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Flame, 
  Info,
  Layers,
  ArrowRight
} from "lucide-react";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content: "Hello there, young physicist! *cheerful neutral hum* I am **Neutro**, your friendly neighborhood subatomic particle! 🌀\n\nI live cozy inside the atomic nucleus with my positive pals, the protons. I have **no electric charge** (completely neutral!) and a mass of **1 u** (equal to a proton).\n\nAsk me anything about myself, my discovery by James Chadwick, my quarks, or isotopes from your **Class 9 NCERT Atoms chapter**! Let's conquer atomic structure together!",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedElement, setSelectedElement] = useState<ElementPreset>(ELEMENT_PRESETS[4]); // Default to Carbon-12
  const [triggerExcitation, setTriggerExcitation] = useState(false);
  const [isRobotInteractive, setIsRobotInteractive] = useState(false);
  const [activeFact, setActiveFact] = useState(NEUTRON_FUN_FACTS[0]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Audio helper (cute retro synth sounds for subatomic reactions)
  const playSubatomicSound = (frequency: number, type: OscillatorType = "sine", duration: number = 0.1) => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      // Pitch slide for subatomic feel
      if (type === "sine") {
        osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + duration);
      }

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context blocked or failed to load:", e);
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setErrorText(null);
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setLoading(true);
    setTriggerExcitation(true);
    playSubatomicSound(440, "sine", 0.12);

    try {
      // Build simple history for server
      const chatHistory = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: chatHistory })
      });

      if (!res.ok) {
        throw new Error("Oops! My strong nuclear force experienced a glitch. Let's try that query again!");
      }

      const data = await res.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.reply,
        timestamp: new Date()
      }]);

      // Double spark and cute chime sound for Neutro's answer
      setTriggerExcitation(true);
      playSubatomicSound(880, "triangle", 0.2);

    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to communicate with Neutro. Is your API Key configured?");
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: "💥 *nuclear disruption* 💥\n\nOh no! It looks like my connection experienced a tiny subatomic hiccup. Make sure your `GEMINI_API_KEY` is configured in the Secrets tab! Or ask me again in just a second.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const rotateFact = () => {
    const currentIndex = NEUTRON_FUN_FACTS.indexOf(activeFact);
    const nextIndex = (currentIndex + 1) % NEUTRON_FUN_FACTS.length;
    setActiveFact(NEUTRON_FUN_FACTS[nextIndex]);
    playSubatomicSound(600, "sine", 0.08);
  };

  const triggerRobotTouch = () => {
    if (isRobotInteractive) return;
    setIsRobotInteractive(true);
    setTriggerExcitation(true);
    playSubatomicSound(380, "triangle", 0.1);
    setTimeout(() => {
      playSubatomicSound(680, "sine", 0.15);
    }, 100);
    setTimeout(() => {
      setIsRobotInteractive(false);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 flex flex-col font-sans" id="app-root">
      {/* Dynamic Subatomic Sparks Background Layer */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* Main Professional Header */}
      <header className="bg-gradient-to-r from-red-950 via-black to-pink-950 border-b border-red-900/45 px-4 py-3 md:px-6 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          {/* Animated Jumping & Smiling Cute Subatomic Particle Logo */}
          <div 
            className={`relative w-14 h-14 cursor-pointer select-none transition-all duration-300 ease-out z-25 ${
              isRobotInteractive ? "-translate-y-3.5 scale-110 filter drop-shadow-[0_10px_20px_rgba(244,63,94,0.8)]" : "hover:-translate-y-1.5 hover:scale-105 active:scale-95"
            }`}
            onMouseEnter={triggerRobotTouch}
            onClick={triggerRobotTouch}
            title="Touch or click me to watch me jump and smile!"
          >
            {/* Outer Glowing Electron Orbit Rings */}
            <div className={`absolute inset-0 border border-pink-500/35 rounded-full animate-ping`} style={{ animationDuration: '3s' }} />
            <div className={`absolute -inset-1 border border-dashed border-rose-500/40 rounded-full ${isRobotInteractive ? "animate-spin" : "animate-pulse"}`} style={{ animationDuration: isRobotInteractive ? '1s' : '4s' }} />
            <div className={`absolute -inset-2.5 border border-dotted border-pink-400/30 rounded-full ${isRobotInteractive ? "animate-spin" : ""}`} style={{ animationDuration: '2.5s', animationDirection: 'reverse' }} />

            {/* Orbiting tiny valence electrons */}
            <div className={`absolute inset-0 rounded-full ${isRobotInteractive ? "animate-spin" : "animate-spin"}`} style={{ animationDuration: isRobotInteractive ? '1.2s' : '5s' }}>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-yellow-200 border border-white shadow-[0_0_8px_#facc15] animate-pulse" />
            </div>
            <div className={`absolute inset-0 rounded-full ${isRobotInteractive ? "animate-spin" : "animate-spin"}`} style={{ animationDuration: isRobotInteractive ? '0.8s' : '3.5s', animationDirection: 'reverse' }}>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-pink-300 border border-white shadow-[0_0_6px_#f472b6]" />
            </div>

            {/* Main Subatomic Particle Body (Glossy Pink/Red sphere) */}
            <div className={`w-11 h-11 mx-auto mt-1.5 rounded-full bg-gradient-to-br from-pink-400 via-rose-500 to-red-600 border relative flex flex-col items-center justify-center shadow-lg transition-all duration-300 ${
              isRobotInteractive ? "border-pink-300 shadow-pink-500/60 scale-105" : "border-rose-400/60 shadow-rose-950/40"
            }`}>
              {/* Radial glassy shine overlay */}
              <div className="absolute top-0.5 left-1 w-7 h-3.5 rounded-full bg-white/25 blur-[1px]" />
              
              {/* Cute Face Elements */}
              <div className="flex flex-col items-center justify-center gap-0.5 mt-1 select-none z-10">
                {/* Eyes */}
                <div className="flex gap-2.5">
                  {isRobotInteractive ? (
                    <>
                      {/* Happy curved smiling eyes (^ ^) */}
                      <svg className="w-2.5 h-2 text-white filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M1 5L5 1L9 5" />
                      </svg>
                      <svg className="w-2.5 h-2 text-white filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M1 5L5 1L9 5" />
                      </svg>
                    </>
                  ) : (
                    <>
                      {/* Normal sparkly, cute eyes */}
                      <div className="w-2 h-2 rounded-full bg-white relative flex items-center justify-center shadow-inner">
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-950 flex items-center justify-center">
                          {/* Catchlights */}
                          <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                        </div>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-white relative flex items-center justify-center shadow-inner">
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-950 flex items-center justify-center">
                          {/* Catchlights */}
                          <div className="w-0.5 h-0.5 rounded-full bg-white absolute top-0.5 left-0.5" />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Blushing Cheeks */}
                <div className="absolute inset-x-1.5 top-4 flex justify-between px-0.5 pointer-events-none">
                  <div className="w-1.5 h-1 rounded-full bg-red-200/55 blur-[0.5px]" />
                  <div className="w-1.5 h-1 rounded-full bg-red-200/55 blur-[0.5px]" />
                </div>

                {/* Mouth */}
                {isRobotInteractive ? (
                  /* Wide excited happy open mouth */
                  <svg className="w-3 h-2 text-white filter drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]" viewBox="0 0 12 8" fill="currentColor">
                    <path d="M1 1C1 1 3 7 6 7C9 7 11 1 11 1H1Z" stroke="rgba(0,0,0,0.2)" strokeWidth="0.5" />
                  </svg>
                ) : (
                  /* Cute little cat-like curved smirk or small smile */
                  <svg className="w-2.5 h-1.5 text-white/90" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M2 1C3 3 4 4 5 4C6 4 7 3 8 1" />
                  </svg>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black font-mono tracking-tight bg-gradient-to-r from-pink-400 via-rose-300 to-red-400 bg-clip-text text-transparent uppercase">
                NEUTRO
              </h1>
              <span className="text-[10px] bg-red-950/90 border border-red-800/80 px-1.5 py-0.5 rounded font-mono text-red-300 font-bold uppercase animate-pulse">
                CLASS 9 NCERT
              </span>
            </div>
            <p className="text-xs text-rose-300 font-mono">
              The neutral particle itself answering your queries.
            </p>
          </div>
        </div>

        {/* Top bar controls */}
        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              // Simple immediate beep to confirm
              if (!soundEnabled) {
                setTimeout(() => playSubatomicSound(520, "sine", 0.15), 50);
              }
            }}
            className={`p-2 rounded-lg border transition-all flex items-center gap-1.5 font-mono text-xs ${
              soundEnabled 
                ? "bg-pink-950/80 text-pink-300 border-pink-500/50 shadow-md" 
                : "bg-red-950/30 text-gray-400 border-red-950"
            }`}
            title="Toggle micro-retro particle sound effects"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">Sounds: {soundEnabled ? "ON" : "OFF"}</span>
          </button>
        </div>
      </header>

      {/* Main Single-Screen Content Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-hidden">
        
        {/* Left Side: Atomic Visualizer & NCERT Quick Facts (5 columns) */}
        <section className="lg:col-span-5 flex flex-col bg-red-950/15 border border-red-900/35 rounded-2xl overflow-hidden shadow-2xl" id="model-section">
          <div className="flex-1 min-h-[350px] flex flex-col">
            <NucleusVisualizer 
              selectedElement={selectedElement}
              onSelectElement={(elem) => {
                setSelectedElement(elem);
                playSubatomicSound(500, "triangle", 0.1);
              }}
              triggerExcitation={triggerExcitation}
              onExcitationComplete={() => setTriggerExcitation(false)}
            />
          </div>

          {/* Fact Spinner footer */}
          <div className="p-4 bg-gradient-to-r from-red-950/40 to-pink-950/30 border-t border-rose-900/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-pink-300">
                <Flame className="w-4 h-4 text-rose-400 animate-pulse" />
                NEUTRO FUN FACT
              </div>
              <button 
                onClick={rotateFact}
                className="text-xs font-mono text-rose-400 hover:text-rose-200 transition-colors flex items-center gap-1 bg-rose-950/40 px-2 py-0.5 rounded border border-rose-900/40"
              >
                <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
                Next Fact
              </button>
            </div>
            <p className="text-xs text-rose-100 font-serif leading-relaxed bg-black/40 p-2.5 rounded border border-rose-950/45 min-h-[56px] flex items-center">
              "{activeFact}"
            </p>
          </div>
        </section>

        {/* Right Side: Chatbot Core Interface (7 columns) */}
        <section className="lg:col-span-7 flex flex-col bg-gradient-to-b from-red-950/10 via-black to-pink-950/10 border border-pink-900/30 rounded-2xl overflow-hidden shadow-2xl relative" id="chat-section">
          {/* Chat Window Header Status */}
          <div className="p-4 bg-gradient-to-r from-red-950/40 to-pink-950/40 border-b border-pink-900/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
              </div>
              <div>
                <span className="text-xs font-mono text-pink-200 font-bold block leading-none">AGENT NEUTRO</span>
                <span className="text-[10px] text-gray-400 font-mono">Spin: 1/2 • Charge: 0 • Quarks: udd</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded border border-red-900/30 text-[11px] font-mono text-rose-200">
              <BookOpen className="w-3.5 h-3.5 text-rose-400" />
              Class 9 syllabus ready
            </div>
          </div>

          {/* Error Banner */}
          {errorText && (
            <div className="bg-red-900/50 border-b border-red-600 text-red-200 px-4 py-2 text-xs font-mono flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Info className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorText}</span>
              </div>
              <button 
                onClick={() => setErrorText(null)}
                className="text-[10px] bg-red-950 px-2 py-0.5 rounded border border-red-700/60 hover:bg-red-900"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Scrolling Chat Bubble Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[500px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed font-sans shadow-lg ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-br-none border border-pink-400/30"
                      : "bg-red-950/45 text-rose-100 rounded-bl-none border border-red-900/40 backdrop-blur-sm"
                  }`}
                >
                  {/* Sender Label */}
                  <span className="block text-[9px] font-mono tracking-wider text-rose-300/80 mb-1 uppercase">
                    {msg.role === "user" ? "You (Student)" : "Neutron 🌀"}
                  </span>

                  {/* Render Message with rich text or NCERT highlighted styling */}
                  <div className="whitespace-pre-wrap font-sans text-rose-50/95">
                    {msg.content.split("\n").map((line, i) => {
                      // Highlight bullet points and cute actions
                      let formatted = line;
                      if (formatted.startsWith("*") && formatted.endsWith("*")) {
                        return (
                          <div key={i} className="text-xs font-mono text-pink-400 italic my-1 bg-pink-950/20 py-0.5 px-1.5 rounded border border-pink-950/40 inline-block">
                            {formatted}
                          </div>
                        );
                      }
                      return <p key={i} className={i > 0 ? "mt-1.5" : ""}>{formatted}</p>;
                    })}
                  </div>

                  <span className="block text-right text-[8px] text-rose-300/50 mt-1.5">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-red-950/35 border border-red-900/30 text-rose-300 max-w-[80%] rounded-2xl rounded-bl-none px-4 py-3 text-sm flex items-center gap-2">
                  <div className="flex space-x-1.5">
                    <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="font-mono text-xs">Neutron is spinning inside the nucleus...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick NCERT suggested questions board */}
          <div className="px-4 py-2 border-t border-pink-900/20 bg-black/50">
            <p className="text-[10px] font-mono font-bold text-rose-300 uppercase mb-1.5 flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-pink-400" /> Suggested Chapter 4 Questions:
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-pink-950 scrollbar-track-transparent">
              {SUGGESTED_QUESTIONS.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(question)}
                  disabled={loading}
                  className="px-2.5 py-1 text-[11px] rounded bg-pink-950/30 hover:bg-pink-900/30 active:scale-95 text-pink-200 hover:text-white border border-pink-950 transition-all whitespace-nowrap cursor-pointer shrink-0"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box Footer */}
          <div className="p-4 bg-gradient-to-t from-red-950/40 to-black border-t border-pink-900/30">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask Neutro (e.g. 'How were you discovered?', 'What is Chadwick\'s experiment?')..."
                className="flex-1 bg-black/60 border border-pink-900/50 hover:border-pink-800/80 focus:border-pink-500 rounded-xl px-4 py-3 text-sm text-white placeholder-rose-900/60 focus:outline-none focus:ring-1 focus:ring-pink-500/50 font-sans transition-all"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                className="bg-gradient-to-r from-pink-500 to-red-600 hover:from-pink-600 hover:to-red-700 disabled:from-gray-900 disabled:to-gray-950 disabled:text-gray-600 text-white font-mono font-bold text-xs px-5 rounded-xl flex items-center gap-1.5 transition-all active:scale-95 border border-pink-400/35"
              >
                <span>SEND</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="mt-2.5 flex items-center justify-between text-[10px] text-gray-500 font-mono">
              <span>NCERT Class 9 • Atoms and Molecules • Chapter 4 Structure of the Atom</span>
              <span>1 amu = 1.67 × 10⁻²⁷ kg</span>
            </div>
          </div>
        </section>

      </main>

      {/* Footer bar */}
      <footer className="bg-black border-t border-red-950/80 py-3 text-center text-xs text-gray-600 font-mono">
        <p>© 2026 Neutro • Crafted with Pink & Red Subatomic Power for Class 9 Physics.</p>
      </footer>
    </div>
  );
}
