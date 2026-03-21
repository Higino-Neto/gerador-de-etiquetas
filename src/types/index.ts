export interface CropConfig {
  enabled: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StretchConfig {
  enabled: boolean;
  scaleX: number;
  scaleY: number;
}

export interface ImageData {
  file: File;
  url: string;
  width: number;
  height: number;
  aspectRatio: number;
  crop: CropConfig;
  stretch: StretchConfig;
}

export type LayoutMode = 'manual' | 'grid';
export type AlignmentMode = 'start' | 'center' | 'between';

export interface LabelConfig {
  mode: LayoutMode;
  labelWidth: number | null;
  labelHeight: number | null;
  margin: number;
  gap: number;
  columns: number | null;
  rows: number | null;
  alignment: AlignmentMode;
  pageFormat: string;
  customWidth: number | null;
  customHeight: number | null;
}

export interface LayoutResult {
  labelWidth: number;
  labelHeight: number;
  columns: number;
  rows: number;
  totalLabels: number;
  usableWidth: number;
  usableHeight: number;
  scaleFactor: number;
  effectiveGapX: number;
  effectiveGapY: number;
  startX: number;
  startY: number;
}

export interface PageFormat {
  id: string;
  name: string;
  width: number;
  height: number;
}

export const PAGE_FORMATS: PageFormat[] = [
  { id: 'a4-portrait', name: 'A4 Retrato', width: 210, height: 297 },
  { id: 'a4-landscape', name: 'A4 Paisagem', width: 297, height: 210 },
  { id: 'a3-portrait', name: 'A3 Retrato', width: 297, height: 420 },
  { id: 'a3-landscape', name: 'A3 Paisagem', width: 420, height: 297 },
  { id: 'a5-portrait', name: 'A5 Retrato', width: 148, height: 210 },
  { id: 'a5-landscape', name: 'A5 Paisagem', width: 210, height: 148 },
  { id: 'letter-portrait', name: 'Letter Retrato', width: 215.9, height: 279.4 },
  { id: 'letter-landscape', name: 'Letter Paisagem', width: 279.4, height: 215.9 },
  { id: 'legal-portrait', name: 'Legal Retrato', width: 215.9, height: 355.6 },
  { id: 'legal-landscape', name: 'Legal Paisagem', width: 355.6, height: 215.9 },
  { id: 'custom', name: 'Personalizado', width: 0, height: 0 },
];

export interface PageFormatDimensions {
  width: number;
  height: number;
}
