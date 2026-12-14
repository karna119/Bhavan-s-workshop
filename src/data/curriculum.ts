import type {
  AnnouncementItem,
  CapstoneSubmission,
  CohortSettings,
  DaySummary,
  LearnerProgressRecord,
  ModuleSummary,
  PeerFeedbackItem,
  TopicItem,
  UserProfile,
} from '../types/lms';

export const WORKSHOP_MODULES: ModuleSummary[] = [
  {
    moduleIndex: 1,
    moduleName: 'Evolution of AI: AI to Agentic AI',
    day: 1,
    description:
      'From rule-based expert systems and deep learning to LLMs and tool-using AI agents with human-in-the-loop checkpoints.',
    accentColor: '#F97316',
  },
  {
    moduleIndex: 2,
    moduleName: 'AI and Prompting',
    day: 1,
    description:
      'Master Role, Task, Context, and Format prompt design alongside Responsible AI checks for bias, privacy, and accuracy.',
    accentColor: '#EC4899',
  },
  {
    moduleIndex: 3,
    moduleName: 'Teachable Machine',
    day: 2,
    description:
      'Collect balanced webcam, sound, and pose datasets, train a 3-class classifier, and diagnose overfitting or bad lighting failures.',
    accentColor: '#3B82F6',
  },
  {
    moduleIndex: 4,
    moduleName: 'Automation with n8n',
    day: 2,
    description:
      'Connect event triggers, AI sentiment labeling, and summaries to automatically log to Google Sheets and alert via Telegram or email.',
    accentColor: '#10B981',
  },
  {
    moduleIndex: 5,
    moduleName: 'AI Agents with n8n',
    day: 3,
    description:
      'Build memory-enabled chatbots grounded in Google Sheets FAQs with the "I don\'t know" safety rule and human approval steps.',
    accentColor: '#8B5CF6',
  },
  {
    moduleIndex: 6,
    moduleName: 'Capstone Project',
    day: 4,
    description:
      'Plan a topic, author 15 FAQs, wire your chatbot + logging workflow, run 10 test questions, and deliver a 5-minute demo.',
    accentColor: '#F59E0B',
  },
];

export const WORKSHOP_DAYS: DaySummary[] = [
  {
    day: 1,
    title: 'Day 1: AI Evolution & Prompt Craft',
    focus: 'From rule-based systems and deep learning to LLMs, agentic architectures, and responsible prompting.',
    moduleNames: ['Evolution of AI: AI to Agentic AI', 'AI and Prompting'],
  },
  {
    day: 2,
    title: 'Day 2: Teachable Machine & n8n Automation',
    focus: 'Train image, sound, and pose classifiers, inspect model failures, and build automated n8n + Sheets pipelines.',
    moduleNames: ['Teachable Machine', 'Automation with n8n'],
  },
  {
    day: 3,
    title: 'Day 3: AI Agents with n8n',
    focus: 'Design conversational chatbots with memory, ground answers in Google Sheets FAQs, and add human approval loops.',
    moduleNames: ['AI Agents with n8n'],
  },
  {
    day: 4,
    title: 'Day 4: Capstone Build, Test & Demo',
    focus: 'Assemble your 15-FAQ agentic chatbot, validate against 10 test questions, and deliver a 5-minute live demo.',
    moduleNames: ['Capstone Project'],
  },
];

