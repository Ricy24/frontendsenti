import React, { memo, forwardRef } from 'react';
import { InputFieldProps } from '../types';

const InputField = memo(
  forwardRef<HTMLInputElement, InputFieldProps>(
    ({ id, label, type = 'text', value, onChange, placeholder, required, icon: Icon, error, children, className = '', ...props }, ref) => (
      <div className={`relative ${className}`}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
        <div className="relative">
          {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />}
          <input
            ref={ref}
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className={`form-input w-full py-2.5 rounded-lg text-base border ${
              error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
            } focus:ring-2 outline-none transition duration-200 bg-white shadow-sm ${Icon ? 'pl-10 pr-4' : 'px-4'}`}
            aria-label={label}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            {...props}
          />
          {children}
        </div>
        {error && <p id={`${id}-error`} className="text-xs text-red-600 mt-1">{error}</p>}
      </div>
    )
  )
);

InputField.displayName = 'InputField';
export default InputField;