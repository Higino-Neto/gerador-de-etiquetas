"use client";

import * as React from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function NumberInput({
  className,
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  ...props
}: NumberInputProps) {
  const handleIncrement = () => {
    const newValue = Math.min(max, value + step);
    onChange(newValue);
  };

  const handleDecrement = () => {
    const newValue = Math.max(min, value - step);
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "") {
      onChange(min);
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num)) {
      onChange(Math.min(max, Math.max(min, num)));
    }
  };

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={value <= min}
        className={cn(
          "h-9 px-2 rounded-l-sm border border-r-0 border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "flex items-center justify-center"
        )}
        aria-label="Decrease value"
      >
        <Minus className="w-4 h-4 text-gray-600" />
      </button>
      <input
        type="number"
        value={value}
        onChange={handleInputChange}
        className={cn(
          "w-full px-3 py-2 border border-gray-200 rounded-none text-sm text-center",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
          "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          className
        )}
        min={min}
        max={max}
        step={step}
        {...props}
      />
      <button
        type="button"
        onClick={handleIncrement}
        disabled={value >= max}
        className={cn(
          "h-9 px-2 rounded-r-sm border border-l-0 border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "flex items-center justify-center"
        )}
        aria-label="Increase value"
      >
        <Plus className="w-4 h-4 text-gray-600" />
      </button>
    </div>
  );
}
