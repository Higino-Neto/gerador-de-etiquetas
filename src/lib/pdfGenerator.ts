import { PDFDocument } from 'pdf-lib';
import { ImageData, LayoutResult, LabelConfig } from '@/types';
import { mmToPx, getImagePosition, getPageDimensions } from './layoutCalculator';

const MM_TO_POINTS = 72 / 25.4;

function mmToPoints(mm: number): number {
  return mm * MM_TO_POINTS;
}

async function loadImage(file: File): Promise<{ bytes: ArrayBuffer; type: string }> {
  const bytes = await file.arrayBuffer();
  const type = file.type;
  return { bytes, type };
}

function applyTransformations(
  img: HTMLImageElement,
  crop: { enabled: boolean; x: number; y: number; width: number; height: number },
  stretch: { enabled: boolean; scaleX: number; scaleY: number }
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  let sourceX = 0, sourceY = 0, sourceW = img.width, sourceH = img.height;

  if (crop.enabled && crop.width > 0 && crop.height > 0) {
    sourceX = crop.x;
    sourceY = crop.y;
    sourceW = Math.min(crop.width, img.width - crop.x);
    sourceH = Math.min(crop.height, img.height - crop.y);
  }

  let drawW = sourceW;
  let drawH = sourceH;

  if (stretch.enabled) {
    drawW = sourceW * stretch.scaleX;
    drawH = sourceH * stretch.scaleY;
  }

  canvas.width = drawW;
  canvas.height = drawH;
  
  ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, drawW, drawH);

  return { canvas, width: drawW, height: drawH };
}

export async function generatePDF(
  image: ImageData,
  layout: LayoutResult,
  config: LabelConfig
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  const pageDimensions = getPageDimensions(config);
  const pageWidth = mmToPoints(pageDimensions.width);
  const pageHeight = mmToPoints(pageDimensions.height);
  
  const page = pdfDoc.addPage([pageWidth, pageHeight]);
  
  const { bytes, type } = await loadImage(image.file);
  
  const img = new window.Image();
  img.src = image.url;
  await new Promise((resolve) => { img.onload = resolve; });

  const crop = image.crop || { enabled: false, x: 0, y: 0, width: img.width, height: img.height };
  const stretch = image.stretch || { enabled: false, scaleX: 1, scaleY: 1 };

  const { canvas: processedCanvas, width: processedWidth, height: processedHeight } = applyTransformations(img, crop, stretch);

  let embeddedImage;
  if (type === 'image/png' && !crop.enabled && !stretch.enabled) {
    embeddedImage = await pdfDoc.embedPng(bytes);
  } else if ((type === 'image/jpeg' || type === 'image/jpg') && !crop.enabled && !stretch.enabled) {
    embeddedImage = await pdfDoc.embedJpg(bytes);
  } else {
    const pngDataUrl = processedCanvas.toDataURL('image/png');
    const base64 = pngDataUrl.split(',')[1];
    const binaryString = atob(base64);
    const pngBytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      pngBytes[i] = binaryString.charCodeAt(i);
    }
    embeddedImage = await pdfDoc.embedPng(pngBytes);
  }
  
  const imgDims = embeddedImage.scale(1);
  const effectiveAspectRatio = processedWidth / processedHeight;
  
  const labelWidthPt = mmToPoints(layout.labelWidth);
  const labelHeightPt = mmToPoints(layout.labelHeight);
  
  let drawWidth = labelWidthPt;
  let drawHeight = labelHeightPt;
  
  if (effectiveAspectRatio > layout.labelWidth / layout.labelHeight) {
    drawHeight = labelWidthPt / effectiveAspectRatio;
  } else {
    drawWidth = labelHeightPt * effectiveAspectRatio;
  }
  
  for (let i = 0; i < layout.totalLabels; i++) {
    const pos = getImagePosition(i, layout, config.margin);
    const x = mmToPoints(pos.x);
    const y = pageHeight - mmToPoints(pos.y) - drawHeight;
    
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
