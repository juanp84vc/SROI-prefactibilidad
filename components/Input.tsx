import React from 'react';
import { Info } from 'lucide-react';

interface InputProps {
  label: string;
  type?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  prefix?: string;
  helpText?: string;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  type = "text", 
  value, 
  onChange, 
  placeholder, 
  prefix, 
  helpText 
}) => (
  <div className="mb-4 w-full">
    <div className="flex items-center justify-between mb-1.5">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      {helpText && (
        <div className="group relative">
          <Info size={14} className="text-gray-400 cursor-help hover:text-indigo-500 transition-colors" />
          <div className="absolute right-0 w-64 p-3 bg-gray-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 pointer-events-none bottom-full mb-2">
            {helpText}
            <div className="absolute bottom-0 right-1 transform translate-y-1/2 rotate-45 w-2 h-2 bg-gray-800"></div>
          </div>
        </div>
      )}
    </div>
    <div className="relative rounded-md shadow-sm group">
      {prefix && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-500 sm:text-sm font-medium">{prefix}</span>
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        className={`block w-full ${prefix ? 'pl-8' : 'pl-3'} pr-3 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all outline-none hover:border-indigo-300`}
        placeholder={placeholder}
      />
    </div>
  </div>
);