export const CURRICULUM_TOPICS: TopicItem[] = [
  {
    id: 1,
    day: 1,
    moduleIndex: 1,
    moduleName: 'Evolution of AI: AI to Agentic AI',
    topic: 'Rule-Based AI to Machine Learning',
    subtopics: [
      'What AI is',
      'Early AI and expert systems',
      'Rules vs learning from data',
      'Everyday examples (spam filters, recommendations)',
    ],
    learningOutcome: 'Distinguish hand-coded rule-based expert systems from data-driven Machine Learning models.',
    labKind: 'ai-evolution',
    quiz: [
      {
        id: 'q1-1',
        question: 'How does Machine Learning differ from early rule-based expert systems?',
        options: [
          'ML learns patterns from example data instead of relying only on manually written if-then rules.',
          'ML requires zero training data to classify spam.',
          'Rule-based systems automatically rewrite their own weights using backpropagation.',
        ],
        correctIndex: 0,
        explanation: 'Expert systems follow explicit human-authored rules, while ML infers decision boundaries directly from labeled or unlabeled examples.',
      },
      {
        id: 'q1-2',
        question: 'Which everyday product relies heavily on Machine Learning pattern recognition?',
        options: [
          'A static HTML contact form',
          'Email spam filters and streaming recommendation engines',
          'A manual calculator keypad',
        ],
        correctIndex: 1,
        explanation: 'Spam filters and recommendation feeds adapt continuously from user behavior and message patterns.',
      },
    ],
  },
  {
    id: 2,
    day: 1,
    moduleIndex: 1,
    moduleName: 'Evolution of AI: AI to Agentic AI',
    topic: 'Deep Learning',
    subtopics: [
      'Neural networks in simple terms',
      'Image, speech and face recognition',
      'Hands-on with recognition demos',
    ],
    learningOutcome: 'Explain how layered neural networks extract features for vision and speech recognition.',
    labKind: 'ai-evolution',
    quiz: [
      {
        id: 'q2-1',
        question: 'Why are Deep Learning models called "deep" neural networks?',
        options: [
          'They store files deep inside compressed zip archives.',
          'They stack multiple hidden layers that learn progressively richer representations.',
          'They can only run offline without GPUs.',
        ],
        correctIndex: 1,
        explanation: 'Multiple stacked layers allow early layers to detect edges/phonemes and deeper layers to recognize full objects or spoken words.',
      },
      {
        id: 'q2-2',
        question: 'Which task is a core strength of modern Deep Learning?',
        options: [
          'Image, speech, and face recognition from raw pixels or audio waves',
          'Only sorting columns alphabetically in a spreadsheet',
          'Replacing database primary keys',
        ],
        correctIndex: 0,
        explanation: 'Deep neural networks excel at unstructured sensory inputs like images, audio, and video.',
      },
    ],
  },
  {
    id: 3,
    day: 1,
    moduleIndex: 1,
    moduleName: 'Evolution of AI: AI to Agentic AI',
    topic: 'Generative AI and LLMs',
    subtopics: [
      'How AI creates text, images and music',
      'Free-tier LLMs such as Gemini (Google AI Studio) & open-weight models',
      'Hands-on generating text and images',
    ],
    learningOutcome: 'Understand how Large Language Models and generative models synthesize novel text, visuals, and audio.',
    labKind: 'ai-evolution',
    quiz: [
      {
        id: 'q3-1',
        question: 'What distinguishes Generative AI from traditional classification models?',
        options: [
          'Generative AI creates new content (text, images, music) rather than only predicting a label.',
          'Generative AI can only output numbers between 0 and 1.',
          'Traditional classifiers use prompts to draw pictures.',
        ],
        correctIndex: 0,
        explanation: 'Generative models such as Gemini and ChatGPT produce new sequences or media conditioned on prompts.',
      },
      {
        id: 'q3-2',
        question: 'How does an LLM primarily generate a paragraph response?',
        options: [
          'By copying and pasting exact sentences from a fixed FAQ table',
          'By predicting the next token step-by-step based on context',
          'By compiling JavaScript code on the fly',
        ],
        correctIndex: 1,
        explanation: 'LLMs predict probable next tokens conditioned on your prompt and prior conversation context.',
      },
    ],
  },
  {
    id: 4,
    day: 1,
    moduleIndex: 1,
    moduleName: 'Evolution of AI: AI to Agentic AI',
    topic: 'AI Agents and Agentic AI',
    subtopics: [
      'Chatbot vs assistant vs agent',
      'Tools, memory and planning',
      'Multi-agent systems',
      'Human in the loop',
      'Class AI timeline activity',
    ],
    learningOutcome: 'Contrast passive chatbots with tool-using, memory-enabled AI Agents that plan with human oversight.',
    labKind: 'ai-evolution',
    quiz: [
      {
        id: 'q4-1',
        question: 'Which three capabilities turn a standard LLM chatbot into an AI Agent?',
        options: [
          'Fonts, dark mode, and animations',
          'Tools, memory, and multi-step planning',
          'Static PDFs and manual spreadsheets',
        ],
        correctIndex: 1,
        explanation: 'Agents combine reasoning/planning with persistent memory and external tools (APIs, Sheets, Search).',
      },
      {
        id: 'q4-2',
        question: 'Why is "human in the loop" critical in agentic systems?',
        options: [
          'To approve high-stakes actions like sending emails or modifying external records',
          'Because AI agents cannot read text',
          'To slow down every keyboard click',
        ],
        correctIndex: 0,
        explanation: 'Human approval checkpoints prevent irreversible mistakes when agents act on real-world tools.',
      },
    ],
  },
  {
    id: 5,
    day: 1,
    moduleIndex: 2,
    moduleName: 'AI and Prompting',
    topic: 'Prompt Engineering',
    subtopics: [
      'Role, Task, Context, Format',
      'Rewriting weak prompts',
      'AI for notes, quizzes and tables',
    ],
    learningOutcome: 'Craft structured Role-Task-Context-Format prompts that produce reliable study notes, quizzes, and tables.',
    labKind: 'prompt-rtcf',
    quiz: [
      {
        id: 'q5-1',
        question: 'What do the four letters in the RTCF prompt framework stand for?',
        options: [
          'Runtime, Token, Cache, Function',
          'Role, Task, Context, Format',
          'Read, Test, Compile, Fix',
        ],
        correctIndex: 1,
        explanation: 'Specifying Role, Task, Context, and Output Format eliminates ambiguity and improves output accuracy.',
      },
      {
        id: 'q5-2',
        question: 'Which rewrite best fixes the weak prompt "Explain neural networks"?',
        options: [
          '"Explain neural networks quickly."',
          '"Act as an AI tutor (Role). Explain neural networks in 3 bullet points and a comparison table (Format) for high school students (Context) focusing on layers and weights (Task)."',
          '"Neural networks please!"',
        ],
        correctIndex: 1,
        explanation: 'A clear persona, target audience, focused objective, and explicit format give the model exact guardrails.',
      },
    ],
  },
  {
    id: 6,
    day: 1,
    moduleIndex: 2,
    moduleName: 'AI and Prompting',
    topic: 'Responsible AI',
    subtopics: [
      'Why AI makes mistakes',
      'Bias',
      'Privacy',
      'Plagiarism in studies',
    ],
    learningOutcome: 'Identify hallucinations, dataset bias, privacy risks, and academic integrity boundaries when using AI.',
    labKind: 'prompt-rtcf',
    quiz: [
      {
        id: 'q6-1',
        question: 'Why can an LLM confidently state an incorrect fact (hallucination)?',
        options: [
          'It predicts likely token patterns rather than verifying truth against a live database unless grounded.',
          'It intentionally tries to trick users for fun.',
          'Its screen brightness is too low.',
        ],
        correctIndex: 0,
        explanation: 'Without retrieval grounding or verification, probabilistic text generation can fabricate plausible-sounding details.',
      },
      {
        id: 'q6-2',
        question: 'Which practice protects privacy when prompting AI tools?',
        options: [
          'Pasting full student phone numbers and passwords into public prompts',
          'Removing personal identifiers, API keys, and private student records before prompting',
          'Sharing private spreadsheets in every chat session',
        ],
        correctIndex: 1,
        explanation: 'Never paste sensitive PII, credentials, or confidential data into unapproved prompt inputs.',
      },
    ],
  },
  {
    id: 7,
    day: 2,
    moduleIndex: 3,
    moduleName: 'Teachable Machine',
    topic: 'Machine Learning Basics',
    subtopics: [
      'Data, training and testing',
      'Classes',
      'Accuracy',
      'Overfitting',
    ],
    learningOutcome: 'Explain how training/testing splits, class balance, and overfitting govern model accuracy.',
    labKind: 'teachable-sim',
    quiz: [
      {
        id: 'q7-1',
        question: 'What happens when a model suffers from overfitting?',
        options: [
          'It scores near 100% on memorized training examples but fails on new, unseen test inputs.',
          'It refuses to load in a web browser.',
          'It automatically collects more webcam frames.',
        ],
        correctIndex: 0,
        explanation: 'Overfitting occurs when a model memorizes background noise or exact training samples instead of generalizing.',
      },
      {
        id: 'q7-2',
        question: 'Why must we test a trained model on unseen test samples instead of only training samples?',
        options: [
          'To measure real-world generalization accuracy honestly',
          'To delete the training dataset',
          'To reduce the number of classes to zero',
        ],
        correctIndex: 0,
        explanation: 'Testing on held-out examples reveals whether the model actually learned the concept.',
      },
    ],
  },
  {
    id: 8,
    day: 2,
    moduleIndex: 3,
    moduleName: 'Teachable Machine',
    topic: 'Image Classification',
    subtopics: [
      'Collecting webcam samples',
      'Training a 3-class model',
      'Testing and sharing',
    ],
    learningOutcome: 'Collect diverse webcam samples across 3 distinct classes, train a classifier, and test exported predictions.',
    labKind: 'teachable-sim',
    quiz: [
      {
        id: 'q8-1',
        question: 'When collecting webcam samples for a 3-class image classifier, what improves robustness?',
        options: [
          'Holding the object in one exact pixel spot without moving',
          'Varying angles, distances, and backgrounds while keeping sample counts balanced across all 3 classes',
          'Recording 500 samples for Class 1 and only 5 samples for Class 2',
        ],
        correctIndex: 1,
        explanation: 'Balanced, varied samples prevent the model from shortcutting on background position or dominant classes.',
      },
      {
        id: 'q8-2',
        question: 'What is a "Neutral / Background" class useful for in a 3-class webcam model?',
        options: [
          'Helping the model distinguish an empty scene from active target gestures or objects',
          'Turning off the webcam permanently',
          'Speeding up Wi-Fi downloads',
        ],
        correctIndex: 0,
        explanation: 'Including an explicit background class stops the model from forcing false guesses when nothing is held up.',
      },
    ],
  },
  {
    id: 9,
    day: 2,
    moduleIndex: 3,
    moduleName: 'Teachable Machine',
    topic: 'Sound, Pose and Model Failure',
    subtopics: [
      'Sound and pose models',
      'Testing with bad lighting and unbalanced data',
    ],
    learningOutcome: 'Diagnose model failures caused by poor lighting, background noise, and unbalanced class sample counts.',
    labKind: 'teachable-sim',
    quiz: [
      {
        id: 'q9-1',
        question: 'If Class A has 120 samples and Class B has 12 samples, what bias will the model likely show?',
        options: [
          'It will over-predict Class A even when shown Class B inputs.',
          'It will achieve perfect 100% recall on Class B.',
          'It will switch from image mode to audio mode.',
        ],
        correctIndex: 0,
        explanation: 'Unbalanced datasets skew class priors toward the over-represented class.',
      },
      {
        id: 'q9-2',
        question: 'Why does testing under dim or harsh backlighting often break a webcam pose model?',
        options: [
          'Training samples were captured only in bright lighting, creating a distribution shift.',
          'Lighting has zero effect on pixel values.',
          'Teachable Machine blocks dark rooms.',
        ],
        correctIndex: 0,
        explanation: 'Models fail when real-world test lighting differs sharply from the training distribution.',
      },
    ],
  },
  {
    id: 10,
    day: 2,
    moduleIndex: 4,
    moduleName: 'Automation with n8n',
    topic: 'Automation Basics',
    subtopics: [
      'Workflows, triggers and nodes',
      'Google Form answers saved to Sheets',
    ],
    learningOutcome: 'Connect event triggers and action nodes in n8n to log incoming Google Form submissions into Google Sheets.',
    labKind: 'n8n-workflow',
    quiz: [
      {
        id: 'q10-1',
        question: 'In n8n, what starts a workflow execution automatically?',
        options: [
          'A Trigger node (such as Form Trigger, Webhook, or Schedule)',
          'A CSS stylesheet',
          'A footer copyright tag',
        ],
        correctIndex: 0,
        explanation: 'Every automated n8n workflow begins with a Trigger node that emits event data downstream.',
      },
      {
        id: 'q10-2',
        question: 'What happens when you connect a Form Trigger node to a Google Sheets Append Row node?',
        options: [
          'Each new form submission is automatically appended as a structured row in Google Sheets.',
          'The Google Form is deleted.',
          'Only images are saved as PDFs.',
        ],
        correctIndex: 0,
        explanation: 'Mapping fields from the trigger JSON into the Google Sheets node automates record logging.',
      },
    ],
  },
  {
    id: 11,
    day: 2,
    moduleIndex: 4,
    moduleName: 'Automation with n8n',
    topic: 'AI in Workflows',
    subtopics: [
      'AI labels feedback as positive or negative',
      'Results saved to Sheets',
    ],
    learningOutcome: 'Insert an LLM classification node inside n8n to tag incoming feedback sentiment before writing to Sheets.',
    labKind: 'n8n-workflow',
    quiz: [
      {
        id: 'q11-1',
        question: 'Why should an AI classification node output a strict label like "Positive" or "Negative"?',
        options: [
          'So downstream filter nodes and Google Sheets columns remain clean and machine-readable.',
          'Because LLMs cannot write full sentences.',
          'To avoid saving any timestamp.',
        ],
        correctIndex: 0,
        explanation: 'Structured labels let IF/Switch nodes route workflows reliably without parsing messy prose.',
      },
      {
        id: 'q11-2',
        question: 'Where in the workflow should the AI Sentiment node sit?',
        options: [
          'Between the Form/Input Trigger and the Google Sheets Append Row node',
          'After the workflow has already ended',
          'Before the trigger receives any input',
        ],
        correctIndex: 0,
        explanation: 'Placing the AI node mid-pipeline enriches the payload with the sentiment label before saving.',
      },
    ],
  },
  {
    id: 12,
    day: 2,
    moduleIndex: 4,
    moduleName: 'Automation with n8n',
    topic: 'AI Summaries and Alerts',
    subtopics: [
      'AI summarizes new messages',
      'Alerts sent to Telegram or email',
    ],
    learningOutcome: 'Configure an AI summarization node that dispatches concise alerts to Telegram or email.',
    labKind: 'n8n-workflow',
    quiz: [
      {
        id: 'q12-1',
        question: 'What is the practical benefit of summarizing long messages before sending a Telegram or email alert?',
        options: [
          'Recipients immediately see key action items without reading walls of raw text.',
          'It increases email length by 10x.',
          'It disables notification delivery.',
        ],
        correctIndex: 0,
        explanation: 'Concise AI summaries turn noisy message streams into scannable, actionable alerts.',
      },
      {
        id: 'q12-2',
        question: 'How can you prevent spam alerts for low-priority messages?',
        options: [
          'Add an IF node after the AI classification step so only urgent or negative items trigger Telegram/email.',
          'Remove the trigger node completely.',
          'Send every message five times.',
        ],
        correctIndex: 0,
        explanation: 'Conditional routing ensures alerts fire only when criteria are met.',
      },
    ],
  },
  {
    id: 13,
    day: 3,
    moduleIndex: 5,
    moduleName: 'AI Agents with n8n',
    topic: 'Building a Chatbot',
    subtopics: [
      'Chat Trigger',
      'AI Agent node',
      'Memory',
      'Giving the bot a personality',
    ],
    learningOutcome: 'Wire a Chat Trigger, AI Agent node, conversation Memory, and system prompt persona in n8n.',
    labKind: 'agent-safety',
    quiz: [
      {
        id: 'q13-1',
        question: 'What role does the Memory sub-node play in an n8n AI Agent chatbot?',
        options: [
          'It retains previous turns in the conversation so follow-up questions make sense.',
          'It formats HTML tables.',
          'It resets the bot persona after every word.',
        ],
        correctIndex: 0,
        explanation: 'Window Buffer Memory passes recent conversation history into the AI Agent context.',
      },
      {
        id: 'q13-2',
        question: 'Where do you define a chatbot’s personality, tone, and boundaries?',
        options: [
          'In the AI Agent node’s System Message / System Prompt',
          'Inside the browser URL bar',
          'In the image alt attribute',
        ],
        correctIndex: 0,
        explanation: 'The System Message establishes consistent instructions, tone, and behavioral constraints.',
      },
    ],
  },
  {
    id: 14,
    day: 3,
    moduleIndex: 5,
    moduleName: 'AI Agents with n8n',
    topic: 'FAQ Chatbot and Safety',
    subtopics: [
      'Answering from an FAQ in Google Sheets',
      '"I don\'t know" rule',
      'Testing tricky questions',
    ],
    learningOutcome: 'Ground chatbot responses in a Google Sheets FAQ tool and enforce a strict "I don\'t know" fallback rule.',
    labKind: 'agent-safety',
    quiz: [
      {
        id: 'q14-1',
        question: 'Why do we add an explicit "I don\'t know" rule to an FAQ chatbot?',
        options: [
          'To stop the bot from inventing policies or guessing answers not present in the Google Sheets FAQ',
          'To make the bot reply slower',
          'To erase rows from Google Sheets',
        ],
        correctIndex: 0,
        explanation: 'Enforcing grounded fallback prevents confident hallucinations on out-of-scope questions.',
      },
      {
        id: 'q14-2',
        question: 'What makes a good "tricky question" when testing your FAQ bot?',
        options: [
          'Asking about a topic missing from the sheet, or prompting the bot to ignore its instructions',
          'Asking only the exact first question verbatim',
          'Leaving the chat box blank',
        ],
        correctIndex: 0,
        explanation: 'Adversarial and out-of-scope tests verify that safety guardrails hold under pressure.',
      },
    ],
  },
  {
    id: 15,
    day: 3,
    moduleIndex: 5,
    moduleName: 'AI Agents with n8n',
    topic: 'Agentic Workflow',
    subtopics: [
      'Agent that plans a multi-step task using tools (web search, Sheets, email)',
      'Human approval step',
    ],
    learningOutcome: 'Orchestrate a multi-tool n8n Agent (Web Search, Sheets, Email) gated by a human approval checkpoint.',
    labKind: 'agent-safety',
    quiz: [
      {
        id: 'q15-1',
        question: 'In a multi-step agentic workflow, how does the agent decide which tool to call first?',
        options: [
          'It reasons over the user goal and tool descriptions, planning tool calls step-by-step.',
          'It calls every tool alphabetically regardless of the task.',
          'It asks the CSS file.',
        ],
        correctIndex: 0,
        explanation: 'Tool descriptions guide the agent’s planner when chaining search, Sheets lookup, and email drafts.',
      },
      {
        id: 'q15-2',
        question: 'Where should the human approval step be placed in an agent that searches the web, logs to Sheets, and sends an email?',
        options: [
          'Right before sending the external email so a person verifies the drafted content',
          'After the email has already been delivered to 100 people',
          'Human approval is never needed',
        ],
        correctIndex: 0,
        explanation: 'Gating external communications behind human approval prevents embarrassing or erroneous sends.',
      },
    ],
  },
  {
    id: 16,
    day: 4,
    moduleIndex: 6,
    moduleName: 'Capstone Project',
    topic: 'Plan and Build',
    subtopics: [
      'Choosing a topic',
      'Writing 15 FAQs',
      'Building the chatbot and logging workflow',
    ],
    learningOutcome: 'Design your domain topic, author 15 curated FAQ entries, and build the chatbot plus Sheets logging workflow.',
    labKind: 'capstone-prep',
    quiz: [
      {
        id: 'q16-1',
        question: 'What are the core deliverables during the Plan and Build phase of the Capstone?',
        options: [
          'A clear domain topic, 15 well-structured FAQs in Sheets, and a working chatbot + logging workflow',
          'Only a blank slide deck',
          'A single 1-word prompt',
        ],
        correctIndex: 0,
        explanation: 'Grounding the bot with 15 clean FAQs and logging conversations creates a complete end-to-end project.',
      },
      {
        id: 'q16-2',
        question: 'Why include a logging workflow alongside your Capstone chatbot?',
        options: [
          'To record user questions and bot answers in Sheets for auditing and fixing wrong answers',
          'To hide errors from instructors',
          'To replace the Chat Trigger',
        ],
        correctIndex: 0,
        explanation: 'Conversation logs reveal real failure cases you can patch during the Test phase.',
      },
    ],
  },
  {
    id: 17,
    day: 4,
    moduleIndex: 6,
    moduleName: 'Capstone Project',
    topic: 'Test and Present',
    subtopics: [
      '10 test questions',
      'Fixing wrong answers',
      '5-minute demo and peer feedback',
    ],
    learningOutcome: 'Evaluate your Capstone bot with 10 structured test questions, resolve errors, and present a 5-minute demo.',
    labKind: 'capstone-prep',
    quiz: [
      {
        id: 'q17-1',
        question: 'What should your 10 test questions include before the 5-minute Capstone demo?',
        options: [
          'Both in-scope FAQ queries and tricky out-of-scope edge cases to verify the "I don\'t know" guardrail',
          'Only 10 copies of "Hello"',
          'Questions written after the demo finishes',
        ],
        correctIndex: 0,
        explanation: 'Testing both expected queries and edge cases proves accuracy and safety prior to demoing.',
      },
      {
        id: 'q17-2',
        question: 'What makes peer feedback valuable during the 5-minute demos?',
        options: [
          'Identifying blind spots, unclear bot replies, and practical improvements from fresh user eyes',
          'Only clicking "5 stars" without reading',
          'Skipping the test suite',
        ],
        correctIndex: 0,
        explanation: 'Constructive strengths and suggestions help peers sharpen real-world reliability.',
      },
    ],
  },
];

