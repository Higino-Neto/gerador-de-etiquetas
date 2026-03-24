"use client";

import { useState, useCallback, useMemo } from "react";
import ImageUploader from "@/components/ImageUploader";
import ImageEditor from "@/components/ImageEditor";
import ControlsPanel from "@/components/ControlsPanel";
import ActionButtons from "@/components/ActionButtons";
import A4Preview from "@/components/A4Preview";
import { ImageData, LabelConfig, LayoutResult, PAGE_FORMATS } from "@/types";
import { calculateLayout, getPageDimensions } from "@/lib/layoutCalculator";
import { Layers } from "lucide-react";

const defaultConfig: LabelConfig = {
  mode: "grid",
  labelWidth: null,
  labelHeight: null,
  margin: 5,
  gap: 2,
  columns: 5,
  rows: 5,
  alignment: "between",
  pageFormat: "a4-portrait",
  customWidth: null,
  customHeight: null,
};

export default function Home() {
  const [image, setImage] = useState<ImageData | null>(null);
  const [config, setConfig] = useState<LabelConfig>(defaultConfig);

  const layout = useMemo<LayoutResult | null>(() => {
    if (!image) return null;
    return calculateLayout(image, config);
  }, [image, config]);

  const handleImageSelect = useCallback((newImage: ImageData) => {
    setImage(newImage);
  }, []);

  const handleConfigChange = useCallback((newConfig: LabelConfig) => {
    setConfig(newConfig);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-sm flex items-center justify-center">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Gerador de Etiquetas
              </h1>
              <p className="text-sm text-gray-500">
                Preencha páginas com suas imagens
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1800px] flex-1 w-full mx-auto px-4 py-4">
        <div className="flex flex-col xl:flex-row gap-6">
          <div className="xl:w-[400px] space-y-6 flex flex-col">
            <ImageUploader
              onImageSelect={handleImageSelect}
              currentImage={image}
            />

            <ControlsPanel
              config={config}
              onConfigChange={handleConfigChange}
              layout={layout}
              hasImage={!!image}
            />

            {image && <ImageEditor image={image} onImageUpdate={setImage} />}

            {image && layout && (
              <ActionButtons
                image={image}
                layout={layout}
                config={config}
              />
            )}
          </div>

          <div className="flex-1 min-w-0 sticky h-fit top-24">
            <A4Preview image={image} layout={layout} config={config} />

            {layout && image && (
              <div className="mt-6 bg-white rounded-sm p-6 border border-1">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Informações do Layout
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-xs text-gray-500 mb-1">Colunas</p>
                    <p className="text-lg font-bold text-gray-800">
                      {layout.columns}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-xs text-gray-500 mb-1">Linhas</p>
                    <p className="text-lg font-bold text-gray-800">
                      {layout.rows}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-xs text-gray-500 mb-1">Total</p>
                    <p className="text-lg font-bold text-gray-800">
                      {layout.totalLabels}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-sm p-3">
                    <p className="text-xs text-gray-500 mb-1">Proporção</p>
                    <p className="text-lg font-bold text-gray-800">
                      {image.aspectRatio.toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 text-sm text-gray-600">
                  <p>
                    <strong>Dimensões da etiqueta:</strong>{" "}
                    {layout.labelWidth.toFixed(1)}mm ×{" "}
                    {layout.labelHeight.toFixed(1)}mm
                  </p>
                  <p className="mt-1">
                    <strong>Área útil:</strong> {layout.usableWidth.toFixed(1)}
                    mm × {layout.usableHeight.toFixed(1)}mm
                  </p>
                  <p className="mt-1">
                    <strong>Formato:</strong>{" "}
                    {PAGE_FORMATS.find((f) => f.id === config.pageFormat)
                      ?.name ?? "Personalizado"}{" "}
                    ({getPageDimensions(config).width.toFixed(0)}mm ×{" "}
                    {getPageDimensions(config).height.toFixed(0)}mm)
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <footer className="border-t bg-white">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          Gerador de Etiquetas • Higino Neto
        </div>
      </footer>
    </div>
  );
}
