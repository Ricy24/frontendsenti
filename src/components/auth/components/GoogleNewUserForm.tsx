import React from 'react';
import { motion } from 'framer-motion';
import PhoneInputField from './PhoneInputField';
import { Loader2 } from 'lucide-react';

interface GoogleNewUserFormProps {
  telefono: string;
  gender: string;
  loading: boolean;
  onPhoneChange: (phone: string, countryData: any) => void;
  onGenderChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const GoogleNewUserForm: React.FC<GoogleNewUserFormProps> = ({
  telefono,
  gender,
  loading,
  onPhoneChange,
  onGenderChange,
  onSubmit,
}) => (
  <motion.form
    key="google-new-user"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
    onSubmit={onSubmit}
    className="space-y-5"
  >
    <PhoneInputField value={telefono} onChange={onPhoneChange} required />
    <div className="relative">
      <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1.5">
        Género<span className="text-red-500">*</span>
      </label>
      <select
        id="gender"
        value={gender}
        onChange={onGenderChange}
        required
        className="form-input w-full py-2.5 px-4 rounded-lg text-base border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition duration-200 bg-white shadow-sm"
        aria-label="Género"
      >
        <option value="">Selecciona tu género</option>
        <option value="male">Masculino</option>
        <option value="female">Femenino</option>
        <option value="other">Otro</option>
        <option value="prefer_not_to_say">Prefiero no decirlo</option>
      </select>
    </div>
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      type="submit"
      disabled={loading}
      className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-lg text-base font-semibold flex items-center justify-center gap-2 shadow hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
      <span>{loading ? 'Guardando...' : 'Completar'}</span>
    </motion.button>
  </motion.form>
);

export default GoogleNewUserForm;