import { ImageData, LabelConfig, LayoutResult, PageFormat, PAGE_FORMATS } from '@/types';

export const MM_TO_PX = 3.7795275591;

export function pxToMm(px: number): number {
  return px / MM_TO_PX;
}

export function mmToPx(mm: number): number {
  return mm * MM_TO_PX;
}

export function getPageDimensions(config: LabelConfig): PageFormat {
  if (config.pageFormat === 'custom') {
    return {
      id: 'custom',
      name: 'Personalizado',
      width: config.customWidth ?? 210,
      height: config.customHeight ?? 297,
    };
  }
  return PAGE_FORMATS.find(f => f.id === config.pageFormat) ?? PAGE_FORMATS[0];
}

function calculatePositions(
  columns: number,
  rows: number,
  labelWidth: number,
  labelHeight: number,
  gap: number,
  usableWidth: number,
  usableHeight: number,
  alignment: 'start' | 'center' | 'between'
): { startX: number; startY: number; effectiveGapX: number; effectiveGapY: number } {
  const totalLabelsWidth = columns * labelWidth;
  const totalLabelsHeight = rows * labelHeight;
  
  let effectiveGapX = gap;
  let effectiveGapY = gap;
  let startX = 0;
  let startY = 0;
  
  if (alignment === 'between' && columns > 1) {
    effectiveGapX = (usableWidth - totalLabelsWidth) / (columns - 1);
  }
  
  if (alignment === 'between' && rows > 1) {
    effectiveGapY = (usableHeight - totalLabelsHeight) / (rows - 1);
  }
  
  if (alignment === 'center') {
    const totalWidth = columns * labelWidth + (columns - 1) * gap;
    const totalHeight = rows * labelHeight + (rows - 1) * gap;
    startX = (usableWidth - totalWidth) / 2;
    startY = (usableHeight - totalHeight) / 2;
  }
  
  return { startX, startY, effectiveGapX, effectiveGapY };
}

function buildLayoutResult(
  labelWidth: number,
  labelHeight: number,
  columns: number,
  rows: number,
  usableWidth: number,
  usableHeight: number,
  alignment: 'start' | 'center' | 'between',
  gap: number
): LayoutResult {
  const { startX, startY, effectiveGapX, effectiveGapY } = calculatePositions(
    columns, rows, labelWidth, labelHeight, gap, usableWidth, usableHeight, alignment
  );

  return {
    labelWidth: Math.round(labelWidth * 100) / 100,
    labelHeight: Math.round(labelHeight * 100) / 100,
    columns,
    rows,
    totalLabels: columns * rows,
    usableWidth,
    usableHeight,
    scaleFactor: 1,
    effectiveGapX: Math.round(effectiveGapX * 100) / 100,
    effectiveGapY: Math.round(effectiveGapY * 100) / 100,
    startX: Math.round(startX * 100) / 100,
    startY: Math.round(startY * 100) / 100,
  };
}

