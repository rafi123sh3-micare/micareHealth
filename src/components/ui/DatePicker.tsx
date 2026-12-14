'use client';

import React from 'react';
import { Calendar } from 'lucide-react';

interface DatePickerProps {
  value?: string;
  onChange: (date: string) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
  disabled?: boolean;
}

function toISODate(d?: Date): string | undefined {
  if (!d) return undefined;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function DatePickerComponent({
  value,
  onChange,
  placeholder,
  minDate,
  maxDate,
  className,
  disabled = false,
}: DatePickerProps) {
  return (
    <div className="relative">
      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type="date"
        value={value || ''}
        min={toISODate(minDate)}
        max={toISODate(maxDate)}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`
          w-full pl-10 pr-4 py-3 rounded-xl border bg-white text-slate-900
          border-slate-300 hover:border-slate-400
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          transition-all duration-200
          placeholder:text-slate-400
          disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
          ${className || ''}
        `}
      />
    </div>
  );
}