"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Crop,
  Maximize2,
  RotateCw,
  Move,
  ZoomIn,
  ChevronDown,
  ChevronRight,
  Minus,
  Plus,
} from "lucide-react";
import { ImageData, CropConfig, StretchConfig } from "@/types";

interface ImageEditorProps {
  image: ImageData;
  onImageUpdate: (updatedImage: ImageData) => void;
}

export default function ImageEditor({
  image,
  onImageUpdate,
}: ImageEditorProps) {
  const [activeTab, setActiveTab] = useState<"crop" | "stretch">("stretch");
  const [isDrawing, setIsDrawing] = useState(false);
  const [cropArea, setCropArea] = useState<CropConfig>(
    image.crop || {
      enabled: false,
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    },
  );
  const [stretchConfig, setStretchConfig] = useState<StretchConfig>(
    image.stretch || {
      enabled: false,
      scaleX: 1,
      scaleY: 1,
    },
  );
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
  const [stretchPreviewSize, setStretchPreviewSize] = useState({
    width: 0,
    height: 0,
  });
  const [advancedStretch, setAdvancedStretch] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const stretchPreviewRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const stretchImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.src = image.url;
    img.onload = () => {
      imgRef.current = img;
      if (previewRef.current) {
        const containerWidth = previewRef.current.clientWidth - 32;
        const containerHeight = 200;
        const imgRatio = img.width / img.height;

        let w = containerWidth;
        let h = containerWidth / imgRatio;

        if (h > containerHeight) {
          h = containerHeight;
          w = containerHeight * imgRatio;
        }

        setPreviewSize({ width: w, height: h });
      }
    };
  }, [image.url]);

  useEffect(() => {
    const img = new window.Image();
    img.src = image.url;
    img.onload = () => {
      stretchImgRef.current = img;
      const containerWidth = 280;
      const containerHeight = 180;
      const imgRatio = img.width / img.height;

      let w = containerWidth;
      let h = containerWidth / imgRatio;

      if (h > containerHeight) {
        h = containerHeight;
        w = containerHeight * imgRatio;
      }

      setStretchPreviewSize({ width: w, height: h });
    };
  }, [image.url]);

  useEffect(() => {
    const canvas = stretchPreviewRef.current;
    if (!canvas) return;

    const img = new window.Image();
    img.src = image.url;
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let sourceX = 0,
        sourceY = 0,
        sourceW = img.width,
        sourceH = img.height;
      if (image.crop.enabled && image.crop.width > 0 && image.crop.height > 0) {
        sourceX = image.crop.x;
        sourceY = image.crop.y;
        sourceW = Math.min(image.crop.width, img.width - image.crop.x);
        sourceH = Math.min(image.crop.height, img.height - image.crop.y);
      }

      let drawW = sourceW * (image.stretch.enabled ? image.stretch.scaleX : 1);
      let drawH = sourceH * (image.stretch.enabled ? image.stretch.scaleY : 1);

      canvas.width = drawW;
      canvas.height = drawH;
      ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, drawW, drawH);
    };
  }, [stretchConfig, image.stretch, image.crop, image.url]);

  // const drawCropOverlay = useCallback(() => {
  //   const canvas = canvasRef.current;
  //   const img = imgRef.current;
  //   if (!canvas || !img) return;

  //   const ctx = canvas.getContext("2d");
  //   if (!ctx) return;

  //   ctx.clearRect(0, 0, canvas.width, canvas.height);

  //   ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  //   ctx.fillRect(0, 0, canvas.width, canvas.height);

  //   const scaleX = canvas.width / image.width;
  //   const scaleY = canvas.height / image.height;

  //   ctx.clearRect(
  //     cropArea.x * scaleX,
  //     cropArea.y * scaleY,
  //     cropArea.width * scaleX,
  //     cropArea.height * scaleY,
  //   );

  //   ctx.strokeStyle = "#3B82F6";
  //   ctx.lineWidth = 2;
  //   ctx.strokeRect(
  //     cropArea.x * scaleX,
  //     cropArea.y * scaleY,
  //     cropArea.width * scaleX,
  //     cropArea.height * scaleY,
  //   );

  //   ctx.fillStyle = "#3B82F6";
  //   ctx.fillRect(cropArea.x * scaleX - 1, cropArea.y * scaleY - 1, 12, 12);
  //   ctx.fillRect(
  //     (cropArea.x + cropArea.width) * scaleX - 11,
  //     cropArea.y * scaleY - 1,
  //     12,
  //     12,
  //   );
  //   ctx.fillRect(
  //     cropArea.x * scaleX - 1,
  //     (cropArea.y + cropArea.height) * scaleY - 11,
  //     12,
  //     12,
  //   );
  //   ctx.fillRect(
  //     (cropArea.x + cropArea.width) * scaleX - 11,
  //     (cropArea.y + cropArea.height) * scaleY - 11,
  //     12,
  //     12,
  //   );
  // }, [cropArea, image.width, image.height]);

  // const handleMouseDown = useCallback(
  //   (e: React.MouseEvent<HTMLCanvasElement>) => {
  //     if (!cropArea.enabled) return;

  //     const canvas = canvasRef.current;
  //     if (!canvas) return;

  //     const rect = canvas.getBoundingClientRect();
  //     const scaleX = canvas.width / rect.width;
  //     const scaleY = canvas.height / rect.height;

  //     const x = (e.clientX - rect.left) * scaleX;
  //     const y = (e.clientY - rect.top) * scaleY;

  //     setIsDrawing(true);
  //     setCropArea((prev) => ({
  //       ...prev,
  //       x: x / (canvas.width / image.width),
  //       y: y / (canvas.height / image.height),
  //       width: 0,
  //       height: 0,
  //     }));
  //   },
  //   [cropArea.enabled, image.width, image.height],
  // );

  // const handleMouseMove = useCallback(
  //   (e: React.MouseEvent<HTMLCanvasElement>) => {
  //     if (!isDrawing || !cropArea.enabled) return;

  //     const canvas = canvasRef.current;
  //     if (!canvas) return;

  //     const rect = canvas.getBoundingClientRect();
  //     const scaleX = canvas.width / rect.width;
  //     const scaleY = canvas.height / rect.height;

  //     const x = (e.clientX - rect.left) * scaleX;
  //     const y = (e.clientY - rect.top) * scaleY;

  //     const startX = cropArea.x * (canvas.width / image.width);
  //     const startY = cropArea.y * (canvas.height / image.height);

  //     setCropArea((prev) => ({
  //       ...prev,
  //       width: Math.abs(x - startX) / (canvas.width / image.width),
  //       height: Math.abs(y - startY) / (canvas.height / image.height),
  //       x: Math.min(cropArea.x, x / (canvas.width / image.width)),
  //       y: Math.min(cropArea.y, y / (canvas.height / image.height)),
  //     }));
  //   },
  //   [
  //     isDrawing,
  //     cropArea.enabled,
  //     cropArea.x,
  //     cropArea.y,
  //     image.width,
  //     image.height,
  //   ],
  // );

  // const handleMouseUp = useCallback(() => {
  //   setIsDrawing(false);
  // }, []);

  // useEffect(() => {
  //   if (cropArea.enabled) {
  //     drawCropOverlay();
  //   }
  // }, [cropArea, drawCropOverlay]);

  // const handleEnableCrop = () => {
  //   setCropArea((prev) => ({
  //     ...prev,
  //     enabled: !prev.enabled,
  //     x: 0,
  //     y: 0,
  //     width: prev.enabled ? image.width : 0,
  //     height: prev.enabled ? image.height : 0,
  //   }));
  // };

  // const handleEnableStretch = () => {
  //   const newEnabled = !stretchConfig.enabled;
  //   const newConfig = {
  //     ...stretchConfig,
  //     enabled: newEnabled,
  //   };
  //   setStretchConfig(newConfig);
  //   onImageUpdate({
  //     ...image,
  //     stretch: newConfig,
  //   });
  // };

  const handleStretchChange = (axis: "scaleX" | "scaleY", value: number) => {
    const newConfig = {
      ...stretchConfig,
      scaleX: axis === "scaleX" ? value : stretchConfig.scaleX,
      scaleY: axis === "scaleY" ? value : stretchConfig.scaleY,
      enabled: true,
    };
    setStretchConfig(newConfig);
    onImageUpdate({
      ...image,
      stretch: newConfig,
    });
  };

  const handleReset = () => {
    // const resetCrop = {
    //   enabled: false,
    //   x: 0,
    //   y: 0,
    //   width: image.width,
    //   height: image.height,
    // };
    const resetStretch = {
      enabled: false,
      scaleX: 1,
      scaleY: 1,
    };
    // setCropArea(resetCrop);
    setStretchConfig(resetStretch);
    setAdvancedStretch(false);
    onImageUpdate({
      ...image,
      // crop: resetCrop,
      stretch: resetStretch,
    });
  };

  return (
    <div className="bg-white rounded-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Crop className="w-4 h-4" />
          Editar Imagem
        </h3>
        <button
          onClick={handleReset}
          className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          <RotateCw className="w-3 h-3" />
          Resetar
        </button>
      </div>

      {/* <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab("stretch")}
          className={`flex-1 py-2 px-3 text-sm rounded-sm transition-colors flex items-center justify-center gap-2 ${
            activeTab === "stretch"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <Maximize2 className="w-4 h-4" />
          Proporções
        </button>
        <button
          onClick={() => setActiveTab("crop")}
          className={`flex-1 py-2 px-3 text-sm rounded-sm transition-colors flex items-center justify-center gap-2 ${
            activeTab === "crop"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <Crop className="w-4 h-4" />
          Cortar
        </button>
      </div> */}

      {/* {activeTab === "crop" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Ativar corte</span>
            <button
              onClick={handleEnableCrop}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                cropArea.enabled ? "bg-blue-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  cropArea.enabled ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="relative" ref={previewRef}>
            <div
              className="relative overflow-hidden rounded-sm bg-gray-100"
              style={{
                width: previewSize.width,
                height: previewSize.height,
                margin: "0 auto",
              }}
            >
              <img
                src={image.url}
                alt="Preview"
                className="w-full h-full object-contain"
                draggable={false}
              />
              <canvas
                ref={canvasRef}
                width={previewSize.width}
                height={previewSize.height}
                className={`absolute top-0 left-0 cursor-${cropArea.enabled ? "crosshair" : "default"}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ opacity: cropArea.enabled ? 1 : 0 }}
              />
            </div>
            {cropArea.enabled && (
              <div className="mt-2 text-xs text-gray-500 text-center">
                <Move className="w-3 h-3 inline mr-1" />
                Arraste para selecionar a área de corte
              </div>
            )}
          </div>

          {cropArea.enabled && cropArea.width > 0 && cropArea.height > 0 && (
            <div className="bg-gray-50 rounded-sm p-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-gray-500">X:</span>{" "}
                  {Math.round(cropArea.x)}px
                </div>
                <div>
                  <span className="text-gray-500">Y:</span>{" "}
                  {Math.round(cropArea.y)}px
                </div>
                <div>
                  <span className="text-gray-500">Largura:</span>{" "}
                  {Math.round(cropArea.width)}px
                </div>
                <div>
                  <span className="text-gray-500">Altura:</span>{" "}
                  {Math.round(cropArea.height)}px
                </div>
              </div>
            </div>
          )}
        </div>
      )} */}

      {activeTab === "stretch" && (
        <div className="space-y-4">
          {/* <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Modificar proporções</span>
            <button
              onClick={handleEnableStretch}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                stretchConfig.enabled ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  stretchConfig.enabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div> */}

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-16">Eixo X:</span>
              <input
                type="range"
                min="0.3"
                max="3"
                step="0.1"
                value={stretchConfig.scaleX}
                onChange={(e) =>
                  handleStretchChange("scaleX", parseFloat(e.target.value))
                }
                className="flex-1 h-2 bg-gray-200 rounded-sm appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-sm font-medium w-12 text-right">
                {stretchConfig.scaleX.toFixed(1)}x
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-16">Eixo Y:</span>
              <input
                type="range"
                min="0.3"
                max="3"
                step="0.1"
                value={stretchConfig.scaleY}
                onChange={(e) =>
                  handleStretchChange("scaleY", parseFloat(e.target.value))
                }
                className="flex-1 h-2 bg-gray-200 rounded-sm appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-sm font-medium w-12 text-right">
                {stretchConfig.scaleY.toFixed(1)}x
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-sm p-3 text-sm">
            <div className="flex items-center gap-2 mb-2">
              <ZoomIn className="w-4 h-4 text-gray-500" />
              <span className="text-gray-500">Preview:</span>
            </div>
            <div className="flex justify-center">
              <canvas
                ref={stretchPreviewRef}
                className="border-2 border-dashed border-gray-300 rounded-sm"
                style={{
                  maxWidth: "100%",
                  maxHeight: "150px",
                  objectFit: "contain",
                }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">
              {stretchConfig.scaleX !== 1 || stretchConfig.scaleY !== 1
                ? `${Math.round(image.width * stretchConfig.scaleX)} x ${Math.round(image.height * stretchConfig.scaleY)} px`
                : `${image.width} x ${image.height} px`}
            </p>
          </div>

          <div className="border-t pt-3">
            <button
              onClick={() => setAdvancedStretch((prev) => !prev)}
              className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-700 transition-colors"
            >
              {advancedStretch ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              Ajuste avançado
            </button>

            {advancedStretch && (
              <div className="mt-3 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-500">Eixo X</span>
                    <input
                      type="number"
                      value={stretchConfig.scaleX}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        handleStretchChange(
                          "scaleX",
                          Math.max(0.1, Math.min(5, val)),
                        );
                      }}
                      step="0.01"
                      className="w-16 px-2 py-1 text-xs text-right border border-slate-200 rounded focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleStretchChange(
                          "scaleX",
                          Math.max(0.1, stretchConfig.scaleX - 0.05),
                        )
                      }
                      className="w-6 h-6 flex items-center justify-center text-slate-500 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="range"
                      min="0.1"
                      max="5"
                      step="0.01"
                      value={stretchConfig.scaleX}
                      onChange={(e) =>
                        handleStretchChange(
                          "scaleX",
                          parseFloat(e.target.value),
                        )
                      }
                      className="flex-1 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-blue-600"
                    />
                    <button
                      onClick={() =>
                        handleStretchChange(
                          "scaleX",
                          Math.min(5, stretchConfig.scaleX + 0.05),
                        )
                      }
                      className="w-6 h-6 flex items-center justify-center text-slate-500 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-500">Eixo Y</span>
                    <input
                      type="number"
                      value={stretchConfig.scaleY}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        handleStretchChange(
                          "scaleY",
                          Math.max(0.1, Math.min(5, val)),
                        );
                      }}
                      step="0.01"
                      className="w-16 px-2 py-1 text-xs text-right border border-slate-200 rounded focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleStretchChange(
                          "scaleY",
                          Math.max(0.1, stretchConfig.scaleY - 0.05),
                        )
                      }
                      className="w-6 h-6 flex items-center justify-center text-slate-500 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <input
                      type="range"
                      min="0.1"
                      max="5"
                      step="0.01"
                      value={stretchConfig.scaleY}
                      onChange={(e) =>
                        handleStretchChange(
                          "scaleY",
                          parseFloat(e.target.value),
                        )
                      }
                      className="flex-1 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-blue-600"
                    />
                    <button
                      onClick={() =>
                        handleStretchChange(
                          "scaleY",
                          Math.min(5, stretchConfig.scaleY + 0.05),
                        )
                      }
                      className="w-6 h-6 flex items-center justify-center text-slate-500 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
