'use client';

import React, { useCallback, useState, useRef } from 'react';
import { Upload, FileImage } from 'lucide-react';
import { ImageData } from '@/types';

interface ImageUploaderProps {
  onImageSelect: (image: ImageData) => void;
  currentImage: ImageData | null;
}

export default function ImageUploader({ onImageSelect, currentImage }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        onImageSelect({
          file,
          url: event.target?.result as string,
          width: img.width,
          height: img.height,
          aspectRatio,
          crop: { enabled: false, x: 0, y: 0, width: img.width, height: img.height },
          stretch: { enabled: false, scaleX: 1, scaleY: 1 },
        });
        setIsLoading(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, [onImageSelect]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  if (currentImage) {
    return (
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          group relative cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200
          ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-primary-400'}
          ${isLoading ? 'pointer-events-none opacity-50' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="aspect-video bg-slate-50 rounded-lg overflow-hidden">
          <img
            src={currentImage.url}
            alt="Preview"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-all duration-200 flex items-center justify-center rounded-lg">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center">
            <Upload className="w-6 h-6 text-white mx-auto mb-1" />
            <span className="text-xs text-white font-medium">Trocar imagem</span>
          </div>
        </div>

        {isDragging && (
          <div className="absolute inset-0 bg-primary-50/90 flex items-center justify-center rounded-lg">
            <div className="text-center">
              <FileImage className="w-8 h-8 text-primary-500 mx-auto mb-1" />
              <span className="text-sm font-medium text-primary-700">Solte aqui</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200
        ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-primary-400 hover:bg-slate-50'}
        ${isLoading ? 'pointer-events-none opacity-50' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="py-12 flex flex-col items-center justify-center text-center">
        <div className={`
          w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors
          ${isDragging ? 'bg-primary-100' : 'bg-slate-100'}
        `}>
          {isDragging ? (
            <FileImage className="w-6 h-6 text-primary-500" />
          ) : (
            <Upload className="w-6 h-6 text-slate-400" />
          )}
        </div>
        
        <p className="text-sm font-medium text-slate-700 mb-1">
          {isDragging ? 'Solte para carregar' : 'Arraste ou clique'}
        </p>
        <p className="text-xs text-slate-500">
          PNG, JPG, WEBP
        </p>
      </div>
    </div>
  );
}
