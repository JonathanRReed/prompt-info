const PAPER = '#fbf8ef';
const INK = '#1f1e1b';
const MUTED = '#5a574f';
const RULE = '#a39d8f';
const BACKDROP = '#1a1917';
const SIGNAL = '#cf3a26';
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const SERIF = '"Prompt Info Serif", Georgia, serif';

export function downloadPlannerReceipt(data: {
  model: string;
  range: string;
  central: string;
  items: string[][];
  monthly?: string;
  workload: string;
  rateLabel: string;
}) {
  const scale = 2;
  const width = 760;
  const paperX = 70;
  const paperW = width - paperX * 2;
  const left = paperX + 44;
  const right = paperX + paperW - 44;
  const itemsTop = 470;
  const itemsBottom = itemsTop + Math.max(0, data.items.length - 1) * 44;
  const monthlyTop = itemsBottom + 40;
  const notesTop = monthlyTop + (data.monthly ? 96 : 24);
  const paperBottom = notesTop + 200;
  const height = paperBottom + 90;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.scale(scale, scale);

  ctx.fillStyle = BACKDROP;
  ctx.fillRect(0, 0, width, height);

  // Printer slot and the ticket feeding out of it.
  ctx.fillStyle = '#12110f';
  ctx.beginPath();
  ctx.roundRect(paperX - 18, 34, paperW + 36, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#6fd99a';
  ctx.beginPath();
  ctx.arc(paperX + 4, 49, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.moveTo(paperX, 58);
  ctx.lineTo(paperX + paperW, 58);
  ctx.lineTo(paperX + paperW, paperBottom);
  const tooth = 14;
  for (let x = paperX + paperW; x > paperX; x -= tooth) {
    ctx.lineTo(x - tooth / 2, paperBottom + 9);
    ctx.lineTo(Math.max(paperX, x - tooth), paperBottom);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const text = (value: string, x: number, y: number, font: string, color = INK, align: CanvasTextAlign = 'left') => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.fillText(value, x, y, right - left);
  };
  const rule = (y: number) => {
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  text('Prompt Info', left, 122, `400 30px ${SERIF}`);
  text('Cost receipt', right, 120, `400 14px ${MONO}`, MUTED, 'right');
  rule(146);
  text(data.model, left, 196, `700 24px ${MONO}`);
  text(data.workload, left, 228, `400 15px ${MONO}`, MUTED);
  rule(256);
  text('Estimated range per task', left, 296, `400 15px ${MONO}`, MUTED);
  text(data.range, left, 350, `700 40px ${MONO}`);
  ctx.fillStyle = SIGNAL;
  ctx.fillRect(left, 372, 4, 22);
  text(`Central estimate: ${data.central}`, left + 16, 390, `600 18px ${MONO}`);
  rule(424);
  data.items.forEach(([label, value], index) => {
    const y = itemsTop + index * 44;
    text(label, left, y, `400 18px ${MONO}`, '#45433d');
    text(value, right, y, `600 18px ${MONO}`, INK, 'right');
  });
  if (data.monthly) {
    rule(monthlyTop);
    text(data.monthly, left, monthlyTop + 54, `700 22px ${MONO}`);
  }
  rule(notesTop);
  text('Editable workload scenarios, not guaranteed bounds.', left, notesTop + 38, `400 14px ${MONO}`, MUTED);
  text('API usage only. Tool services and other fees are extra.', left, notesTop + 62, `400 14px ${MONO}`, MUTED);

  text(data.rateLabel, left, notesTop + 86, `400 14px ${MONO}`, MUTED);

  const barcodeX = width / 2 - 90;
  const pattern = [2, 2, 1, 3, 4, 2, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 2, 3, 1, 2, 2, 4, 1, 3, 2, 1, 2, 3, 1, 4];
  let x = barcodeX;
  ctx.fillStyle = INK;
  pattern.forEach((bar, index) => {
    if (index % 2 === 0) ctx.fillRect(x, notesTop + 98, bar * 1.6, 36);
    x += bar * 1.6 + 1.4;
  });
  text('Estimate only · No charges made', width / 2, notesTop + 160, `400 13px ${MONO}`, MUTED, 'center');
  text('prompt-info.helloworldfirm.com', width / 2, height - 34, `500 14px ${MONO}`, '#a29e94', 'center');

  const link = document.createElement('a');
  link.download = 'prompt-info-cost-receipt.png';
  link.href = canvas.toDataURL('image/png');
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  return true;
}
