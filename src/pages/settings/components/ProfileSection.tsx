import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { updateUserProfile } from '../api';
import toast from 'react-hot-toast';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface UserProfile {
  id: number;
  username?: string;
  email?: string;
  nombre?: string;
  telefono?: string;
  phoneCountryCode?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  birthdate?: string;
  country?: string;
}

interface ProfileSectionProps {
  userData: UserProfile | null;
  refreshUserData: () => Promise<void>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const genderOptions = [
  { value: 'male', label: 'Masculino' },
  { value: 'female', label: 'Femenino' },
  { value: 'other', label: 'Otro' },
  { value: 'prefer_not_to_say', label: 'Prefiero no decirlo' },
];

const ProfileSection: React.FC<ProfileSectionProps> = ({ userData, refreshUserData, loading, setLoading }) => {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    nombre: userData?.nombre || '',
    telefono: userData?.telefono || '',
    phoneCountryCode: userData?.phoneCountryCode || 'co',
    gender: userData?.gender || '',
    birthdate: userData?.birthdate || '',
    country: userData?.country || 'co',
  });
  
  // Estado para el número de teléfono completo (incluyendo código de país)
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    // Actualizar formData cuando userData cambie
    const country = userData?.country || 'co';
    setFormData(prev => ({
      ...prev,
      nombre: userData?.nombre || '',
      telefono: userData?.telefono || '',
      phoneCountryCode: userData?.phoneCountryCode || country,
      gender: userData?.gender || '',
      birthdate: userData?.birthdate || '',
      country: country,
    }));
    
    // Inicializar el número de teléfono con el código de país actual
    if (userData?.telefono) {
      const phoneWithoutCountryCode = userData.telefono.replace(/^\+?\d+/, '');
      setPhoneNumber(`+${getCountryPhoneCode(country)}${phoneWithoutCountryCode}`);
    } else {
      setPhoneNumber(`+${getCountryPhoneCode(country)}`);
    }
  }, [userData]);
  
  // Obtener el código de teléfono para un país específico
  const getCountryPhoneCode = (countryCode: string): string => {
    const phoneCodes: {[key: string]: string} = {
      'co': '57',   // Colombia
      'mx': '52',   // México
      'ar': '54',   // Argentina
      'pe': '51',   // Perú
      'cl': '56',   // Chile
      'es': '34',   // España
      'us': '1',    // Estados Unidos
    };
    return phoneCodes[countryCode.toLowerCase()] || '57'; // Por defecto Colombia
  };
  
  // Obtener el código de país a partir del código de teléfono
  const getCountryFromPhoneCode = (phoneCode: string): string => {
    const countryMap: {[key: string]: string} = {
      '57': 'co',  // Colombia
      '52': 'mx',  // México
      '54': 'ar',  // Argentina
      '51': 'pe',  // Perú
      '56': 'cl',  // Chile
      '34': 'es',  // España
      '1': 'us',   // Estados Unidos
    };
    return countryMap[phoneCode] || 'co'; // Por defecto Colombia
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (value: string, country: any) => {
    // Extraer solo el número sin el código de país
    const phoneNumberWithoutCode = value.replace(`+${country.dialCode}`, '').trim();
    
    // Actualizar el estado del formulario con el nuevo país y número
    setFormData(prev => ({
      ...prev,
      country: country.countryCode,
      phoneCountryCode: country.countryCode,
      telefono: phoneNumberWithoutCode
    }));
    
    // Actualizar el estado del número de teléfono completo
    setPhoneNumber(value);
  };
  
  const handleCountryChange = (country: any) => {
    const countryCode = country.countryCode;
    // Actualizar el país en el formulario
    setFormData(prev => ({
      ...prev,
      country: countryCode,
      phoneCountryCode: countryCode
    }));
    
    // Actualizar el número de teléfono con el nuevo código de país
    const currentPhone = formData.telefono || '';
    const phoneCode = getCountryPhoneCode(countryCode);
    setPhoneNumber(`+${phoneCode}${currentPhone}`);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      toast.error('El nombre es obligatorio.');
      return;
    }

    // Preparar datos para enviar (solo campos modificados)
    const updatedData: { [key: string]: any } = {};
    if (formData.nombre !== (userData?.nombre || '')) {
      updatedData.nombre = formData.nombre;
    }
    if (formData.telefono !== (userData?.telefono || '')) {
      updatedData.telefono = formData.telefono;
    }
    if (formData.gender !== (userData?.gender || '')) {
      updatedData.gender = formData.gender;
    }
    if (formData.birthdate !== (userData?.birthdate || '')) {
      updatedData.birthdate = formData.birthdate;
    }
    if (formData.country !== (userData?.country || '')) {
      updatedData.country = formData.country;
    }

    // Si no hay cambios, no enviar solicitud
    if (Object.keys(updatedData).length === 0) {
      toast.success('No hay cambios para guardar.');
      setEditMode(false);
      return;
    }

    setLoading(true);
    try {
      await updateUserProfile(updatedData);
      await refreshUserData();
      setEditMode(false);
      toast.success('Perfil actualizado con éxito.');
    } catch (error: any) {
      toast.error(error.message || 'Error al actualizar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  const genderLabel = genderOptions.find((opt) => opt.value === userData?.gender)?.label || 'No especificado';

  return (
    <div>
      {editMode ? (
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre *
            </label>
            <input
              id="profile-name"
              name="nombre"
              type="text"
              value={formData.nombre}
              onChange={handleInputChange}
              className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              disabled={loading}
              required
            />
          </div>
          <div>
            <label htmlFor="profile-tel" className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono (Opcional)
            </label>
            <PhoneInput
              country={formData.country || 'co'}
              value={phoneNumber}
              onChange={handlePhoneChange}
              onlyCountries={['co', 'mx', 'ar', 'pe', 'cl', 'es', 'us']}
              countryCodeEditable={false}
              containerClass="w-full"
              inputClass="!w-full !py-2.5 !pr-4 !pl-[52px] !rounded-lg !text-base !border !border-gray-300 focus:!border-blue-500 focus:!ring-blue-200 focus:!ring-2 !outline-none !transition !duration-200 !shadow-sm"
              buttonClass="!bg-gray-50 !border !border-gray-300 !border-r-0 !rounded-l-lg hover:!bg-gray-100"
              dropdownClass="!rounded-md !shadow-lg !border !border-gray-200"
              searchClass="!p-2 !rounded-md !border-gray-200"
              inputProps={{
                id: 'profile-tel',
                name: 'telefono',
                disabled: loading,
                className: 'w-full',
              }}
              disableSearchIcon={true}
              disableDropdown={false}
              preferredCountries={['co', 'mx', 'ar', 'pe', 'cl', 'es', 'us']}
              onKeyDown={(e) => {
                // Manejar el evento onCountryChange a través de onKeyDown
                if (e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
            />
          </div>
          <div>
            <label htmlFor="profile-gender" className="block text-sm font-medium text-gray-700 mb-1">
              Género (Opcional)
            </label>
            <select
              id="profile-gender"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              disabled={loading}
            >
              <option value="">Selecciona una opción</option>
              {genderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="profile-birthdate" className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de Nacimiento (Opcional)
            </label>
            <input
              id="profile-birthdate"
              name="birthdate"
              type="date"
              value={formData.birthdate}
              onChange={handleInputChange}
              className="w-full p-3 rounded-lg border border-gray-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              disabled={loading}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors flex-1 order-1 sm:order-2"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setEditMode(false)}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex-1 order-2 sm:order-1"
              type="button"
              disabled={loading}
            >
              Cancelar
            </motion.button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
            <span className="text-sm text-gray-500">Nombre:</span>
            <span className="text-sm font-medium text-gray-800">{userData?.nombre || 'No especificado'}</span>
          </div>
          <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
            <span className="text-sm text-gray-500">Email:</span>
            <span className="text-sm font-medium text-gray-800">{userData?.email || 'No especificado'}</span>
          </div>
          <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
            <span className="text-sm text-gray-500">Teléfono:</span>
            <span className="text-sm font-medium text-gray-800">{userData?.telefono || 'No especificado'}</span>
          </div>
          <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
            <span className="text-sm text-gray-500">Género:</span>
            <span className="text-sm font-medium text-gray-800">{genderLabel}</span>
          </div>
          <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
            <span className="text-sm text-gray-500">Fecha de Nacimiento:</span>
            <span className="text-sm font-medium text-gray-800">
              {userData?.birthdate ? new Date(userData.birthdate).toLocaleDateString('es-ES') : 'No especificado'}
            </span>
          </div>
          <div className="flex justify-between items-center bg-gray-50/80 p-3 rounded-lg border border-gray-100">
            <span className="text-sm text-gray-500">País:</span>
            <div className="flex items-center gap-2">
              {userData?.country && (
                <span className={`fi fi-${userData.country.toLowerCase()} w-5 h-5 rounded-sm`}></span>
              )}
              <span className="text-sm font-medium text-gray-800">
                {userData?.country ? userData.country.toUpperCase() : 'No especificado'}
              </span>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setEditMode(true)}
            className="mt-4 w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            Editar Información
          </motion.button>
        </div>
      )}
    </div>
  );
};

export default ProfileSection;