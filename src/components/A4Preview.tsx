'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ImageData, LayoutResult, LabelConfig, PAGE_FORMATS } from '@/types';
import { getImagePosition, getPageDimensions } from '@/lib/layoutCalculator';
import { ZoomIn, ZoomOut, Maximize2, Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

interface A4PreviewProps {
  image: ImageData | null;
  layout: LayoutResult | null;
  config: LabelConfig;
}

export default function A4Preview({ image, layout, config }: A4PreviewProps) {
  const [scale, setScale] = useState(1.5);
  const [fitToView, setFitToView] = useState(false);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 1200, height: 700 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const updateSize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const pageDimensions = getPageDimensions(config);
  const pageFormat = PAGE_FORMATS.find(f => f.id === config.pageFormat) ?? { name: 'Personalizado', width: pageDimensions.width, height: pageDimensions.height };

  const availableWidth = windowSize.width * 0.95;
  const availableHeight = windowSize.height * 0.90;
  const scaleX = availableWidth / pageDimensions.width;
  const scaleY = availableHeight / pageDimensions.height;
  const fullPreviewScale = Math.min(scaleX, scaleY, 3);

  useEffect(() => {
    if (!image) {
      setProcessedImageUrl(null);
      return;
    }

    const img = new window.Image();
    img.src = image.url;
    img.onload = () => {
      imgRef.current = img;
      applyTransformations(img, image);
    };
  }, [image?.url, image?.crop, image?.stretch]);

  const applyTransformations = (img: HTMLImageElement, imgData: ImageData) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const crop = imgData.crop || { enabled: false, x: 0, y: 0, width: img.width, height: img.height };
    const stretch = imgData.stretch || { enabled: false, scaleX: 1, scaleY: 1 };

    let sourceX = 0, sourceY = 0, sourceW = img.width, sourceH = img.height;

    if (crop.enabled && crop.width > 0 && crop.height > 0) {
      sourceX = crop.x;
      sourceY = crop.y;
      sourceW = Math.min(crop.width, img.width - crop.x);
      sourceH = Math.min(crop.height, img.height - crop.y);
    }

    let drawW = sourceW * (stretch.enabled ? stretch.scaleX : 1);
    let drawH = sourceH * (stretch.enabled ? stretch.scaleY : 1);

    canvas.width = drawW;
    canvas.height = drawH;
    ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, drawW, drawH);

    setProcessedImageUrl(canvas.toDataURL('image/png'));
  };

  const baseScale = fitToView ? 2.5 : scale;
  const pageWidth = pageDimensions.width * baseScale;
  const pageHeight = pageDimensions.height * baseScale;

  const handleZoomIn = () => {
    setFitToView(false);
    setScale(prev => Math.min(prev + 0.25, 4));
  };

  const handleZoomOut = () => {
    setFitToView(false);
    setScale(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleFitToView = () => {
    setFitToView(true);
  };

  if (!image) {
    return (
      <div className="bg-white rounded-sm p-8 flex flex-col items-center justify-center min-h-[400px] border-2 border-dashed border-gray-200">
        <div className="text-center text-gray-400">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm">Faça upload de uma imagem para visualizar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-sm p-4 border border-1">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-800">Preview</h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-100 rounded-sm">
            <button
              onClick={handleZoomOut}
              className="p-1.5 hover:bg-gray-200 rounded-l-sm transition-colors"
              title="Diminuir zoom"
            >
              <ZoomOut className="w-4 h-4 text-gray-600" />
            </button>
            <span className="px-2 text-xs text-gray-600 min-w-[40px] text-center">
              {fitToView ? 'Ajustar' : `${Math.round(scale * 100)}%`}
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 hover:bg-gray-200 rounded-r-sm transition-colors"
              title="Aumentar zoom"
            >
              <ZoomIn className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          <button
            onClick={handleFitToView}
            className={`p-1.5 rounded-sm transition-colors ${
              fitToView ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600'
            }`}
            title="Ajustar à tela"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          {layout && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded ml-2">
              {layout.columns} × {layout.rows} = {layout.totalLabels} etiquetas
            </span>
          )}
        </div>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="overflow-auto max-h-[600px] bg-gray-100 rounded-sm p-4">
        <div className="flex justify-center">
          <div
            className="relative bg-white shadow-xl rounded cursor-pointer hover:ring-2 hover:ring-blue-500 hover:ring-offset-2 transition-all"
            style={{
              width: pageWidth,
              height: pageHeight,
              border: '2px solid #374151',
            }}
            onClick={() => setShowFullPreview(true)}
          >
            {layout && (
              <>
                <div
                  className="absolute bg-white"
                  style={{
                    left: config.margin * baseScale,
                    top: config.margin * baseScale,
                    right: config.margin * baseScale,
                    bottom: config.margin * baseScale,
                    border: '2px #9ca3af',
                  }}
                />
                
                {Array.from({ length: layout.totalLabels }).map((_, i) => {
                  const pos = getImagePosition(i, layout, config.margin);
                  const labelW = layout.labelWidth * baseScale;
                  const labelH = layout.labelHeight * baseScale;
                  
                  return (
                    <div
                      key={i}
                      className="absolute overflow-hidden rounded"
                      style={{
                        left: pos.x * baseScale,
                        top: pos.y * baseScale,
                        width: labelW,
                        height: labelH,
                        border: '1px solid #e5e7eb',
                      }}
                    >
                      <img
                        src={processedImageUrl || image.url}
                        alt={`Etiqueta ${i + 1}`}
                        className="w-full h-full object-cover"
                        style={{
                          width: labelW,
                          height: labelH,
                        }}
                      />
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>

      {layout && (
        <div className="mt-4 flex justify-center gap-6 text-sm text-gray-600">
          <span className="font-medium">{pageFormat.name} ({pageDimensions.width.toFixed(0)}mm × {pageDimensions.height.toFixed(0)}mm)</span>
          <span>•</span>
          <span>{layout.labelWidth.toFixed(1)} × {layout.labelHeight.toFixed(1)} mm por etiqueta</span>
          <button
            onClick={() => setShowFullPreview(true)}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
          >
            <Eye className="w-4 h-4" />
            Ver maior
          </button>
        </div>
      )}

      <Dialog open={showFullPreview} onOpenChange={(open) => !open && setShowFullPreview(false)}>
        <DialogContent className="m-6 p-6 min-w-fit bg-white/95 flex flex-col">
          <div className="flex items-center justify-center p-2">
            {layout && (
              <div
                className="relative bg-white shadow-xl rounded"
                style={{
                  width: pageDimensions.width * fullPreviewScale,
                  height: pageDimensions.height * fullPreviewScale,
                  border: '2px solid #374151',
                  flexShrink: 0,
                }}
              >
                <div
                  className="absolute bg-white"
                  style={{
                    left: config.margin * fullPreviewScale,
                    top: config.margin * fullPreviewScale,
                    right: config.margin * fullPreviewScale,
                    bottom: config.margin * fullPreviewScale,
                    border: '2px #9ca3af',
                  }}
                />
                
                {Array.from({ length: layout.totalLabels }).map((_, i) => {
                  const pos = getImagePosition(i, layout, config.margin);
                  const labelW = layout.labelWidth * fullPreviewScale;
                  const labelH = layout.labelHeight * fullPreviewScale;
                  
                  return (
                    <div
                      key={i}
                      className="absolute overflow-hidden rounded"
                      style={{
                        left: pos.x * fullPreviewScale,
                        top: pos.y * fullPreviewScale,
                        width: labelW,
                        height: labelH,
                        border: '1px solid #e5e7eb',
                      }}
                    >
                      <img
                        src={processedImageUrl || image.url}
                        alt={`Etiqueta ${i + 1}`}
                        className="w-full h-full object-cover"
                        style={{
                          width: labelW,
                          height: labelH,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <p className="text-center text-sm text-gray-500 mt-2">
            Visualização da página completa • {layout?.totalLabels} etiquetas
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
