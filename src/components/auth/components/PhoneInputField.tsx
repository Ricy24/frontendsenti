import React from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface PhoneInputFieldProps {
  value: string;
  onChange: (phone: string, countryData: any) => void;
  required?: boolean;
}

const allowedCountriesPhone = ['co', 'mx', 'ar', 'pe', 'cl'];

const PhoneInputField: React.FC<PhoneInputFieldProps> = ({ value, onChange, required }) => (
  <div className="relative">
    <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-1.5">
      Teléfono<span className="text-red-500">{required ? '*' : ''}</span>
    </label>
    <PhoneInput
      country={'co'}
      value={value}
      onChange={onChange}
      onlyCountries={allowedCountriesPhone}
      countryCodeEditable={false}
      containerClass="w-full"
      inputClass="form-input !w-full !py-2.5 !pr-4 !pl-[52px] !rounded-lg !text-base !border !border-gray-300 focus:!border-blue-500 focus:!ring-blue-200 focus:!ring-2 !outline-none !transition !duration-200 !shadow-sm"
      buttonClass="!bg-gray-50 !border !border-gray-300 !border-r-0 !rounded-l-lg hover:!bg-gray-100"
      dropdownClass="!rounded-md !shadow-lg !border !border-gray-200"
      searchClass="!p-2 !rounded-md !border-gray-200"
      placeholder="Tu número"
      inputProps={{ id: 'telefono', required, name: 'telefono', 'aria-label': 'Número de teléfono' }}
    />
  </div>
);

export default PhoneInputField;