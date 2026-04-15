import React from 'react';

interface Option { id: number; name: string; }

interface CheckboxGroupProps {
  label: string;
  name: string;
  options: Option[];
  selectedValues: string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = React.memo(({ label, name, options, selectedValues, onChange, error, required }) => (
  <fieldset className="space-y-2">
    <legend className="text-sm font-medium text-gray-700">{label} {required && <span className="text-red-500">*</span>}</legend>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {options.map((option) => (
        <div key={`${name}-${option.id}`} className="flex items-center">
          <input id={`${name}-${option.id}`} name={name} type="checkbox" value={option.id} checked={(selectedValues || []).includes(option.id.toString())} onChange={onChange} className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500" />
          <label htmlFor={`${name}-${option.id}`} className="ml-2 block text-sm text-gray-700">{option.name}</label>
        </div>
      ))}
    </div>
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </fieldset>
));

export default CheckboxGroup;
