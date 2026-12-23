export interface CertificateParams {
  recipientName: string;
  dateText: string;
  certId: string;
  accuracy: number;
}

export function generateCertificateId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CVAC-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function formatThaiDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawCertificateToCanvas(
  canvas: HTMLCanvasElement,
  { recipientName, dateText, certId, accuracy }: CertificateParams
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = 1600;
  const H = 1130;
  canvas.width = W;
  canvas.height = H;

  const displayName = (recipientName || '').trim() || 'ผู้ผ่านบททดสอบวัคซีนไซเบอร์';

  // Deep cyber background
  ctx.fillStyle = '#071022';
  ctx.fillRect(0, 0, W, H);

  // Subtle circuit grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Ambient glows
  const glowTop = ctx.createRadialGradient(W / 2, 120, 40, W / 2, 120, 640);
  glowTop.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
  glowTop.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, W, H);

  const glowBottom = ctx.createRadialGradient(W / 2, H - 140, 20, W / 2, H - 140, 540);
  glowBottom.addColorStop(0, 'rgba(251, 191, 36, 0.12)');
  glowBottom.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, W, H);

  // Outer and inner frames
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  // Corner accents
  const corners: Array<[number, number, number, number]> = [
    [48, 48, 1, 1],
    [W - 48, 48, -1, 1],
    [48, H - 48, 1, -1],
    [W - 48, H - 48, -1, -1]
  ];
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 5;
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 48);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 48, cy);
    ctx.stroke();
  });

  // Emblem shield
  ctx.save();
  ctx.translate(W / 2, 148);
  ctx.strokeStyle = '#38BDF8';
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(38, -28);
  ctx.lineTo(38, 2);
  ctx.quadraticCurveTo(38, 30, 0, 46);
  ctx.quadraticCurveTo(-38, 30, -38, 2);
  ctx.lineTo(-38, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(14, 0);
  ctx.lineTo(0, 18);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('PIM MOOC • CYBER VACCINE CERTIFICATE', W / 2, 238);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 54px "Prompt", sans-serif';
  ctx.fillText('เกียรติบัตร วัคซีนไซเบอร์', W / 2, 316);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 25px "Prompt", sans-serif';
  ctx.fillText('ขอมอบเกียรติบัตรฉบับนี้เพื่อแสดงว่า', W / 2, 384);

  // Recipient Name
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 62px "Prompt", sans-serif';
  ctx.fillText(displayName, W / 2, 478, W - 260);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 360, 508);
  ctx.lineTo(W / 2 + 360, 508);
  ctx.stroke();

  // Completion text
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 26px "Prompt", sans-serif';
  ctx.fillText('ได้ผ่านบททดสอบ "รู้ทัน ป้องกันได้ กับ วัคซีนไซเบอร์ (Cyber Vaccine)" ครบทั้ง 4 ด่าน', W / 2, 574);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 22px "Prompt", sans-serif';
  ctx.fillText('งานวินัยนักศึกษาและชุมชนสัมพันธ์ สำนักกิจการนักศึกษา สถาบันการจัดการปัญญาภิวัฒน์', W / 2, 616);

  // 4 Completed Stages
  const stages = [
    { label: 'ด่านที่ 1', sub: 'มิจจี้ Delivery', color: '#38BDF8' },
    { label: 'ด่านที่ 2', sub: 'จุ่มโชค สุ่มโจร', color: '#60A5FA' },
    { label: 'ด่านที่ 3', sub: 'คนใกล้ตัว คนใกล้มิจ', color: '#CBD5E1' },
    { label: 'ด่านที่ 4', sub: 'บัญชีนี้พี่ขอยืม', color: '#FBBF24' }
  ];

  const startX = 270;
  const gapX = 353;
  const badgeY = 740;

  stages.forEach((s, idx) => {
    const x = startX + idx * gapX;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.8;
    roundRect(ctx, x - 142, badgeY - 42, 284, 92, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(x - 108, badgeY + 4, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 17px "Prompt", sans-serif';
    ctx.fillText(s.label, x - 84, badgeY - 4);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 21px "Prompt", sans-serif';
    ctx.fillText(s.sub, x - 84, badgeY + 26);
  });

  // Footer
  const footerY = 965;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, footerY - 66);
  ctx.lineTo(W - 140, footerY - 66);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "Prompt", sans-serif';
  ctx.fillText('วันที่ผ่านบททดสอบ', 140, footerY - 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 24px "Prompt", sans-serif';
  ctx.fillText(dateText, 140, footerY + 16);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "Prompt", sans-serif';
  ctx.fillText('ความแม่นยำในการตอบ', W / 2, footerY - 22);
  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 24px "Prompt", sans-serif';
  ctx.fillText(`CYBER VACCINE MASTER (${accuracy}%)`, W / 2, footerY + 16);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px "Prompt", sans-serif';
  ctx.fillText('รหัสอ้างอิงเกียรติบัตร', W - 140, footerY - 22);
  ctx.fillStyle = '#FBBF24';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(certId, W - 140, footerY + 16);
}

export function downloadCertificatePng(canvas: HTMLCanvasElement, recipientName: string) {
  const safeName =
    (recipientName || 'cyber-vaccine')
      .trim()
      .replace(/[^a-zA-Z0-9ก-๙_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'cyber-vaccine';
  const link = document.createElement('a');
  link.download = `Cyber-Vaccine-Certificate-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
