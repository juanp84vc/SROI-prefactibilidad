import React from 'react';
import { Info } from 'lucide-react';
import { SelectOption } from '../types';

interface SliderSelectProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  options: SelectOption[];
  helpText?: string;
}

export const SliderSelect: React.FC<SliderSelectProps> = ({ 
  label, 
  value, 
  onChange, 
  options, 
  helpText 
}) => (
  <div className="mb-6">
    <div className="flex items-center justify-between mb-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {helpText && (
        <div className="group relative">
          <Info size={14} className="text-indigo-400 cursor-help" />
          <div className="absolute right-0 w-64 p-3 bg-indigo-900 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none bottom-full mb-2">
            {helpText}
            <div className="absolute bottom-0 right-1 transform translate-y-1/2 rotate-45 w-2 h-2 bg-indigo-900"></div>
          </div>
        </div>
      )}
    </div>
    <div className="grid grid-cols-3 gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`
            p-2 text-xs rounded-lg border transition-all duration-200 flex flex-col items-center text-center gap-1 h-full justify-center
            ${value === option.value 
              ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500 shadow-sm' 
              : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300'}
          `}
        >
          <span className="font-bold text-lg">{option.label}</span>
          <span className="opacity-75 leading-tight line-clamp-2">{option.desc}</span>
        </button>
      ))}
    </div>
  </div>
);