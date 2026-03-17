"use client";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export async function exportInvoicePdf(elementId: string, filename: string) {
  const el = document.getElementById(elementId);
  if (!el) throw new Error("Element not found");

  const style = document.createElement("style");
  style.id = "__pdf_export_style";
  style.textContent = `
    #${elementId} *, #${elementId} *:focus, #${elementId} *:focus-visible {
      outline: none !important;
      box-shadow: none !important;
      border-color: transparent !important;
    }
    #${elementId} input, #${elementId} textarea, #${elementId} select {
      border: none !important;
      background: transparent !important;
    }
  `;
  document.head.appendChild(style);

  await new Promise((r) => requestAnimationFrame(r));

  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth: el.scrollWidth,
      width: el.scrollWidth,
      height: el.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    const ratio = canvas.height / canvas.width;
    const imgH = pdfW * ratio;

    if (imgH <= pdfH) {
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, imgH);
    } else {
      let yOffset = 0;
      const pageCanvasH = (canvas.width * pdfH) / pdfW;

      while (yOffset < canvas.height) {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width;
        tempCanvas.height = Math.min(pageCanvasH, canvas.height - yOffset);
        const ctx = tempCanvas.getContext("2d")!;
        ctx.drawImage(canvas, 0, -yOffset);
        const pageData = tempCanvas.toDataURL("image/png");
        const actualH = (tempCanvas.height / canvas.width) * pdfW;
        if (yOffset > 0) pdf.addPage();
        pdf.addImage(pageData, "PNG", 0, 0, pdfW, actualH);
        yOffset += pageCanvasH;
      }
    }

    pdf.save(filename);
  } finally {
    document.getElementById("__pdf_export_style")?.remove();
  }
}
