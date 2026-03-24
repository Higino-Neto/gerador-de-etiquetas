"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { ImageData, LabelConfig, LayoutResult } from "@/types";
import { generatePDF, downloadPDF } from "@/lib/pdfGenerator";

interface ActionButtonsProps {
  image: ImageData | null;
  layout: LayoutResult | null;
  config: LabelConfig;
}

export default function ActionButtons({
  image,
  layout,
  config,
}: ActionButtonsProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePrint = async () => {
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
  };

  const handleDownload = async () => {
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
  };

  const isDisabled = !image || !layout || isGenerating;

  return (
    <div className="flex gap-2">
      <button
        onClick={handleDownload}
        disabled={isDisabled}
        className={`flex-4 px-4 py-3 rounded-sm font-medium transition-all flex items-center justify-center gap-2 ${
          isDisabled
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
            <Download className="w-4 h-4" />
          </>
        )}
      </button>

      <button
        onClick={handlePrint}
        disabled={isDisabled}
        className={`flex-1 py-3 rounded-sm font-medium transition-all flex items-center justify-center gap-2 ${
          isDisabled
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
  );
}
