export interface ImageData {
  file: File;
  url: string;
  width: number;
  height: number;
  aspectRatio: number;
}

export type LayoutMode = 'auto' | 'autoFill' | 'grid';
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

export interface A4Dimensions {
  width: number;
  height: number;
}
