"use client";

import React, { useState } from "react";
import {
  Settings,
  Ruler,
  Grid3X3,
  AlignStartVertical,
  AlignCenterVertical,
  AlignHorizontalSpaceAround,
  FileText,
  ChevronDown,
  ChevronRight,
  Download,
  Printer,
} from "lucide-react";
import { LabelConfig, AlignmentMode, PAGE_FORMATS } from "@/types";
import { NumberInput } from "@/components/ui/number-input";

interface ControlsPanelProps {
  config: LabelConfig;
  onConfigChange: (config: LabelConfig) => void;
  layout: {
    totalLabels: number;
    labelWidth: number;
    labelHeight: number;
  } | null;
  onGeneratePDF: () => void;
  onDownloadPDF: () => void;
  isGenerating: boolean;
  hasImage: boolean;
}

const alignmentOptions: {
  value: AlignmentMode;
  icon: React.ReactNode;
  label: string;
}[] = [
  {
    value: "start",
    icon: <AlignStartVertical className="w-4 h-4" />,
    label: "Início",
  },
  {
    value: "center",
    icon: <AlignCenterVertical className="w-4 h-4" />,
    label: "Centro",
  },
  {
    value: "between",
    icon: <AlignHorizontalSpaceAround className="w-4 h-4" />,
    label: "Entre",
  },
];

