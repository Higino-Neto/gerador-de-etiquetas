"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import ImageUploader from "@/components/ImageUploader";
import ImageEditor from "@/components/ImageEditor";
import ControlsPanel from "@/components/ControlsPanel";
import A4Preview from "@/components/A4Preview";
import { ImageData, LabelConfig, LayoutResult, PAGE_FORMATS } from "@/types";
import { calculateLayout, getPageDimensions } from "@/lib/layoutCalculator";
import { generatePDF, downloadPDF } from "@/lib/pdfGenerator";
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
  const [isGenerating, setIsGenerating] = useState(false);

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

  const handleGeneratePDF = useCallback(async () => {
    if (!image || !layout) return;

    setIsGenerating(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const pdfBytes = await generatePDF(image, layout, config);
      const arrayBuffer = new Uint8Array(pdfBytes).buffer;

      const blob = new Blob([arrayBuffer], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);

      const win = window.open(url);

      if (win) {
        win.onload = () => {
          win.focus();
          win.print();
        };
      }
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [image, layout, config]);

  const handleDownloadPDF = useCallback(async () => {
    if (!image || !layout) return;

    setIsGenerating(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const pdfBytes = await generatePDF(image, layout, config);
      const timestamp = new Date().toISOString().slice(0, 10);
      downloadPDF(
        pdfBytes,
        `etiquetas-${layout.totalLabels}x-${timestamp}.pdf`,
      );
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [image, layout, config]);

  return (
    <div className="min-h-screen">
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

      <main className="max-w-[1800px] mx-auto px-4 py-4">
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
              onGeneratePDF={handleGeneratePDF}
              onDownloadPDF={handleDownloadPDF}
              isGenerating={isGenerating}
              hasImage={!!image}
            />

            {image && <ImageEditor image={image} onImageUpdate={setImage} />}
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
                  <div className="bg-blue-50 rounded-sm p-3">
                    <p className="text-xs text-blue-500 mb-1">Total</p>
                    <p className="text-lg font-bold text-blue-600">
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
      {/* 
      <footer className="border-t bg-white">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          Gerador de Etiquetas • Higino Neto
        </div>
      </footer> */}
    </div>
  );
}
