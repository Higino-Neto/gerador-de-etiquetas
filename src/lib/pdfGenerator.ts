import { PDFDocument } from 'pdf-lib';
import { ImageData, LayoutResult } from '@/types';
import { mmToPx, getImagePosition } from './layoutCalculator';

async function loadImage(file: File): Promise<{ bytes: ArrayBuffer; type: string }> {
  const bytes = await file.arrayBuffer();
  const type = file.type;
  return { bytes, type };
}

export async function generatePDF(
  image: ImageData,
  layout: LayoutResult,
  margin: number,
  gap: number
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  const pageWidth = mmToPx(210);
  const pageHeight = mmToPx(297);
  
  const page = pdfDoc.addPage([pageWidth, pageHeight]);
  
  const { bytes, type } = await loadImage(image.file);
  
  let embeddedImage;
  if (type === 'image/png') {
    embeddedImage = await pdfDoc.embedPng(bytes);
  } else if (type === 'image/jpeg' || type === 'image/jpg') {
    embeddedImage = await pdfDoc.embedJpg(bytes);
  } else {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new window.Image();
    img.src = image.url;
    await new Promise((resolve) => { img.onload = resolve; });
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const pngDataUrl = canvas.toDataURL('image/png');
    const base64 = pngDataUrl.split(',')[1];
    const binaryString = atob(base64);
    const pngBytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      pngBytes[i] = binaryString.charCodeAt(i);
    }
    embeddedImage = await pdfDoc.embedPng(pngBytes);
  }
  
  const imgDims = embeddedImage.scale(1);
  const imgAspectRatio = imgDims.width / imgDims.height;
  
  const labelWidthPx = mmToPx(layout.labelWidth);
  const labelHeightPx = mmToPx(layout.labelHeight);
  
  let drawWidth = labelWidthPx;
  let drawHeight = labelHeightPx;
  
  if (imgAspectRatio > layout.labelWidth / layout.labelHeight) {
    drawHeight = labelWidthPx / imgAspectRatio;
  } else {
    drawWidth = labelHeightPx * imgAspectRatio;
  }
  
  for (let i = 0; i < layout.totalLabels; i++) {
    const pos = getImagePosition(i, layout, margin);
    const x = mmToPx(pos.x);
    const y = pageHeight - mmToPx(pos.y) - drawHeight;
    
    page.drawImage(embeddedImage, {
      x: x,
      y: y,
      width: drawWidth,
      height: drawHeight,
    });
  }
  
  return await pdfDoc.save();
}

export function downloadPDF(pdfBytes: Uint8Array, filename: string = 'etiquetas.pdf') {
  const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