export default function ControlsPanel({
  config,
  onConfigChange,
  layout,
  onGeneratePDF,
  onDownloadPDF,
  isGenerating,
  hasImage,
}: ControlsPanelProps) {
  const [advancedStretch, setAdvancedStretch] = useState(false);
  const isCustomFormat = config.pageFormat === "custom";
  const standardFormats = PAGE_FORMATS.filter((f) => f.id !== "custom");

  return (
    <div className="bg-white rounded-sm p-6 space-y-6 border border-1">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-2">
          Formato da Página
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <FileText className="w-4 h-4 text-gray-400" />
          </div>
          <select
            value={config.pageFormat}
            onChange={(e) =>
              onConfigChange({ ...config, pageFormat: e.target.value })
            }
            className="cursor-pointer w-full pl-10 pr-3 py-2 border border-gray-200 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
          >
            {PAGE_FORMATS.map((format) => (
              <option key={format.id} value={format.id}>
                {format.name} ({format.width} × {format.height}mm)
              </option>
            ))}
          </select>
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <FileText className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        {isCustomFormat && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Largura (mm)
              </label>
              <input
                type="number"
                value={config.customWidth ?? ""}
                onChange={(e) =>
                  onConfigChange({
                    ...config,
                    customWidth: e.target.value
                      ? parseFloat(e.target.value)
                      : null,
                  })
                }
                placeholder="210"
                min="50"
                max="500"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Altura (mm)
              </label>
              <input
                type="number"
                value={config.customHeight ?? ""}
                onChange={(e) =>
                  onConfigChange({
                    ...config,
                    customHeight: e.target.value
                      ? parseFloat(e.target.value)
                      : null,
                  })
                }
                placeholder="297"
                min="50"
                max="500"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {config.mode === "manual" && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">
              Informe a largura OU altura. O sistema calcula o resto mantendo a
              proporção.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Largura (mm)
                </label>
                <input
                  type="number"
                  value={config.labelWidth ?? ""}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      labelWidth: e.target.value
                        ? parseFloat(e.target.value)
                        : null,
                    })
                  }
                  placeholder="20"
                  min="1"
                  max="200"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Altura (mm)
                </label>
                <input
                  type="number"
                  value={config.labelHeight ?? ""}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      labelHeight: e.target.value
                        ? parseFloat(e.target.value)
                        : null,
                    })
                  }
                  placeholder="10"
                  min="1"
                  max="200"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {config.mode === "grid" && (
          <div className="space-y-3">
            {/* <p className="text-xs text-gray-500">
              Defina o número de colunas e linhas.
            </p> */}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Colunas
                </label>
                <NumberInput
                  value={config.columns ?? 1}
                  onChange={(val) =>
                    onConfigChange({
                      ...config,
                      columns: val,
                    })
                  }
                  min={1}
                  max={20}
                  step={1}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Linhas
                </label>
                <NumberInput
                  value={config.rows ?? 1}
                  onChange={(val) =>
                    onConfigChange({
                      ...config,
                      rows: val,
                    })
                  }
                  min={1}
                  max={20}
                  step={1}
                />
              </div>
            </div>
          </div>
        )}

        <div className="border-t pt-4 space-y-3">
          {/* <h3 className="text-sm font-medium text-gray-700">
            Margens e Espaçamento
          </h3> */}

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Espaçamento entre etiquetas (mm)
            </label>
            <NumberInput
              value={config.gap}
              onChange={(val) =>
                onConfigChange({
                  ...config,
                  gap: val,
                })
              }
              min={0}
              max={20}
              step={0.5}
            />
          </div>

          <div className="border-t pt-3">
            <button
              className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-700 transition-colors"
              onClick={() => setAdvancedStretch((prev) => !prev)}
            >
              {advancedStretch ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <p className="text-slate-500">Ajuste avançado</p>
            </button>

            {advancedStretch && (
              <div className="mt-3 space-y-3">
                <div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Modo
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          onConfigChange({ ...config, mode: "grid" })
                        }
                        className={`flex flex-col items-center gap-1 px-3 py-2 rounded-sm border transition-all ${
                          config.mode === "grid"
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        <Grid3X3 className="w-4 h-4" />
                        <span className="text-xs">Grid</span>
                      </button>
                      <button
                        onClick={() =>
                          onConfigChange({ ...config, mode: "manual" })
                        }
                        className={`flex flex-col items-center gap-1 px-3 py-2 rounded-sm border transition-all ${
                          config.mode === "manual"
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        <Ruler className="w-4 h-4" />
                        <span className="text-xs">Manual</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alinhamento
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {alignmentOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() =>
                            onConfigChange({
                              ...config,
                              alignment: option.value,
                            })
                          }
                          className={`flex flex-col items-center gap-1 px-3 py-2 rounded-sm border transition-all ${
                            config.alignment === option.value
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-200 text-gray-600 hover:border-gray-300"
                          }`}
                        >
                          {option.icon}
                          <span className="text-xs">{option.label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {config.alignment === "start" &&
                        "Alinha ao início das margens"}
                      {config.alignment === "center" && "Centraliza na página"}
                      {config.alignment === "between" &&
                        "Espaçamento igual entre etiquetas"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Margem da página (mm)
                    </label>
                    <NumberInput
                      value={config.margin}
                      onChange={(val) =>
                        onConfigChange({
                          ...config,
                          margin: val,
                        })
                      }
                      min={0}
                      max={50}
                      step={0.5}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* {layout && (
        <div className="bg-blue-50 border border-blue-200 rounded-sm p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total de etiquetas:</span>
            <span className="text-lg font-bold text-blue-600">
              {layout.totalLabels}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Tamanho:</span>
            <span>
              {layout.labelWidth.toFixed(1)} × {layout.labelHeight.toFixed(1)}{" "}
              mm
            </span>
          </div>
        </div>
      )} */}
      <div className="flex gap-4">
        <button
          onClick={onDownloadPDF}
          disabled={!hasImage || isGenerating}
          className={`px-4 py-3 rounded-sm font-medium transition-all flex items-center justify-center gap-2 ${
            !hasImage || isGenerating
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
          }`}
        >
          {isGenerating ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Gerando...
            </span>
          ) : (
            <div>
              <Download className="w-4 h-4" />
            </div>
          )}
        </button>

        <button
          onClick={onGeneratePDF}
          disabled={!hasImage || isGenerating}
          className={`flex-1 py-3 rounded-sm font-medium transition-all flex items-center justify-center gap-2 ${
            !hasImage || isGenerating
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
          }`}
        >
          {isGenerating ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Gerando...
            </span>
          ) : (
            <>
              <Printer className="w-4 h-4" />
              Imprimir
            </>
          )}
        </button>
      </div>
    </div>
  );
}