export const SEED_USERS: UserProfile[] = [
  {
    uid: 'demo-student',
    email: 'student@neuralbro.com',
    displayName: 'Alex Student',
    role: 'student',
    isDemo: true,
  },
  {
    uid: 'demo-trainer',
    email: 'trainer@neuralbro.com',
    displayName: 'Maya Trainer',
    role: 'trainer',
    isDemo: true,
  },
  {
    uid: 'demo-writer',
    email: 'writer@neuralbro.com',
    displayName: 'Arjun Writer',
    role: 'writer',
    isDemo: true,
  },
  {
    uid: 'demo-admin',
    email: 'admin@neuralbro.com',
    displayName: 'Karunakar Admin',
    role: 'admin',
    isDemo: true,
  },
];

export const SEED_COHORT_PROGRESS: LearnerProgressRecord[] = [
  {
    uid: 'demo-student',
    displayName: 'Alex Student',
    role: 'student',
    completedTopicIds: [1, 2, 3, 4],
    activeDay: 1,
    updatedAt: '2026-12-12T10:15:00Z',
  },
  {
    uid: 'cohort-rohan',
    displayName: 'Rohan Verma',
    role: 'student',
    completedTopicIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    activeDay: 4,
    updatedAt: '2026-12-12T11:30:00Z',
  },
  {
    uid: 'cohort-meera',
    displayName: 'Meera Nair',
    role: 'student',
    completedTopicIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    activeDay: 3,
    updatedAt: '2026-12-12T09:45:00Z',
  },
  {
    uid: 'cohort-dev',
    displayName: 'Dev Patel',
    role: 'student',
    completedTopicIds: [1, 2, 3, 4, 5, 6],
    activeDay: 2,
    updatedAt: '2026-12-12T08:20:00Z',
  },
];

