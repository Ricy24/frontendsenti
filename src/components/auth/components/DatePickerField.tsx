import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar as CalendarIcon } from 'lucide-react';

interface DatePickerFieldProps {
  selected: Date | null;
  onChange: (date: Date | null) => void;
  required?: boolean;
}

const DatePickerField: React.FC<DatePickerFieldProps> = ({ selected, onChange, required }) => (
  <div className="relative">
    <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700 mb-1.5">
      Fecha de nacimiento<span className="text-red-500">{required ? '*' : ''}</span>
    </label>
    <div className="relative">
      <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10" />
      <DatePicker
        id="birthdate"
        selected={selected}
        onChange={onChange}
        locale="es"
        dateFormat="dd 'de' MMMM 'de' yyyy"
        className="form-input w-full py-2.5 pl-10 pr-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition duration-200 bg-white shadow-sm"
        placeholderText="Selecciona tu fecha"
        maxDate={new Date(new Date().setFullYear(new Date().getFullYear() - 16))}
        minDate={new Date(new Date().setFullYear(new Date(). tundra.getFullYear() - 100))}
        showYearDropdown
        showMonthDropdown
        dropdownMode="select"
        scrollableYearDropdown
        yearDropdownItemNumber={80}
        required={required}
        aria-label="Fecha de nacimiento"
        autoComplete="bday"
        popperPlacement="bottom-start"
        calendarClassName="rounded-md shadow-lg border border-gray-200 bg-white"
        dayClassName={() => "hover:bg-blue-100 rounded-full"}
        todayButton="Hoy"
      />
    </div>
  </div>
);

export default DatePickerField;