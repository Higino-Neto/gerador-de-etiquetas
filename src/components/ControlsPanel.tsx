'use client';

import React from 'react';
import { Settings, Maximize, Ruler, Grid3X3, AlignStartVertical, AlignCenterVertical, AlignHorizontalSpaceAround } from 'lucide-react';
import { LabelConfig, LayoutMode, AlignmentMode } from '@/types';

interface ControlsPanelProps {
  config: LabelConfig;
  onConfigChange: (config: LabelConfig) => void;
  layout: { totalLabels: number; labelWidth: number; labelHeight: number } | null;
  onGeneratePDF: () => void;
  isGenerating: boolean;
  hasImage: boolean;
}

const alignmentOptions: { value: AlignmentMode; icon: React.ReactNode; label: string }[] = [
  { value: 'start', icon: <AlignStartVertical className="w-4 h-4" />, label: 'Início' },
  { value: 'center', icon: <AlignCenterVertical className="w-4 h-4" />, label: 'Centro' },
  { value: 'between', icon: <AlignHorizontalSpaceAround className="w-4 h-4" />, label: 'Entre' },
];

export default function ControlsPanel({
  config,
  onConfigChange,
  layout,
  onGeneratePDF,
  isGenerating,
  hasImage,
}: ControlsPanelProps) {
  const handleModeChange = (mode: LayoutMode) => {
    onConfigChange({ ...config, mode });
  };

  return (
    <div className="bg-white rounded-xl p-6 space-y-6">
      <div className="flex items-center gap-2 pb-4 border-b">
        <Settings className="w-5 h-5 text-gray-500" />
        <h2 className="font-semibold text-gray-800">Configurações</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Modo de Preenchimento
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleModeChange('auto')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg border transition-all ${
                config.mode === 'auto'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <Ruler className="w-4 h-4" />
              <span className="text-xs">Manual</span>
            </button>
            <button
              onClick={() => handleModeChange('grid')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg border transition-all ${
                config.mode === 'grid'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
              <span className="text-xs">Grid</span>
            </button>
            <button
              onClick={() => handleModeChange('autoFill')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg border transition-all ${
                config.mode === 'autoFill'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <Maximize className="w-4 h-4" />
              <span className="text-xs">Auto</span>
            </button>
          </div>
        </div>

        {config.mode === 'auto' && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">
              Informe a largura OU altura. O outro dimensão será calculada mantendo a proporção.
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Largura (mm)
                </label>
                <input
                  type="number"
                  value={config.labelWidth ?? ''}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      labelWidth: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  placeholder="20"
                  min="1"
                  max="200"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Altura (mm)
                </label>
                <input
                  type="number"
                  value={config.labelHeight ?? ''}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      labelHeight: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  placeholder="10"
                  min="1"
                  max="200"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {config.mode === 'grid' && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">
              Defina o número de colunas e linhas. O tamanho será calculado automaticamente.
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Colunas
                </label>
                <input
                  type="number"
                  value={config.columns ?? ''}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      columns: e.target.value ? parseInt(e.target.value) : null,
                    })
                  }
                  placeholder="5"
                  min="1"
                  max="20"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Linhas
                </label>
                <input
                  type="number"
                  value={config.rows ?? ''}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      rows: e.target.value ? parseInt(e.target.value) : null,
                    })
                  }
                  placeholder="7"
                  min="1"
                  max="20"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {config.mode === 'autoFill' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs text-green-700">
              O sistema calculará automaticamente o tamanho ideal para maximizar o número de etiquetas na página.
            </p>
          </div>
        )}

        <div className="border-t pt-4 space-y-3">
          <h3 className="text-sm font-medium text-gray-700">Margens e Espaçamento</h3>
          
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Margem da página (mm)
            </label>
            <input
              type="number"
              value={config.margin}
              onChange={(e) =>
                onConfigChange({ ...config, margin: parseFloat(e.target.value) || 0 })
              }
              min="0"
              max="50"
              step="0.5"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Espaçamento entre etiquetas (mm)
            </label>
            <input
              type="number"
              value={config.gap}
              onChange={(e) =>
                onConfigChange({ ...config, gap: parseFloat(e.target.value) || 0 })
              }
              min="0"
              max="20"
              step="0.5"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">
              Alinhamento
            </label>
            <div className="grid grid-cols-3 gap-2">
              {alignmentOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => onConfigChange({ ...config, alignment: option.value })}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg border transition-all ${
                    config.alignment === option.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {option.icon}
                  <span className="text-xs">{option.label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {config.alignment === 'start' && 'Alinha ao início das margens'}
              {config.alignment === 'center' && 'Centraliza na página'}
              {config.alignment === 'between' && 'Espaçamento igual entre etiquetas'}
            </p>
          </div>
        </div>
      </div>

      {layout && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total de etiquetas:</span>
            <span className="text-lg font-bold text-blue-600">{layout.totalLabels}</span>
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Tamanho:</span>
            <span>{layout.labelWidth.toFixed(1)} × {layout.labelHeight.toFixed(1)} mm</span>
          </div>
        </div>
      )}

      <button
        onClick={onGeneratePDF}
        disabled={!hasImage || isGenerating}
        className={`w-full py-3 rounded-lg font-medium transition-all ${
          !hasImage || isGenerating
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
        }`}
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Gerando...
          </span>
        ) : (
          'Baixar PDF'
        )}
      </button>
    </div>
  );
}