export const SEED_CAPSTONES: CapstoneSubmission[] = [
  {
    id: 'cap-rohan-campus',
    uid: 'cohort-rohan',
    authorName: 'Rohan Verma',
    projectTitle: 'Campus Admissions & Hostel FAQ Agent',
    domainTopic: 'University Admissions & Hostel Support',
    faqCount: 15,
    faqSummary:
      '15 verified Q&A rows in Google Sheets covering application deadlines, merit scholarship tiers, hostel check-in dates, fee refund rules, and transport shuttles.',
    workflowNotes:
      'Chat Trigger -> AI Agent (Gemini) + Window Buffer Memory -> Google Sheets FAQ Lookup -> Strict "I don\'t know" system prompt -> Sheets conversation logger.',
    testQuestionsPassed: 10,
    status: 'reviewed',
    instructorFeedback:
      'Strong guardrail discipline on tuition waiver edge cases. Clean Google Sheets logging structure and crisp 5-minute demo.',
    rubricScore: 94,
    reviewedBy: 'Dr. Maya Lin',
    createdAt: '2026-12-11T14:00:00Z',
    updatedAt: '2026-12-12T09:00:00Z',
  },
  {
    id: 'cap-meera-clinic',
    uid: 'cohort-meera',
    authorName: 'Meera Nair',
    projectTitle: 'Neighborhood Clinic Appointment Assistant',
    domainTopic: 'Healthcare Clinic Scheduling & Prep FAQs',
    faqCount: 15,
    faqSummary:
      '15 FAQs covering clinic hours, fasting rules before blood tests, insurance cards accepted, tele-consult booking, and emergency escalation disclaimer.',
    workflowNotes:
      'Chat Trigger -> AI Agent -> Sheets FAQ tool -> Human approval step before sending confirmation summary email.',
    testQuestionsPassed: 9,
    status: 'submitted',
    createdAt: '2026-12-12T10:00:00Z',
    updatedAt: '2026-12-12T10:30:00Z',
  },
];

