'use client';

import React, { useState } from 'react';
import { ImageData, LayoutResult } from '@/types';
import { getImagePosition } from '@/lib/layoutCalculator';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface A4PreviewProps {
  image: ImageData | null;
  layout: LayoutResult | null;
  margin: number;
  gap: number;
}

export default function A4Preview({ image, layout, margin, gap }: A4PreviewProps) {
  const [scale, setScale] = useState(1.5);
  const [fitToView, setFitToView] = useState(false);

  const baseScale = fitToView ? 2.5 : scale;
  const A4width = 210 * baseScale;
  const A4height = 297 * baseScale;

  if (!image) {
    return (
      <div className="bg-white rounded-xl p-8 flex flex-col items-center justify-center min-h-[400px] border-2 border-dashed border-gray-200">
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
    <div className="bg-white rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-800">Preview A4</h2>
        {layout && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {layout.columns} × {layout.rows} = {layout.totalLabels} etiquetas
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mb-4 bg-gray-50 rounded-lg p-2 gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setScale(Math.max(0.5, scale - 0.25))}
            className="p-2 rounded hover:bg-gray-200 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4 text-gray-600" />
          </button>
          <span className="text-sm text-gray-600 min-w-[50px] text-center">
            {Math.round(baseScale * 100)}%
          </span>
          <button
            onClick={() => setScale(Math.min(4, scale + 0.25))}
            className="p-2 rounded hover:bg-gray-200 transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4 text-gray-600" />
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={fitToView}
              onChange={(e) => setFitToView(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-gray-300"
            />
            <span className="text-xs text-gray-600">Ajustar à tela</span>
          </label>
        </div>
        
        <button
          onClick={() => setScale(1.5)}
          className="p-2 rounded hover:bg-gray-200 transition-colors"
          title="Reset zoom"
        >
          <Maximize2 className="w-4 h-4 text-gray-600" />
        </button>
      </div>
      
      <div className="overflow-auto max-h-[600px] bg-gray-100 rounded-lg p-4">
        <div className="flex justify-center">
          <div
            className="relative bg-white shadow-xl rounded"
            style={{
              width: A4width,
              height: A4height,
              border: '2px solid #374151',
            }}
          >
            {layout && (
              <>
                <div
                  className="absolute bg-white"
                  style={{
                    left: margin * baseScale,
                    top: margin * baseScale,
                    right: margin * baseScale,
                    bottom: margin * baseScale,
                    border: '2px dashed #9ca3af',
                  }}
                />
                
                {Array.from({ length: layout.totalLabels }).map((_, i) => {
                  const pos = getImagePosition(i, layout, margin);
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
                        src={image.url}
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
          <span className="font-medium">210mm × 297mm (A4)</span>
          <span>•</span>
          <span>{layout.labelWidth.toFixed(1)} × {layout.labelHeight.toFixed(1)} mm por etiqueta</span>
        </div>
      )}
    </div>
  );
}
