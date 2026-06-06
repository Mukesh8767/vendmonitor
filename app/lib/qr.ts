import logo from "../../public/vendormonitor.png";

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
        const iconSize = 40;
        const padding = 30;
        const labelHeight = upiId ? 130 : 100;
        const iconRowHeight = iconSize + 10;
        const extraWidth = 60;
        const poweredByHeight = 60;

        // Load icons
        const [googlePay, phonePe, bhimUpi, poweredLogo] = await Promise.all([
          loadIcon(
            "https://th.bing.com/th/id/OIP.BpENyttsMYOj-sUPoCwvRwAAAA?pid=ImgDet&w=178&h=151&c=7&dpr=1.5"
          ),
          loadIcon(
            "https://th.bing.com/th/id/ODLS.b4926143-75cf-44a8-97d2-828ca65cddbe?w=32&h=32&qlt=90&pcl=fffffc&o=6&pid=1.2"
          ),
          loadIcon(
            "https://th.bing.com/th/id/OIP.K5_9BFQvbSG23MZq7QQUGAAAAA?rs=1&pid=ImgDetMain"
          ),
          loadIcon(typeof logo === "string" ? logo : (logo as any).src),
        ]);

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject("Canvas context not available");

        canvas.width = qrImg.width + padding * 2 + extraWidth;
        canvas.height =
          qrImg.height +
          padding * 2 +
          labelHeight +
          iconRowHeight +
          poweredByHeight;

        // White background
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw name
        ctx.fillStyle = "#003366"; // Dark blue
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`Name: ${name}`, canvas.width / 2, padding + 30);

        // Draw amount
        ctx.fillStyle = "#006600"; // Deep green
        ctx.font = "bold 20px Arial";
        ctx.fillText(
          `Amount: ₹${amount.toFixed(2)}`,
          canvas.width / 2,
          padding + 65
        );

        // Draw UPI ID
        if (upiId) {
          ctx.fillStyle = "#555555"; // Grey
          ctx.font = "16px Arial";
          ctx.fillText(`UPI ID: ${upiId}`, canvas.width / 2, padding + 95);
        }

        // Draw QR Code
        ctx.drawImage(
          qrImg,
          padding + extraWidth / 2,
          padding + labelHeight,
          qrImg.width,
          qrImg.height
        );

        // Draw Payment Icons
        const totalIconWidth = iconSize * 3 + 40; // 20px spacing
        const startXx = (canvas.width - totalIconWidth) / 2;
        const iconY = canvas.height - poweredByHeight - iconSize - 10;

        ctx.drawImage(googlePay, startXx, iconY, iconSize, iconSize);
        ctx.drawImage(
          phonePe,
          startXx + iconSize + 20,
          iconY,
          iconSize,
          iconSize
        );
        ctx.drawImage(
          bhimUpi,
          startXx + 2 * (iconSize + 20),
          iconY,
          iconSize,
          iconSize
        );

        // Draw "Powered by" label and logo in bottom-right
        const logoWidth = 140;
        const logoHeight = 56;
        const rightPadding = 20;
        const bottomPadding = 10;

        const text = "Powered by";
        ctx.font = "16px Arial";
        ctx.fillStyle = "#666";
        ctx.textAlign = "left";
        const textWidth = ctx.measureText(text).width;

        const gap = 12;
        const totalWidth = textWidth + gap + logoWidth;

        // Calculate starting X position to align whole block to right
        const startX = canvas.width - rightPadding - totalWidth;

        // Draw text
        ctx.fillText(
          text,
          startX,
          canvas.height - bottomPadding - logoHeight / 2
        );

        // Draw logo next to text
        ctx.drawImage(
          poweredLogo,
          startX + textWidth + gap,
          canvas.height - bottomPadding - logoHeight,
          logoWidth,
          logoHeight
        );

        resolve(canvas);
      } catch (error) {
        reject(error);
      }
    };
    qrImg.onerror = () => reject("Failed to load QR image.");
    qrImg.src = URL.createObjectURL(blob);
  });
}

export const saveQrImage = async (
  url: string,
  machineName: string,
  amount: number
) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch QR code image.");
    const blob = await response.blob();
    const upiId = getUpiIdFromUrl(url);
    const labeledCanvas = await createLabeledQR(
      blob,
      machineName,
      amount,
      upiId
    );

    labeledCanvas.toBlob((blobResult) => {
      if (!blobResult) {
        console.error("Failed to convert canvas to blob.");
        return;
      }
      const labeledUrl = URL.createObjectURL(blobResult);
      const a = document.createElement("a");
      a.href = labeledUrl;
      a.download = `${machineName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(labeledUrl), 1000);
    }, "image/png");
  } catch (error) {
    console.error("Error downloading QR code:", error);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${machineName}.png`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};