export const SEED_PEER_FEEDBACK: PeerFeedbackItem[] = [
  {
    id: 'fb-1',
    capstoneId: 'cap-rohan-campus',
    capstoneOwnerUid: 'cohort-rohan',
    reviewerUid: 'cohort-meera',
    reviewerName: 'Meera Nair',
    strengths: 'Loved how the bot refused to guess hostel room pricing when asked about an unlisted dorm block.',
    suggestion: 'Add one FAQ row for late-night library hours during exam week.',
    rating: 5,
    createdAt: '2026-12-12T10:15:00Z',
  },
];

export const SEED_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-day1',
    authorUid: 'demo-instructor',
    authorName: 'Dr. Maya Lin',
    dayNumber: 1,
    title: 'Welcome to Agentverse 4-Day AI Workshop',
    body: 'Today we cover AI evolution from expert systems to agentic workflows, followed by hands-on RTCF Prompt Engineering and Responsible AI checks.',
    published: true,
    createdAt: '2026-12-12T08:00:00Z',
  },
  {
    id: 'ann-day2',
    authorUid: 'demo-instructor',
    authorName: 'Dr. Maya Lin',
    dayNumber: 2,
    title: 'Teachable Machine & n8n Starter Checklist',
    body: 'Collect at least 30 balanced samples per class before exporting your model, and prepare a blank Google Sheet for n8n form & sentiment logging.',
    resourceUrl: 'https://teachablemachine.withgoogle.com/',
    published: true,
    createdAt: '2026-12-12T08:30:00Z',
  },
  {
    id: 'ann-day3',
    authorUid: 'demo-instructor',
    authorName: 'Dr. Maya Lin',
    dayNumber: 3,
    title: 'FAQ Chatbot Guardrails & Human-in-the-Loop Lab',
    body: 'Remember to include an explicit "I don\'t know" fallback in your AI Agent system message and gate outbound email tools behind human approval.',
    resourceUrl: 'https://docs.n8n.io/',
    published: true,
    createdAt: '2026-12-12T09:00:00Z',
  },
];

export const SEED_COHORT_SETTINGS: CohortSettings = {
  name: 'Agentverse (16-12-2026 to 19-12-2026)',
  currentDay: 2,
  updatedBy: 'demo-admin',
  updatedAt: '2026-12-12T08:00:00Z',
};
