'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ImageData, LayoutResult, LabelConfig, PAGE_FORMATS } from '@/types';
import { getImagePosition, getPageDimensions } from '@/lib/layoutCalculator';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface A4PreviewProps {
  image: ImageData | null;
  layout: LayoutResult | null;
  config: LabelConfig;
}

export default function A4Preview({ image, layout, config }: A4PreviewProps) {
  const [scale, setScale] = useState(1.5);
  const [fitToView, setFitToView] = useState(false);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const pageDimensions = getPageDimensions(config);
  const pageFormat = PAGE_FORMATS.find(f => f.id === config.pageFormat) ?? { name: 'Personalizado', width: pageDimensions.width, height: pageDimensions.height };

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
        {layout && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {layout.columns} × {layout.rows} = {layout.totalLabels} etiquetas
          </span>
        )}
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="overflow-auto max-h-[600px] bg-gray-100 rounded-sm p-4">
        <div className="flex justify-center">
          <div
            className="relative bg-white shadow-xl rounded"
            style={{
              width: pageWidth,
              height: pageHeight,
              border: '2px solid #374151',
            }}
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
                    border: '2px dashed #9ca3af',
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
                        alt=""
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
        </div>
      )}
    </div>
  );
}
