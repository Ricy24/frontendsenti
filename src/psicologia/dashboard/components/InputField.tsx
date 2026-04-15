import React from 'react';

interface InputFieldProps {
  id: string;
  name?: string;
  label: string;
  value: any;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ElementType;
  error?: string;
  required?: boolean;
  type?: string;
  [key: string]: any;
}

const InputField: React.FC<InputFieldProps> = React.memo(({ id, label, error, icon: Icon, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative rounded-md shadow-sm">
      {Icon && <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center"><Icon className="h-5 w-5 text-gray-400" aria-hidden="true" /></div>}
      <input id={id} {...props} className={`block w-full rounded-md border-gray-300 ${Icon ? 'pl-10' : 'pl-3'} pr-3 py-2 focus:border-teal-500 focus:ring-teal-500 sm:text-sm ${error ? 'border-red-500' : ''}`} />
    </div>
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
));

export default InputField;
