"use client";
// qr.ts — browser-only canvas utilities (no static image imports)

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function loadIcon(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load icon at ${url}`));
    img.src = url;
  });
}

export function getUpiIdFromUrl(url: string): string {
  if (!url) return "";
  try {
    const filename = url.substring(url.lastIndexOf("/") + 1);
    if (filename.includes("@")) {
      const lastDash = filename.lastIndexOf("-");
      return lastDash !== -1 ? filename.substring(0, lastDash) : filename;
    }
  } catch (e) {
    console.error("Failed to parse upiId from url:", e);
  }
  return "";
}

/** Draw a rounded rectangle path */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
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
}

/** Draw GPay "G" letter pill badge */
function drawGPay(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Circle background
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.strokeStyle = "#e8e8e8";
  ctx.lineWidth = 1;
  ctx.stroke();
  // G letter
  ctx.fillStyle = "#4285F4";
  ctx.font = `bold ${r}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("G", cx - 1, cy + 1);
  ctx.restore();
}

/** Draw PhonePe "P" badge */
function drawPhonePe(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#5f259f";
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${r}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("P", cx, cy + 1);
  ctx.restore();
}

/** Draw BHIM UPI badge */
function drawBhim(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#00a651";
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.round(r * 0.7)}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("₹", cx, cy + 1);
  ctx.restore();
}

// ─── Main Export ─────────────────────────────────────────────────────────────

