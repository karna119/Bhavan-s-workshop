import type { CapstoneSubmission } from '../types/lms';
import type { ProgressStats } from './lmsLogic';

export type CertificateTier = 'Participation' | 'Completion' | 'Distinction';
export type CertificateTheme = 'white';

export interface CertificateStatus {
  tier: CertificateTier;
  titleText: string;
  subtitleText: string;
  topicsCompleted: number;
  totalTopics: number;
  modulesMastered: number;
  totalModules: number;
  capstoneApproved: boolean;
  completionRatio: number;
  isOfficialComplete: boolean;
}

export interface CertificatePayload {
  recipientName: string;
  credentialId: string;
  tier: CertificateTier;
  titleText: string;
  programName: string;
  programDates: string;
  issuedDate: string;
  cohortName: string;
  capstoneTitle?: string;
  rubricScore?: number;
  modulesMastered: number;
  topicsCompleted: number;
  totalTopics: number;
  theme: CertificateTheme;
  hostLogoHref?: string;
}

export function generateCredentialId(uid: string): string {
  const clean = uid.trim() || 'agentverse-learner';
  let hash = 2166136261;
  for (let i = 0; i < clean.length; i += 1) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `AV-2026-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export function evaluateCertificateStatus(
  progressStats: ProgressStats,
  capstone?: CapstoneSubmission,
): CertificateStatus {
  const topicsCompleted = progressStats.completedCount;
  const totalTopics = progressStats.totalTopics;
  const modulesMastered = progressStats.byModule.filter(
    (m) => m.total > 0 && m.completed === m.total,
  ).length;
  const totalModules = progressStats.byModule.length;
  const allTopicsDone = totalTopics > 0 && topicsCompleted >= totalTopics;
  const capstoneApproved =
    capstone?.status === 'reviewed' && (capstone.rubricScore ?? 0) >= 80;
  const capstoneSubmitted =
    capstone?.status === 'submitted' || capstone?.status === 'reviewed';

  let tier: CertificateTier = 'Participation';
  let titleText = 'Certificate of Participation';
  let subtitleText =
    'For active participation and hands-on AI agent engineering during the 4-day workshop';

  if (allTopicsDone && capstoneApproved) {
    tier = 'Distinction';
    titleText = 'Certificate of Excellence';
    subtitleText =
      'Awarded with Distinction for 100% curriculum mastery and an approved Day 4 Capstone Agent';
  } else if (allTopicsDone || capstoneSubmitted) {
    tier = 'Completion';
    titleText = 'Certificate of Completion';
    subtitleText =
      'For successfully completing the 4-day Agentverse AI & Agentic Workflows curriculum';
  }

  return {
    tier,
    titleText,
    subtitleText,
    topicsCompleted,
    totalTopics,
    modulesMastered,
    totalModules,
    capstoneApproved,
    completionRatio: progressStats.percentage,
    isOfficialComplete: allTopicsDone || capstoneSubmitted,
  };
}

export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function sanitizeFilename(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'agentverse-learner';
}

export function buildCertificateSvg(payload: CertificatePayload): string {
  const bg = '#FFFFFF';
  const surface = '#FFFFFF';
  const borderGold = '#B45309';
  const borderGoldLight = '#D97706';
  const navy = '#1B1464';
  const borderInner = '#CBD5E1';
  const textPrimary = '#0F172A';
  const textMuted = '#475569';
  const accent = '#C2410C';

  const safeName = escapeXml(payload.recipientName.trim() || 'Workshop Participant');
  const safeTitle = escapeXml(payload.titleText);
  const safeProgram = escapeXml(payload.programName);
  const safeDates = escapeXml(payload.programDates);
  const safeCredential = escapeXml(payload.credentialId);
  const safeIssued = escapeXml(payload.issuedDate);
  const safeTier = escapeXml(payload.tier.toUpperCase());
  const safeCapstone = payload.capstoneTitle
    ? escapeXml(`Capstone Project: ${payload.capstoneTitle}`)
    : escapeXml(
        `Completed ${payload.topicsCompleted}/${payload.totalTopics} Topics · ${payload.modulesMastered}/6 Modules`,
      );

  const logoMarkup = payload.hostLogoHref
    ? `<rect x="440" y="72" width="320" height="72" rx="10" fill="#FFFFFF" stroke="${borderInner}" stroke-width="1"/>
       <image href="${escapeXml(payload.hostLogoHref)}" x="456" y="80" width="288" height="56" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="600" y="114" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${navy}">Bharatiya Vidya Bhavan</text>`;

  // 20-point scalloped seal path centered at (600, 706)
  const sealPoints: string[] = [];
  for (let i = 0; i < 40; i += 1) {
    const angle = (i * Math.PI) / 20;
    const radius = i % 2 === 0 ? 58 : 50;
    const px = (600 + Math.cos(angle) * radius).toFixed(1);
    const py = (706 + Math.sin(angle) * radius).toFixed(1);
    sealPoints.push(`${i === 0 ? 'M' : 'L'} ${px} ${py}`);
  }
  const sealPath = `${sealPoints.join(' ')} Z`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">
  <defs>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#1B1464"/>
      <stop offset="35%" stop-color="#D97706"/>
      <stop offset="65%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#C2410C"/>
    </linearGradient>
    <radialGradient id="sealGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FEF3C7"/>
      <stop offset="60%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#B45309"/>
    </radialGradient>
    <pattern id="borderLattice" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 12 2 L 22 12 L 12 22 L 2 12 Z" fill="none" stroke="#D97706" stroke-opacity="0.28" stroke-width="1"/>
      <circle cx="12" cy="12" r="1.5" fill="#1B1464" fill-opacity="0.28"/>
    </pattern>
  </defs>

  <!-- Pure White Diploma Canvas -->
  <rect width="1200" height="850" fill="${bg}"/>

  <!-- Patterned Outer Perimeter Channel -->
  <rect x="24" y="24" width="1152" height="802" rx="14" fill="url(#borderLattice)" stroke="${navy}" stroke-width="4"/>
  <rect x="33" y="33" width="1134" height="784" rx="10" fill="none" stroke="${borderGold}" stroke-width="2"/>

  <!-- Inner White Certificate Stage -->
  <rect x="48" y="48" width="1104" height="754" rx="8" fill="${surface}" stroke="${borderGoldLight}" stroke-width="1.8"/>
  <rect x="58" y="58" width="1084" height="734" rx="5" fill="none" stroke="${navy}" stroke-opacity="0.35" stroke-width="1"/>

  <!-- Subtle Geometric Guilloche Center Medallion Backdrop -->
  <g opacity="0.06" stroke="${navy}" fill="none">
    <circle cx="600" cy="425" r="245" stroke-width="1.2"/>
    <circle cx="600" cy="425" r="220" stroke-width="1" stroke-dasharray="6 6"/>
    <circle cx="600" cy="425" r="180" stroke-width="1"/>
    <polygon points="600,175 816,300 816,550 600,675 384,550 384,300" stroke-width="1"/>
    <polygon points="600,675 384,550 384,300 600,175 816,300 816,550" transform="rotate(30 600 425)" stroke-width="0.9"/>
  </g>

  <!-- Ornate Corner Flourishes & Diamond Medallions -->
  <g stroke="${borderGold}" fill="none" stroke-width="2.2">
    <!-- Top-Left -->
    <path d="M 58 122 L 58 58 L 122 58"/>
    <path d="M 68 106 L 68 68 L 106 68" stroke="${navy}" stroke-width="1.5"/>
    <polygon points="74,64 84,74 74,84 64,74" fill="${borderGoldLight}" stroke="${navy}" stroke-width="1"/>
    <!-- Top-Right -->
    <path d="M 1078 58 L 1142 58 L 1142 122"/>
    <path d="M 1094 68 L 1132 68 L 1132 106" stroke="${navy}" stroke-width="1.5"/>
    <polygon points="1126,64 1136,74 1126,84 1116,74" fill="${borderGoldLight}" stroke="${navy}" stroke-width="1"/>
    <!-- Bottom-Left -->
    <path d="M 58 728 L 58 792 L 122 792"/>
    <path d="M 68 744 L 68 782 L 106 782" stroke="${navy}" stroke-width="1.5"/>
    <polygon points="74,766 84,776 74,786 64,776" fill="${borderGoldLight}" stroke="${navy}" stroke-width="1"/>
    <!-- Bottom-Right -->
    <path d="M 1078 792 L 1142 792 L 1142 728"/>
    <path d="M 1094 782 L 1132 782 L 1132 744" stroke="${navy}" stroke-width="1.5"/>
    <polygon points="1126,766 1136,776 1126,786 1116,776" fill="${borderGoldLight}" stroke="${navy}" stroke-width="1"/>
  </g>

  <!-- Decorative Crest Wings & Host Logo -->
  <line x1="150" y1="108" x2="420" y2="108" stroke="${borderGoldLight}" stroke-width="1.2"/>
  <circle cx="420" cy="108" r="3" fill="${navy}"/>
  <line x1="780" y1="108" x2="1050" y2="108" stroke="${borderGoldLight}" stroke-width="1.2"/>
  <circle cx="780" cy="108" r="3" fill="${navy}"/>
  ${logoMarkup}

  <!-- Kicker & Main Title -->
  <text x="600" y="186" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="4" fill="${accent}">
    ${safeProgram.toUpperCase()} · ${safeTier}
  </text>
  <text x="600" y="244" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-size="46" font-weight="700" fill="${navy}">
    ${safeTitle}
  </text>
  <rect x="440" y="264" width="320" height="3.5" rx="1.75" fill="url(#accentGrad)"/>

  <text x="600" y="314" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="${textMuted}">
    This credential is proudly presented to
  </text>

  <!-- Recipient Name -->
  <text x="600" y="384" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-style="italic" font-size="52" font-weight="700" fill="${textPrimary}">
    ${safeName}
  </text>
  <line x1="250" y1="408" x2="950" y2="408" stroke="${borderGoldLight}" stroke-width="1.4"/>
  <polygon points="600,402 607,408 600,414 593,408" fill="${borderGold}"/>

  <!-- Program Citation -->
  <text x="600" y="454" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" fill="${textPrimary}">
    for completing the intensive 4-Day Hands-On Workshop in
  </text>
  <text x="600" y="488" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="${accent}">
    AI Engineering, Prompting, Teachable Machine &amp; Agentic Workflows with n8n
  </text>
  <text x="600" y="528" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" fill="${textMuted}">
    ${safeCapstone}
  </text>
  <text x="600" y="560" text-anchor="middle" font-family="ui-monospace, monospace" font-size="15" font-weight="600" fill="${navy}">
    Workshop Schedule: ${safeDates}
  </text>

  <!-- Ornamental Divider Row -->
  <line x1="106" y1="616" x2="574" y2="616" stroke="${borderInner}" stroke-width="1.2"/>
  <polygon points="600,609 608,616 600,623 592,616" fill="none" stroke="${borderGold}" stroke-width="1.5"/>
  <line x1="626" y1="616" x2="1094" y2="616" stroke="${borderInner}" stroke-width="1.2"/>

  <!-- Left Signatory -->
  <line x1="94" y1="712" x2="384" y2="712" stroke="${navy}" stroke-opacity="0.55" stroke-width="1.2"/>
  <text x="239" y="696" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="21" fill="${textPrimary}">
    Dr.Karunakar Pothuganti
  </text>
  <text x="239" y="736" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="${navy}">
    Program Director
  </text>
  <text x="239" y="756" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="${textMuted}">
    Agentverse
  </text>

  <!-- Center Scalloped Gold & Navy Seal with Ribbon Tails -->
  <polygon points="574,748 564,794 584,782 596,796 594,750" fill="${navy}" opacity="0.88"/>
  <polygon points="626,748 636,794 616,782 604,796 606,750" fill="${borderGold}" opacity="0.92"/>
  <path d="${sealPath}" fill="url(#sealGrad)" stroke="${navy}" stroke-width="1.8"/>
  <circle cx="600" cy="706" r="42" fill="#FFFFFF" fill-opacity="0.92" stroke="${borderGold}" stroke-width="1.6"/>
  <text x="600" y="694" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.5" fill="${borderGold}">
    VERIFIED
  </text>
  <text x="600" y="713" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="700" fill="${navy}">
    2026
  </text>
  <text x="600" y="729" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="700" letter-spacing="1" fill="${accent}">
    AGENTVERSE
  </text>

  <!-- Right Credential Metadata -->
  <line x1="816" y1="712" x2="1106" y2="712" stroke="${navy}" stroke-opacity="0.55" stroke-width="1.2"/>
  <text x="961" y="696" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" font-weight="700" fill="${navy}">
    ${safeCredential}
  </text>
  <text x="961" y="736" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="${navy}">
    Issued ${safeIssued}
  </text>
  <text x="961" y="756" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="${textMuted}">
    Bharatiya Vidya Bhavan · Host
  </text>
</svg>`;
}
