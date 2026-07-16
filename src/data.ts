import { ElementPreset } from "./types";

export const ELEMENT_PRESETS: ElementPreset[] = [
  {
    name: "Hydrogen (Protium)",
    symbol: "¹H",
    Z: 1,
    A: 1,
    description: "The ONLY stable nucleus in the universe with ZERO neutrons! Just one proton and one orbiting electron."
  },
  {
    name: "Deuterium (Isotope)",
    symbol: "²H",
    Z: 1,
    A: 2,
    description: "Heavy hydrogen! It has 1 proton and 1 neutron. Used in nuclear reactors as heavy water."
  },
  {
    name: "Helium-4",
    symbol: "⁴He",
    Z: 2,
    A: 4,
    description: "Extremely stable! Contains 2 protons and 2 neutrons tightly bound in an alpha particle."
  },
  {
    name: "Lithium-7",
    symbol: "⁷Li",
    Z: 3,
    A: 7,
    description: "Contains 3 protons and 4 neutrons. NCERT Chapter 4 exemplar element."
  },
  {
    name: "Carbon-12",
    symbol: "¹²C",
    Z: 6,
    A: 12,
    description: "The standard for atomic mass! Has exactly 6 protons and 6 neutrons."
  },
  {
    name: "Carbon-14 (Isotope)",
    symbol: "¹⁴C",
    Z: 6,
    A: 14,
    description: "Radioactive carbon! It has 6 protons and 8 neutrons. Used in radiocarbon dating to find the age of ancient fossils."
  },
  {
    name: "Nitrogen-14",
    symbol: "¹⁴N",
    Z: 7,
    A: 14,
    description: "Makes up 78% of Earth's atmosphere. Features 7 protons and 7 neutrons."
  },
  {
    name: "Oxygen-16",
    symbol: "¹⁶O",
    Z: 8,
    A: 16,
    description: "The gas of life! Contains exactly 8 protons and 8 neutrons."
  },
  {
    name: "Sodium-23",
    symbol: "²³Na",
    Z: 11,
    A: 23,
    description: "A highly reactive alkali metal. Has 11 protons and 12 neutrons (23 - 11 = 12!)."
  }
];

export const SUGGESTED_QUESTIONS = [
  "Who discovered you and in what year?",
  "What is your electrical charge and mass?",
  "Why does ordinary hydrogen have no neutrons?",
  "What is your role inside the atomic nucleus?",
  "How do you calculate neutrons using A and Z?",
  "What happens if you are a 'free' neutron?",
  "Tell me about your isotopes!"
];

export const NEUTRON_FUN_FACTS = [
  "I am neutral, which makes me excellent at penetrating nuclei since protons don't push me away with electrostatics!",
  "Outside the cozy nucleus, I only survive for about 14 minutes and 40 seconds before decaying into a proton, electron, and antineutrino.",
  "Even though I'm electrically neutral overall, I am made of charged quarks (one Up quark, two Down quarks)!",
  "A spoonful of a neutron star (which is composed entirely of neutrons) would weigh about 6 billion tons!",
  "James Chadwick was awarded the Nobel Prize in Physics in 1935 for discovering me in 1932."
];
