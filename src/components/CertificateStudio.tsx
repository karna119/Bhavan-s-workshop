import {
  Award,
  CheckCircle2,
  Download,
  FileCode2,
  Printer,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { WORKSHOP_MODULES } from '../data/curriculum';
import { readCertificateNamePref, writeCertificateNamePref } from '../services/offlineDb';
import type { CapstoneSubmission, UserProfile } from '../types/lms';
import {
  type CertificatePayload,
  buildCertificateSvg,
  evaluateCertificateStatus,
  generateCredentialId,
  sanitizeFilename,
} from '../utils/certificateLogic';
import type { ProgressStats } from '../utils/lmsLogic';

interface CertificateStudioProps {
  user: UserProfile;
  cohortName: string;
  progressStats: ProgressStats;
  userCapstone: CapstoneSubmission | undefined;
  onOpenDashboard: () => void;
  onOpenCapstone: () => void;
}

const HOST_LOGO_PATH = '/assets/aistudio/BVB-Logo-1-scaled_2a638f9c.jpg';
const PROGRAM_DATES = '16-12-2026 to 19-12-2026';
const ISSUED_DATE = '19-12-2026';

async function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function imageToDataUrl(src: string): Promise<string | undefined> {
  try {
    const img = await loadImageElement(src);
    if (!img) return undefined;
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || 738;
    c.height = img.naturalHeight || 210;
    const ctx = c.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(img, 0, 0);
    return c.toDataURL('image/jpeg', 0.92);
  } catch {
    return undefined;
  }
}

async function renderCertificatePngBlob(payload: CertificatePayload): Promise<Blob | null> {
  const W = 2400;
  const H = 1700;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bg = '#FFFFFF';
  const surface = '#FFFFFF';
  const borderGold = '#B45309';
  const borderGoldLight = '#D97706';
  const navy = '#1B1464';
  const borderInner = '#CBD5E1';
  const textPrimary = '#0F172A';
  const textMuted = '#475569';
  const accent = '#C2410C';

  // Pure White Canvas Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const drawRoundedRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Patterned Outer Perimeter Channel
  const patCanvas = document.createElement('canvas');
  patCanvas.width = 48;
  patCanvas.height = 48;
  const pCtx = patCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = '#FFFFFF';
    pCtx.fillRect(0, 0, 48, 48);
    pCtx.strokeStyle = 'rgba(217, 119, 6, 0.28)';
    pCtx.lineWidth = 2;
    pCtx.beginPath();
    pCtx.moveTo(24, 4);
    pCtx.lineTo(44, 24);
    pCtx.lineTo(24, 44);
    pCtx.lineTo(4, 24);
    pCtx.closePath();
    pCtx.stroke();
    pCtx.fillStyle = 'rgba(27, 20, 100, 0.28)';
    pCtx.beginPath();
    pCtx.arc(24, 24, 3, 0, Math.PI * 2);
    pCtx.fill();
  }

  drawRoundedRect(48, 48, W - 96, H - 96, 28);
  const latticePat = ctx.createPattern(patCanvas, 'repeat');
  ctx.fillStyle = latticePat ?? '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = navy;
  ctx.stroke();

  drawRoundedRect(66, 66, W - 132, H - 132, 20);
  ctx.lineWidth = 4;
  ctx.strokeStyle = borderGold;
  ctx.stroke();

  // Inner White Certificate Stage
  drawRoundedRect(96, 96, W - 192, H - 192, 16);
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = borderGoldLight;
  ctx.stroke();

  drawRoundedRect(116, 116, W - 232, H - 232, 10);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(27, 20, 100, 0.35)';
  ctx.stroke();

  // Subtle Geometric Guilloche Center Medallion Backdrop
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.strokeStyle = 'rgba(27, 20, 100, 0.06)';
  ctx.lineWidth = 2.4;
  for (const r of [490, 440, 360]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const rot of [0, Math.PI / 6]) {
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      const px = Math.cos(a) * 500;
      const py = Math.sin(a) * 500;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Ornate Corner Flourishes & Diamond Medallions
  const cornerLen = 128;
  const innerCornerLen = 76;
  const corners: Array<[number, number, number, number]> = [
    [116, 116, 1, 1],
    [W - 116, 116, -1, 1],
    [116, H - 116, 1, -1],
    [W - 116, H - 116, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.strokeStyle = borderGold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();

    ctx.strokeStyle = navy;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + dx * 20, cy + dy * (20 + innerCornerLen));
    ctx.lineTo(cx + dx * 20, cy + dy * 20);
    ctx.lineTo(cx + dx * (20 + innerCornerLen), cy + dy * 20);
    ctx.stroke();

    const mx = cx + dx * 32;
    const my = cy + dy * 32;
    ctx.beginPath();
    ctx.moveTo(mx, my - 18);
    ctx.lineTo(mx + 18, my);
    ctx.lineTo(mx, my + 18);
    ctx.lineTo(mx - 18, my);
    ctx.closePath();
    ctx.fillStyle = borderGoldLight;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = navy;
    ctx.stroke();
  }

  // Symmetrical Crest Wings & Host Logo
  ctx.strokeStyle = borderGoldLight;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(300, 214);
  ctx.lineTo(840, 214);
  ctx.moveTo(W - 840, 214);
  ctx.lineTo(W - 300, 214);
  ctx.stroke();
  ctx.fillStyle = navy;
  for (const dotX of [840, W - 840]) {
    ctx.beginPath();
    ctx.arc(dotX, 214, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const logoImg = await loadImageElement(HOST_LOGO_PATH);
  drawRoundedRect(W / 2 - 310, 144, 620, 140, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderInner;
  ctx.stroke();

  if (logoImg) {
    const maxW = 540;
    const maxH = 104;
    const ratio = Math.min(maxW / logoImg.naturalWidth, maxH / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * ratio;
    const dh = logoImg.naturalHeight * ratio;
    ctx.drawImage(logoImg, W / 2 - dw / 2, 144 + (140 - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = navy;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bharatiya Vidya Bhavan', W / 2, 228);
  }

  // Program Kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${payload.programName.toUpperCase()}  ·  ${payload.tier.toUpperCase()}`,
    W / 2,
    364,
  );

  // Main Certificate Heading
  ctx.fillStyle = navy;
  ctx.font = 'bold 92px Georgia, "Times New Roman", serif';
  ctx.fillText(payload.titleText, W / 2, 480);

  // Accent Gradient Underline
  const lineGrad = ctx.createLinearGradient(W / 2 - 310, 0, W / 2 + 310, 0);
  lineGrad.addColorStop(0, '#1B1464');
  lineGrad.addColorStop(0.35, '#D97706');
  lineGrad.addColorStop(0.65, '#F59E0B');
  lineGrad.addColorStop(1, '#C2410C');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(W / 2 - 310, 514, 620, 7);

  // Presentation Line
  ctx.fillStyle = textMuted;
  ctx.font = '32px "DM Sans", system-ui, sans-serif';
  ctx.fillText('This credential is proudly presented to', W / 2, 614);

  // Recipient Name
  ctx.fillStyle = textPrimary;
  ctx.font = 'italic bold 106px Georgia, "Times New Roman", serif';
  ctx.fillText(payload.recipientName.trim() || 'Workshop Participant', W / 2, 750);

  ctx.strokeStyle = borderGoldLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(460, 796);
  ctx.lineTo(W - 460, 796);
  ctx.stroke();

  // Center diamond flourish on recipient rule
  ctx.beginPath();
  ctx.moveTo(W / 2, 784);
  ctx.lineTo(W / 2 + 14, 796);
  ctx.lineTo(W / 2, 808);
  ctx.lineTo(W / 2 - 14, 796);
  ctx.closePath();
  ctx.fillStyle = borderGold;
  ctx.fill();

  // Citation Text
  ctx.fillStyle = textPrimary;
  ctx.font = '36px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    'for successfully participating in the intensive 4-Day Hands-On Workshop in',
    W / 2,
    892,
  );

  ctx.fillStyle = accent;
  ctx.font = 'bold 42px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'AI Engineering, Prompting, Teachable Machine & Agentic Workflows with n8n',
    W / 2,
    962,
  );

  // Capstone / Mastery line
  ctx.fillStyle = textMuted;
  ctx.font = '30px "DM Sans", system-ui, sans-serif';
  const summaryLine = payload.capstoneTitle
    ? `Capstone Project: ${payload.capstoneTitle}  ·  ${payload.topicsCompleted}/${payload.totalTopics} Topics Completed`
    : `${payload.topicsCompleted}/${payload.totalTopics} Topics Completed  ·  ${payload.modulesMastered}/6 Modules Mastered`;
  ctx.fillText(summaryLine, W / 2, 1044);

  // Schedule Line
  ctx.fillStyle = navy;
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText(`Workshop Schedule: ${payload.programDates}`, W / 2, 1110);

  // Ornamental Footer Hairline
  ctx.strokeStyle = borderInner;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(210, 1216);
  ctx.lineTo(W / 2 - 44, 1216);
  ctx.moveTo(W / 2 + 44, 1216);
  ctx.lineTo(W - 210, 1216);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2, 1202);
  ctx.lineTo(W / 2 + 16, 1216);
  ctx.lineTo(W / 2, 1230);
  ctx.lineTo(W / 2 - 16, 1216);
  ctx.closePath();
  ctx.strokeStyle = borderGold;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Left Signatory
  ctx.fillStyle = textPrimary;
  ctx.font = 'italic 40px Georgia, serif';
  ctx.fillText('Dr.Karunakar Pothuganti', 478, 1364);
  ctx.strokeStyle = 'rgba(27, 20, 100, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(218, 1396);
  ctx.lineTo(738, 1396);
  ctx.stroke();
  ctx.fillStyle = navy;
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Program Director', 478, 1444);
  ctx.fillStyle = textMuted;
  ctx.font = '24px "DM Sans", sans-serif';
  ctx.fillText('Agentverse', 478, 1484);

  // Center Scalloped Gold & Navy Seal with Twin Ribbon Tails
  ctx.save();
  ctx.translate(W / 2, 1384);
  // Ribbon tails
  ctx.fillStyle = 'rgba(27, 20, 100, 0.88)';
  ctx.beginPath();
  ctx.moveTo(-52, 84);
  ctx.lineTo(-72, 176);
  ctx.lineTo(-32, 152);
  ctx.lineTo(-8, 180);
  ctx.lineTo(-12, 88);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(180, 83, 9, 0.92)';
  ctx.beginPath();
  ctx.moveTo(52, 84);
  ctx.lineTo(72, 176);
  ctx.lineTo(32, 152);
  ctx.lineTo(8, 180);
  ctx.lineTo(12, 88);
  ctx.closePath();
  ctx.fill();

  // 20-point scalloped seal body
  ctx.beginPath();
  for (let i = 0; i < 40; i += 1) {
    const angle = (i * Math.PI) / 20;
    const rad = i % 2 === 0 ? 116 : 100;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const sealGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 116);
  sealGrad.addColorStop(0, '#FEF3C7');
  sealGrad.addColorStop(0.6, '#F59E0B');
  sealGrad.addColorStop(1, '#B45309');
  ctx.fillStyle = sealGrad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = navy;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 84, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderGold;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = borderGold;
  ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VERIFIED', 0, -24);
  ctx.fillStyle = navy;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('2026', 0, 14);
  ctx.fillStyle = accent;
  ctx.font = 'bold 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AGENTVERSE', 0, 46);
  ctx.restore();

  // Right Credential ID & Issued Date
  ctx.textAlign = 'center';
  ctx.fillStyle = navy;
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.fillText(payload.credentialId, W - 478, 1364);
  ctx.strokeStyle = 'rgba(27, 20, 100, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W - 738, 1396);
  ctx.lineTo(W - 218, 1396);
  ctx.stroke();
  ctx.fillStyle = navy;
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Issued ${payload.issuedDate}`, W - 478, 1444);
  ctx.fillStyle = textMuted;
  ctx.font = '24px "DM Sans", sans-serif';
  ctx.fillText('Bharatiya Vidya Bhavan · Host', W - 478, 1484);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CertificateStudio({
  user,
  cohortName,
  progressStats,
  userCapstone,
  onOpenDashboard,
  onOpenCapstone,
}: CertificateStudioProps) {
  const [recipientName, setRecipientName] = useState(user.displayName);
  const [includeCapstone, setIncludeCapstone] = useState(Boolean(userCapstone));
  const [downloadNotice, setDownloadNotice] = useState('');
  const [downloadingFormat, setDownloadingFormat] = useState<'png' | 'svg' | null>(null);

  useEffect(() => {
    let active = true;
    setRecipientName(user.displayName);
    void readCertificateNamePref(user.uid).then((saved) => {
      if (active && saved && saved.trim().length > 0) {
        setRecipientName(saved);
      }
    });
    return () => {
      active = false;
    };
  }, [user.uid, user.displayName]);

  const status = useMemo(
    () => evaluateCertificateStatus(progressStats, userCapstone),
    [progressStats, userCapstone],
  );

  const credentialId = useMemo(() => generateCredentialId(user.uid), [user.uid]);

  const payload: CertificatePayload = useMemo(
    () => ({
      recipientName: recipientName.trim() || user.displayName,
      credentialId,
      tier: status.tier,
      titleText: status.titleText,
      programName: 'Agentverse',
      programDates: PROGRAM_DATES,
      issuedDate: ISSUED_DATE,
      cohortName,
      capstoneTitle:
        includeCapstone && userCapstone ? userCapstone.projectTitle : undefined,
      rubricScore: userCapstone?.rubricScore,
      modulesMastered: status.modulesMastered,
      topicsCompleted: status.topicsCompleted,
      totalTopics: status.totalTopics,
      theme: 'white',
    }),
    [
      recipientName,
      user.displayName,
      credentialId,
      status,
      cohortName,
      includeCapstone,
      userCapstone,
    ],
  );

  const handleDownloadPng = async () => {
    setDownloadingFormat('png');
    setDownloadNotice('');
    try {
      const blob = await renderCertificatePngBlob(payload);
      if (blob) {
        triggerFileDownload(
          blob,
          `${sanitizeFilename(payload.recipientName)}-agentverse-certificate.png`,
        );
        setDownloadNotice('High-resolution PNG certificate downloaded.');
      }
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleDownloadSvg = async () => {
    setDownloadingFormat('svg');
    setDownloadNotice('');
    try {
      const logoDataUri = await imageToDataUrl(HOST_LOGO_PATH);
      const svgMarkup = buildCertificateSvg({
        ...payload,
        hostLogoHref: logoDataUri,
      });
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      triggerFileDownload(
        blob,
        `${sanitizeFilename(payload.recipientName)}-agentverse-certificate.svg`,
      );
      setDownloadNotice('Vector SVG certificate downloaded.');
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handlePrintPdf = () => {
    setDownloadNotice('Print view opened — choose "Save as PDF" in your print dialog.');
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Page Header & Download Actions (hidden when printing) */}
      <section className="print:hidden flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-7 h-7 text-[#F97316] shrink-0" />
            <span>Workshop Certification</span>
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">
            Agentverse · {PROGRAM_DATES} · {status.tier} Edition
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleDownloadPng()}
            disabled={downloadingFormat !== null}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-xl transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingFormat === 'png' ? 'Rendering PNG...' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadSvg()}
            disabled={downloadingFormat !== null}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-200 bg-[#0F1523] hover:bg-[#162036] border border-slate-700 rounded-xl transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <FileCode2 className="w-4 h-4 text-amber-400" />
            <span>{downloadingFormat === 'svg' ? 'Building SVG...' : 'Download SVG'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-200 bg-[#0F1523] hover:bg-[#162036] border border-slate-700 rounded-xl transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </section>

      {/* Compact 3-Item Milestone Status Strip (hidden when printing) */}
      <section className="print:hidden grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400">Curriculum Topics</p>
            <p className="mt-0.5 font-display text-lg font-bold text-white tabular-nums whitespace-nowrap">
              {status.topicsCompleted} / {status.totalTopics} Topics
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="px-3 py-1.5 text-xs font-semibold text-orange-400 hover:text-orange-300 bg-orange-500/10 border border-orange-500/20 rounded-lg whitespace-nowrap shrink-0"
          >
            {status.topicsCompleted === status.totalTopics ? 'All Done' : 'Resume'}
          </button>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400">Modules Mastered</p>
            <p className="mt-0.5 font-display text-lg font-bold text-white tabular-nums whitespace-nowrap">
              {status.modulesMastered} / {status.totalModules} Modules
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 tabular-nums shrink-0">
            <Sparkles className="w-4 h-4" />
            <span>{status.completionRatio}%</span>
          </span>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400">Day 4 Capstone</p>
            <p className="mt-0.5 font-display text-lg font-bold text-white capitalize whitespace-nowrap">
              {userCapstone ? userCapstone.status : 'Not Started'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCapstone}
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-[#161F33] border border-slate-700 rounded-lg whitespace-nowrap shrink-0"
          >
            {userCapstone ? 'View Project' : 'Open Studio'}
          </button>
        </div>
      </section>

      {/* Customization Toolbar (hidden when printing) */}
      <section className="print:hidden bg-[#0F1523] border border-slate-800 rounded-2xl px-4 sm:px-5 py-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 w-full md:flex-1 min-w-0">
          <div className="w-full sm:w-64">
            <label
              htmlFor="cert-recipient-name"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Name on Certificate
            </label>
            <input
              id="cert-recipient-name"
              type="text"
              value={recipientName}
              onChange={(e) => {
                const next = e.target.value;
                setRecipientName(next);
                void writeCertificateNamePref(user.uid, next);
              }}
              placeholder="Enter full name"
              className="w-full px-3.5 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="sm:pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeCapstone}
                disabled={!userCapstone}
                onChange={(e) => setIncludeCapstone(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 accent-orange-500 disabled:opacity-40 shrink-0"
              />
              <span>
                {userCapstone
                  ? 'Include Capstone title'
                  : 'Submit Capstone to display title'}
              </span>
            </label>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono tabular-nums shrink-0 md:pb-2">
          Credential ID: <span className="text-amber-400 font-semibold">{credentialId}</span>
        </div>
      </section>

      {downloadNotice && (
        <div
          role="status"
          className="print:hidden px-4 py-2.5 rounded-xl bg-emerald-950/50 border border-emerald-700/60 text-xs font-medium text-emerald-200 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{downloadNotice}</span>
        </div>
      )}

      {/* Live Certificate Stage (Ornate White Diploma Design) */}
      <section
        aria-label="Live Certificate Preview"
        data-testid="certificate-preview-card"
        className="certificate-print-surface relative overflow-hidden rounded-2xl p-3 sm:p-5 shadow-2xl bg-white border-[4px] border-[#1B1464] text-slate-900"
      >
        {/* Outer Patterned Perimeter Channel */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <pattern
              id="domBorderLattice"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 12 2 L 22 12 L 12 22 L 2 12 Z"
                fill="none"
                stroke="#D97706"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <circle cx="12" cy="12" r="1.5" fill="#1B1464" fillOpacity="0.28" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#domBorderLattice)" />
        </svg>

        {/* Gold Perimeter Band Framing White Stage */}
        <div className="relative rounded-xl border-2 border-[#B45309] p-1.5 sm:p-2 bg-transparent">
          <div className="relative overflow-hidden rounded-lg border-2 border-[#D97706] ring-1 ring-inset ring-[#1B1464]/30 bg-white p-6 sm:p-8 lg:p-10 space-y-5">
            {/* Subtle Geometric Guilloche Center Medallion Backdrop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 600"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] opacity-[0.06] text-[#1B1464]"
            >
              <circle cx="300" cy="300" r="245" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle
                cx="300"
                cy="300"
                r="218"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="6 6"
              />
              <circle cx="300" cy="300" r="180" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <polygon
                points="300,50 516,175 516,425 300,550 84,425 84,175"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <polygon
                points="300,50 516,175 516,425 300,550 84,425 84,175"
                transform="rotate(30 300 300)"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>

            {/* Ornate Architectural Corner Flourishes */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="pointer-events-none absolute top-2.5 left-2.5 w-12 h-12 sm:w-14 sm:h-14"
            >
              <path d="M 4 72 L 4 4 L 72 4" fill="none" stroke="#B45309" strokeWidth="3" />
              <path d="M 14 58 L 14 14 L 58 14" fill="none" stroke="#1B1464" strokeWidth="1.8" />
              <polygon points="22,12 32,22 22,32 12,22" fill="#D97706" stroke="#1B1464" strokeWidth="1.2" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="pointer-events-none absolute top-2.5 right-2.5 w-12 h-12 sm:w-14 sm:h-14 -scale-x-100"
            >
              <path d="M 4 72 L 4 4 L 72 4" fill="none" stroke="#B45309" strokeWidth="3" />
              <path d="M 14 58 L 14 14 L 58 14" fill="none" stroke="#1B1464" strokeWidth="1.8" />
              <polygon points="22,12 32,22 22,32 12,22" fill="#D97706" stroke="#1B1464" strokeWidth="1.2" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="pointer-events-none absolute bottom-2.5 left-2.5 w-12 h-12 sm:w-14 sm:h-14 -scale-y-100"
            >
              <path d="M 4 72 L 4 4 L 72 4" fill="none" stroke="#B45309" strokeWidth="3" />
              <path d="M 14 58 L 14 14 L 58 14" fill="none" stroke="#1B1464" strokeWidth="1.8" />
              <polygon points="22,12 32,22 22,32 12,22" fill="#D97706" stroke="#1B1464" strokeWidth="1.2" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="pointer-events-none absolute bottom-2.5 right-2.5 w-12 h-12 sm:w-14 sm:h-14 scale-x-[-1] scale-y-[-1]"
            >
              <path d="M 4 72 L 4 4 L 72 4" fill="none" stroke="#B45309" strokeWidth="3" />
              <path d="M 14 58 L 14 14 L 58 14" fill="none" stroke="#1B1464" strokeWidth="1.8" />
              <polygon points="22,12 32,22 22,32 12,22" fill="#D97706" stroke="#1B1464" strokeWidth="1.2" />
            </svg>

            {/* Host Crest with Symmetrical Decorative Wings */}
            <div className="relative flex flex-col items-center gap-4 text-center">
              <div className="w-full max-w-2xl flex items-center justify-center gap-4">
                <div className="hidden sm:flex flex-1 items-center">
                  <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-600/70 to-[#1B1464]" />
                  <span className="w-2 h-2 rounded-full bg-[#1B1464] shrink-0" />
                </div>
                <div className="bg-white rounded-xl px-5 py-2 border border-slate-200 shadow-xs shrink-0">
                  <img
                    src={HOST_LOGO_PATH}
                    alt="Bharatiya Vidya Bhavan"
                    className="h-11 w-auto max-w-[280px] object-contain"
                  />
                </div>
                <div className="hidden sm:flex flex-1 items-center">
                  <span className="w-2 h-2 rounded-full bg-[#1B1464] shrink-0" />
                  <div className="h-[1px] w-full bg-gradient-to-l from-transparent via-amber-600/70 to-[#1B1464]" />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold tracking-[0.22em] uppercase text-orange-700">
                  Agentverse · {status.tier} Edition
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#1B1464]">
                  {status.titleText}
                </h2>
                <div className="mx-auto h-1 w-56 rounded-full bg-gradient-to-r from-[#1B1464] via-[#F59E0B] to-[#C2410C]" />
              </div>
            </div>

            {/* Recipient Name & Citation */}
            <div className="relative text-center max-w-3xl mx-auto space-y-4 py-2">
              <p className="text-sm text-slate-600">
                This credential is proudly presented to
              </p>

              <div className="relative pb-3 border-b border-amber-500/70">
                <p
                  data-testid="certificate-recipient-display"
                  className="font-serif italic font-bold text-3xl sm:text-5xl text-slate-900"
                >
                  {payload.recipientName}
                </p>
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 -bottom-[5px] -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-amber-700"
                />
              </div>

              <p className="text-sm sm:text-base leading-relaxed pt-1 text-slate-700">
                {status.subtitleText} across{' '}
                <span className="font-semibold text-orange-700">
                  AI Engineering, Prompting, Teachable Machine &amp; Agentic Workflows with n8n
                </span>
                .
              </p>

              {payload.capstoneTitle && (
                <p className="text-xs sm:text-sm font-medium text-amber-800">
                  Capstone Project: {payload.capstoneTitle}
                  {typeof payload.rubricScore === 'number'
                    ? ` · Rubric Score ${payload.rubricScore}/100`
                    : ''}
                </p>
              )}

              <p className="text-xs font-mono tabular-nums font-semibold text-[#1B1464]">
                Workshop Schedule: {PROGRAM_DATES}
              </p>
            </div>

            {/* 6-Module Competency Ribbon */}
            <div className="relative pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
              {WORKSHOP_MODULES.map((mod) => {
                const stat = progressStats.byModule.find(
                  (m) => m.moduleIndex === mod.moduleIndex,
                );
                const done = stat ? stat.completed === stat.total && stat.total > 0 : false;
                return (
                  <div
                    key={mod.moduleIndex}
                    className={`px-2.5 py-2 rounded-xl border text-[14px] ${
                      done
                        ? 'bg-amber-50/90 border-amber-400 text-amber-950'
                        : 'bg-slate-50/90 border-slate-200 text-slate-700'
                    }`}
                  >
                    <p className="font-semibold truncate">{mod.moduleName}</p>
                    <p className="mt-0.5 font-mono tabular-nums text-slate-500">
                      {stat?.completed ?? 0}/{stat?.total ?? 0} topics
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Ornamental Divider & Signatories Row */}
            <div className="relative pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 items-center gap-6 text-center">
              <span
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 -top-[6px] -translate-x-1/2 w-3 h-3 rotate-45 bg-white border-2 border-amber-700"
              />

              {/* Left Signatory */}
              <div className="space-y-1.5">
                <p className="font-serif italic text-xl text-slate-900">
                  Dr.Karunakar Pothuganti
                </p>
                <div className="mx-auto w-56 border-t border-[#1B1464]/50 pt-1.5">
                  <p className="text-xs font-bold text-[#1B1464]">
                    Program Director
                  </p>
                  <p className="text-[14px] text-slate-600">
                    Agentverse
                  </p>
                </div>
              </div>

              {/* Center Scalloped Gold & Navy Institutional Seal */}
              <div className="flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 140 154"
                  className="w-28 h-32"
                  aria-label="Verified 2026 Agentverse Seal"
                >
                  <defs>
                    <radialGradient id="domSealGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FEF3C7" />
                      <stop offset="60%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#B45309" />
                    </radialGradient>
                  </defs>
                  {/* Twin Ribbon Tails */}
                  <polygon points="50,104 38,148 56,136 68,150 66,108" fill="#1B1464" opacity="0.88" />
                  <polygon points="90,104 102,148 84,136 72,150 74,108" fill="#B45309" opacity="0.92" />
                  {/* Scalloped Rosette */}
                  <path
                    d="M 122.0 62.0 L 113.4 68.9 L 119.5 78.1 L 110.1 82.1 L 114.6 92.6 L 104.7 93.7 L 107.4 105.2 L 97.6 103.3 L 98.4 114.9 L 89.4 110.2 L 86.1 121.3 L 78.8 114.2 L 73.7 123.9 L 68.0 114.8 L 60.8 122.3 L 57.6 111.7 L 48.6 116.4 L 48.4 105.0 L 38.6 107.1 L 41.2 95.8 L 31.4 94.9 L 36.7 84.8 L 27.6 80.7 L 35.1 72.6 L 27.7 65.8 L 36.8 60.4 L 31.4 51.6 L 41.3 49.0 L 38.6 37.6 L 48.5 38.0 L 48.8 26.6 L 57.8 30.2 L 61.1 19.6 L 68.2 25.9 L 74.1 16.9 L 79.1 25.5 L 86.4 18.6 L 89.6 29.0 L 98.6 24.4 L 98.9 35.8 L 108.7 33.9 L 106.0 45.2 L 115.8 46.2 L 110.5 56.3 Z"
                    fill="url(#domSealGrad)"
                    stroke="#1B1464"
                    strokeWidth="1.6"
                  />
                  <circle cx="70" cy="68" r="36" fill="#FFFFFF" fillOpacity="0.94" stroke="#B45309" strokeWidth="1.6" />
                  <text
                    x="70"
                    y="57"
                    textAnchor="middle"
                    className="fill-[#B45309] text-[9px] font-extrabold tracking-[0.14em]"
                  >
                    VERIFIED
                  </text>
                  <text
                    x="70"
                    y="74"
                    textAnchor="middle"
                    className="fill-[#1B1464] font-serif text-[14px] font-bold"
                  >
                    2026
                  </text>
                  <text
                    x="70"
                    y="87"
                    textAnchor="middle"
                    className="fill-[#C2410C] text-[8px] font-bold tracking-[0.12em]"
                  >
                    AGENTVERSE
                  </text>
                </svg>
              </div>

              {/* Right Credential Metadata */}
              <div className="space-y-1.5">
                <p className="font-mono tabular-nums text-sm font-bold text-[#1B1464]">
                  {credentialId}
                </p>
                <div className="mx-auto w-52 border-t border-[#1B1464]/50 pt-1.5">
                  <p className="text-xs font-bold text-[#1B1464]">
                    Issued {ISSUED_DATE}
                  </p>
                  <p className="text-[14px] text-slate-600">
                    Bharatiya Vidya Bhavan · Host
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