export function calculateLayout(
  image: ImageData,
  config: LabelConfig
): LayoutResult {
  const { mode, labelWidth, labelHeight, margin, gap, columns, rows, alignment } = config;
  
  const pageDimensions = getPageDimensions(config);
  const usableWidth = pageDimensions.width - 2 * margin;
  const usableHeight = pageDimensions.height - 2 * margin;
  
  let effectiveWidth = image.width;
  let effectiveHeight = image.height;
  
  if (image.crop.enabled && image.crop.width > 0 && image.crop.height > 0) {
    effectiveWidth = Math.min(image.crop.width, image.width - image.crop.x);
    effectiveHeight = Math.min(image.crop.height, image.height - image.crop.y);
  }
  
  if (image.stretch.enabled) {
    effectiveWidth *= image.stretch.scaleX;
    effectiveHeight *= image.stretch.scaleY;
  }
  
  const aspectRatio = effectiveWidth / effectiveHeight;
  
  if (mode === 'grid') {
    const defaultColumns = columns ?? 5;
    const defaultRows = rows ?? 8;
    
    const availableWidth = (usableWidth - (defaultColumns - 1) * gap) / defaultColumns;
    const availableHeight = (usableHeight - (defaultRows - 1) * gap) / defaultRows;
    
    const labelWidthBasedOnWidth = availableWidth;
    const labelHeightBasedOnWidth = labelWidthBasedOnWidth / aspectRatio;
    
    const labelHeightBasedOnHeight = availableHeight;
    const labelWidthBasedOnHeight = labelHeightBasedOnHeight * aspectRatio;
    
    let finalLabelWidth: number;
    let finalLabelHeight: number;
    
    if (labelHeightBasedOnWidth <= availableHeight) {
      finalLabelWidth = labelWidthBasedOnWidth;
      finalLabelHeight = labelHeightBasedOnWidth;
    } else if (labelWidthBasedOnHeight <= availableWidth) {
      finalLabelWidth = labelWidthBasedOnHeight;
      finalLabelHeight = labelHeightBasedOnHeight;
    } else {
      finalLabelWidth = availableWidth;
      finalLabelHeight = availableWidth / aspectRatio;
    }
    
    return buildLayoutResult(
      finalLabelWidth,
      finalLabelHeight,
      defaultColumns,
      defaultRows,
      usableWidth,
      usableHeight,
      alignment,
      gap
    );
  }
  
  let finalLabelWidth: number;
  let finalLabelHeight: number;
  
  if (labelWidth !== null && labelHeight !== null) {
    finalLabelWidth = labelWidth;
    finalLabelHeight = labelHeight;
  } else if (labelWidth !== null) {
    finalLabelWidth = labelWidth;
    finalLabelHeight = labelWidth / aspectRatio;
  } else if (labelHeight !== null) {
    finalLabelHeight = labelHeight;
    finalLabelWidth = labelHeight * aspectRatio;
  } else {
    finalLabelWidth = 20;
    finalLabelHeight = 20 / aspectRatio;
  }
  
  let actualColumns: number;
  let actualRows: number;
  
  if (alignment === 'between') {
    actualColumns = Math.max(1, Math.floor((usableWidth - finalLabelWidth) / (finalLabelWidth + gap)) + 1);
    actualRows = Math.max(1, Math.floor((usableHeight - finalLabelHeight) / (finalLabelHeight + gap)) + 1);
  } else {
    actualColumns = Math.max(1, Math.floor((usableWidth + gap) / (finalLabelWidth + gap)));
    actualRows = Math.max(1, Math.floor((usableHeight + gap) / (finalLabelHeight + gap)));
  }
  
  const totalWidth = actualColumns * finalLabelWidth + (actualColumns - 1) * gap;
  const totalHeight = actualRows * finalLabelHeight + (actualRows - 1) * gap;
  
  let adjustedWidth = finalLabelWidth;
  let adjustedHeight = finalLabelHeight;
  
  if (totalWidth > usableWidth) {
    adjustedWidth = (usableWidth - (actualColumns - 1) * gap) / actualColumns;
    adjustedHeight = adjustedWidth / aspectRatio;
  }
  
  if (totalHeight > usableHeight) {
    const newHeight = (usableHeight - (actualRows - 1) * gap) / actualRows;
    if (newHeight < adjustedHeight) {
      adjustedHeight = newHeight;
      adjustedWidth = newHeight * aspectRatio;
    }
  }
  
  return buildLayoutResult(
    adjustedWidth,
    adjustedHeight,
    actualColumns,
    actualRows,
    usableWidth,
    usableHeight,
    alignment,
    gap
  );
}

export function getImagePosition(
  index: number,
  layout: LayoutResult,
  margin: number
): { x: number; y: number } {
  const col = index % layout.columns;
  const row = Math.floor(index / layout.columns);
  
  const x = margin + layout.startX + col * (layout.labelWidth + layout.effectiveGapX);
  const y = margin + layout.startY + row * (layout.labelHeight + layout.effectiveGapY);
  
  return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
}
