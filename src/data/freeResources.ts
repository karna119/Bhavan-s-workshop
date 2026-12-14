export interface FreeWorkshopSource {
  id: string;
  name: string;
  category: 'LLM & Prompting' | 'Machine Learning' | 'Automation' | 'Database & Storage';
  licenseOrTier: string;
  description: string;
  url: string;
  worksOffline?: boolean;
}

export const FREE_WORKSHOP_SOURCES: FreeWorkshopSource[] = [
  {
    id: 'google-ai-studio',
    name: 'Google AI Studio',
    category: 'LLM & Prompting',
    licenseOrTier: '100% Free Tier',
    description:
      'Zero-cost workspace to test Gemini prompts, system instructions, and structured outputs for Day 1 and Day 3 labs.',
    url: 'https://aistudio.google.com/',
  },
  {
    id: 'teachable-machine',
    name: 'Google Teachable Machine',
    category: 'Machine Learning',
    licenseOrTier: 'Free Browser Tool',
    description:
      'Train image, sound, and pose classifiers directly in your browser using webcam/mic data without paid GPUs.',
    url: 'https://teachablemachine.withgoogle.com/',
  },
  {
    id: 'n8n-community',
    name: 'n8n Community Edition',
    category: 'Automation',
    licenseOrTier: 'Free Self-Hosted',
    description:
      'Open-source workflow and AI agent automation engine you can self-host locally for free across Days 2–4.',
    url: 'https://docs.n8n.io/hosting/',
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    category: 'Database & Storage',
    licenseOrTier: '100% Free',
    description:
      'Free spreadsheet backend for storing your 15 Capstone FAQs and n8n conversation audit logs.',
    url: 'https://sheets.google.com/',
  },
  {
    id: 'ollama-local',
    name: 'Ollama Local Models',
    category: 'LLM & Prompting',
    licenseOrTier: 'Open Source · Free Offline',
    description:
      'Run open-weight models like Gemma and Llama completely offline on your laptop with zero API cost.',
    url: 'https://ollama.com/',
    worksOffline: true,
  },
  {
    id: 'firebase-indexeddb',
    name: 'Cloud Firestore + IndexedDB',
    category: 'Database & Storage',
    licenseOrTier: 'Free Spark Tier + Built-in',
    description:
      'Powers this LMS backend with free Cloud Firestore persistence and instant offline IndexedDB local sync.',
    url: 'https://firebase.google.com/docs/firestore',
    worksOffline: true,
  },
];