export function createLabeledQR(
  blob: Blob,
  name: string,
  amount: number,
  upiId: string
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const qrImg = new Image();
    qrImg.onload = async () => {
      try {
        // Canvas dimensions
        const QR_SIZE = 380; // fixed QR size on canvas
        const CARD_W = QR_SIZE + 80; // side padding
        const HEADER_H = 110; // top area: machine name + amount
        const QR_PAD = 16; // white border around QR
        const UPI_H = upiId ? 56 : 0;
        const ICONS_H = 64;
        const FOOTER_H = 52;
        const CARD_H = HEADER_H + QR_PAD * 2 + QR_SIZE + UPI_H + ICONS_H + FOOTER_H + 20;

        const canvas = document.createElement("canvas");
        canvas.width = CARD_W;
        canvas.height = CARD_H;
        const ctx = canvas.getContext("2d")!;
        if (!ctx) return reject("Canvas context not available");

        const cx = CARD_W / 2;

        // ── Background: deep navy gradient ──────────────────────────────
        const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_H);
        bgGrad.addColorStop(0, "#0f172a");
        bgGrad.addColorStop(1, "#1e293b");
        ctx.fillStyle = bgGrad;
        roundRect(ctx, 0, 0, CARD_W, CARD_H, 24);
        ctx.fill();

        // ── Top amber accent bar ────────────────────────────────────────
        const barGrad = ctx.createLinearGradient(0, 0, CARD_W, 0);
        barGrad.addColorStop(0, "#f59e0b");
        barGrad.addColorStop(1, "#d97706");
        ctx.fillStyle = barGrad;
        roundRect(ctx, 0, 0, CARD_W, 6, 0);
        ctx.fill();
        // Fix top-left & top-right to match card radius
        ctx.fillStyle = barGrad;
        roundRect(ctx, 0, 0, CARD_W, 6, 0);
        ctx.fill();

        // ── Machine name ────────────────────────────────────────────────
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 22px 'Arial', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        // Truncate long names
        let displayName = name;
        while (ctx.measureText(displayName).width > CARD_W - 60 && displayName.length > 4) {
          displayName = displayName.slice(0, -4) + "…";
        }
        ctx.fillText(displayName, cx, 42);

        // "Scan to pay" label
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px Arial";
        ctx.fillText("SCAN TO PAY", cx, 66);

        // Amount
        const amtGrad = ctx.createLinearGradient(cx - 80, 0, cx + 80, 0);
        amtGrad.addColorStop(0, "#f59e0b");
        amtGrad.addColorStop(1, "#fbbf24");
        ctx.fillStyle = amtGrad;
        ctx.font = "bold 32px Arial";
        ctx.fillText(`₹${amount.toFixed(2)}`, cx, 102);

        // ── QR white card ───────────────────────────────────────────────
        const qrCardX = (CARD_W - QR_SIZE - QR_PAD * 2) / 2;
        const qrCardY = HEADER_H;
        const qrCardW = QR_SIZE + QR_PAD * 2;
        const qrCardH = QR_SIZE + QR_PAD * 2;

        // Subtle shadow
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, qrCardX, qrCardY, qrCardW, qrCardH, 16);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Draw QR inside card
        ctx.drawImage(
          qrImg,
          qrCardX + QR_PAD,
          qrCardY + QR_PAD,
          QR_SIZE,
          QR_SIZE
        );

        // ── UPI ID section ──────────────────────────────────────────────
        let curY = qrCardY + qrCardH + 14;
        if (upiId) {
          ctx.fillStyle = "#64748b";
          ctx.font = "bold 11px Arial";
          ctx.textAlign = "center";
          ctx.fillText("UPI ID", cx, curY);
          curY += 16;

          // Pill background for UPI ID
          const upiText = upiId;
          ctx.font = "13px 'Courier New', monospace";
          const upiW = Math.min(ctx.measureText(upiText).width + 32, CARD_W - 40);
          const upiPillX = cx - upiW / 2;
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          roundRect(ctx, upiPillX, curY - 14, upiW, 26, 13);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.15)";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "12px 'Courier New', monospace";
          ctx.fillText(upiText, cx, curY + 4);
          curY += 26;
        }

        // ── Payment icons row ───────────────────────────────────────────
        curY += 10;
        const ICON_R = 18;
        const ICON_SPACING = 56;
        const iconsStartX = cx - ICON_SPACING;

        drawGPay(ctx, iconsStartX, curY + ICON_R, ICON_R);
        drawPhonePe(ctx, iconsStartX + ICON_SPACING, curY + ICON_R, ICON_R);
        drawBhim(ctx, iconsStartX + ICON_SPACING * 2, curY + ICON_R, ICON_R);

        // Labels under icons
        ctx.font = "9px Arial";
        ctx.fillStyle = "#64748b";
        ctx.fillText("GPay", iconsStartX, curY + ICON_R * 2 + 13);
        ctx.fillText("PhonePe", iconsStartX + ICON_SPACING, curY + ICON_R * 2 + 13);
        ctx.fillText("BHIM", iconsStartX + ICON_SPACING * 2, curY + ICON_R * 2 + 13);

        // ── Footer divider ──────────────────────────────────────────────
        curY += ICON_R * 2 + 20;
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(20, curY);
        ctx.lineTo(CARD_W - 20, curY);
        ctx.stroke();
        curY += 12;

        // ── "Powered by VendorMonitor" footer ───────────────────────────
        try {
          const poweredLogo = await loadIcon("/vendormonitor.png");
          const logoH = 28;
          const logoW = (poweredLogo.naturalWidth / poweredLogo.naturalHeight) * logoH;
          const labelText = "Powered by";
          ctx.font = "11px Arial";
          ctx.fillStyle = "#64748b";
          const labelW = ctx.measureText(labelText).width;
          const gap = 6;
          const totalW = labelW + gap + logoW;
          const startX = cx - totalW / 2;
          ctx.textBaseline = "middle";
          ctx.fillText(labelText, startX, curY + logoH / 2);
          ctx.drawImage(poweredLogo, startX + labelW + gap, curY, logoW, logoH);
        } catch {
          // Fallback text if logo fails
          ctx.font = "bold 11px Arial";
          ctx.fillStyle = "#f59e0b";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("VendorMonitor", cx, curY + 14);
        }

        resolve(canvas);
      } catch (error) {
        reject(error);
      }
    };
    qrImg.onerror = () => reject("Failed to load QR image.");
    qrImg.src = URL.createObjectURL(blob);
  });
}

// ─── Public download function ─────────────────────────────────────────────────

const API_BASE_URL = process.env.NEXT_PUBLIC_VENDMONITOR_API_URL ?? "http://localhost:5267/api";

export const saveQrImage = async (
  url: string,
  machineName: string,
  amount: number
) => {
  try {
    const proxyUrl = `${API_BASE_URL}/Machine/qr-proxy?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) throw new Error("Failed to fetch QR code image.");
    const blob = await response.blob();
    const upiId = getUpiIdFromUrl(url);
    const labeledCanvas = await createLabeledQR(blob, machineName, amount, upiId);

    labeledCanvas.toBlob((blobResult) => {
      if (!blobResult) {
        console.error("Failed to convert canvas to blob.");
        return;
      }
      const labeledUrl = URL.createObjectURL(blobResult);
      const a = document.createElement("a");
      a.href = labeledUrl;
      a.download = `${machineName}_QR.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(labeledUrl), 1000);
    }, "image/png");
  } catch (error) {
    console.error("Error downloading QR code:", error);
    // Fallback: direct download of raw QR
    const a = document.createElement("a");
    a.href = url;
    a.download = `${machineName}_QR.png`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};
