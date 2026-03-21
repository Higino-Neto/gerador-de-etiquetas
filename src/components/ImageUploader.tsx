'use client';

import React, { useCallback } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { ImageData } from '@/types';

interface ImageUploaderProps {
  onImageSelect: (image: ImageData) => void;
  currentImage: ImageData | null;
}

export default function ImageUploader({ onImageSelect, currentImage }: ImageUploaderProps) {
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, [onImageSelect]);

  return (
    <div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-6 transition-all hover:border-blue-400">
      <label className="flex flex-col items-center justify-center cursor-pointer">
        <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-4">
          {currentImage ? (
            <ImageIcon className="w-8 h-8 text-blue-500" />
          ) : (
            <Upload className="w-8 h-8 text-blue-500" />
          )}
        </div>
        
        {currentImage ? (
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700 mb-2">{currentImage.file.name}</p>
            <p className="text-xs text-gray-500 mb-3">
              {currentImage.width} x {currentImage.height} px
            </p>
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
              Click para trocar
            </span>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-gray-700 mb-1">
              Clique para fazer upload
            </p>
            <p className="text-xs text-gray-500">
              PNG, JPG ou WEBP
            </p>
          </>
        )}
        
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
      
      {currentImage && (
        <div className="mt-4 flex justify-center">
          <img
            src={currentImage.url}
            alt="Preview"
            className="max-h-32 max-w-full object-contain rounded-lg border border-gray-200"
          />
        </div>
      )}
    </div>
  );
}
