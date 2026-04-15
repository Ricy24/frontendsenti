import React from 'react';

interface TextareaFieldProps {
  id: string;
  label: string;
  value: any;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  error?: string;
  rows?: number;
  maxLength?: number;
  [key: string]: any;
}

const TextareaField: React.FC<TextareaFieldProps> = React.memo(({ id, label, error, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <textarea id={id} {...props} className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm ${error ? 'border-red-500' : ''}`} />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
));

export default TextareaField;
