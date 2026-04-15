import React, { useRef, ChangeEvent } from 'react';
import { X, Upload, Trash2 } from 'lucide-react';
import { 
  updatePsychologistProfile, 
  UserData, 
  ProfileData, 
  IdNameItem 
} from './api/psychologistApi';
import { toast } from 'react-toastify';



interface EditPsychologistProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserData;
  profile: ProfileData;
  specialties: { id: number; name: string }[];
  languages: { id: number; name: string }[];
  onProfileUpdated: (updatedUser: UserData, updatedProfile: ProfileData) => void;
}

const EditPsychologistProfileModal: React.FC<EditPsychologistProfileModalProps> = ({
  isOpen,
  onClose,
  user: userData,
  profile,
  specialties,
  languages,
  onProfileUpdated,
}) => {
  const [loading, setLoading] = React.useState(false);
    // Initialize with empty values if userData is not available yet
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = React.useState(() => ({
    nombre: userData?.nombre || '',
    email: userData?.email || '',
    telefono: userData?.telefono || '',
    country: userData?.country || '',
    gender: userData?.gender || '',
    profile_pic: userData?.profile_pic || null,
    bio: profile?.bio || '',
    years_experience: profile?.years_experience?.toString() || '0',
    therapeutic_approach: profile?.therapeutic_approach || '',
    offers_free_30min_session: profile?.offers_free_30min_session || false,
    specialties: profile?.specialties || [],
    languages: profile?.languages || [],
  }));
  
  const [selectedSpecialties, setSelectedSpecialties] = React.useState<number[]>(
    profile?.specialties?.map((s: IdNameItem) => s.id) || []
  );
  const [selectedLanguages, setSelectedLanguages] = React.useState<number[]>(
    profile?.languages?.map((l: IdNameItem) => l.id) || []
  );
  const [profilePicFile, setProfilePicFile] = React.useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = React.useState<string | null>(
    userData?.profile_pic || null
  );

  // Handle file selection
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle profile picture removal
  const handleRemoveProfilePic = async () => {
    try {
      // Create a special flag in the user data to indicate profile pic removal
      const response = await updatePsychologistProfile(
        { remove_profile_pic: true },
        {},
        null
      );
      setProfilePicFile(null);
      setProfilePicPreview(null);
      setFormData(prev => ({
        ...prev,
        profile_pic: null
      }));
      onProfileUpdated(response.user, response.profile);
      toast.success('Foto de perfil eliminada correctamente');
    } catch (error) {
      console.error('Error removing profile picture:', error);
      toast.error('Error al eliminar la foto de perfil');
    }
  };

  // Handle specialty selection
  const handleSpecialtyChange = (specialtyId: number) => {
    setSelectedSpecialties(prev => 
      prev.includes(specialtyId)
        ? prev.filter(id => id !== specialtyId)
        : [...prev, specialtyId]
    );
  };

  // Handle language selection
  const handleLanguageChange = (languageId: number) => {
    setSelectedLanguages(prev => 
      prev.includes(languageId)
        ? prev.filter(id => id !== languageId)
        : [...prev, languageId]
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Datos del usuario (van en el primer parámetro)
      // Asegura que los campos se envían como espera el backend
      const updatedUserData: any = {};
      if (formData.nombre !== undefined) updatedUserData.nombre = formData.nombre;
      if (formData.email !== undefined) updatedUserData.email = formData.email;
      if (formData.telefono !== undefined) updatedUserData.telefono = formData.telefono;
      if (formData.country !== undefined) updatedUserData.country = formData.country;
      if (formData.gender !== undefined) updatedUserData.gender = formData.gender;

      // Datos del perfil (van en el segundo parámetro, como FormData)
      const profileFormData = new FormData();
      profileFormData.append('bio', formData.bio ?? '');
      profileFormData.append('years_experience', (parseInt(formData.years_experience) || 0).toString());
      profileFormData.append('therapeutic_approach', formData.therapeutic_approach ?? '');
      profileFormData.append('offers_free_30min_session', formData.offers_free_30min_session ? 'true' : 'false');

      selectedSpecialties.forEach(id => {
        if (id != null) {
          profileFormData.append('specialties', id.toString());
        }
      });
      selectedLanguages.forEach(id => {
        if (id != null) {
          profileFormData.append('languages', id.toString());
        }
      });

      // Llama a la API correctamente
      const response = await updatePsychologistProfile(
        updatedUserData,
        profileFormData,
        profilePicFile
      );

      // Actualiza el estado en el padre
      onProfileUpdated(response.user ?? response.profile, response.profile);

      toast.success('Perfil actualizado correctamente', {
        position: 'top-right',
        autoClose: 3000,
      });
      onClose();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error al actualizar el perfil', {
        position: 'top-right',
        autoClose: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    // Handle checkbox inputs
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      // Para teléfono, normaliza el valor (puedes agregar validación si lo deseas)
      if (name === 'telefono') {
        setFormData(prev => ({
          ...prev,
          telefono: value
        }));
      } else if (name === 'nombre') {
        setFormData(prev => ({
          ...prev,
          nombre: value
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold mb-6">Editar Perfil</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Picture Upload */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative w-32 h-32 mb-4">
              <img
                src={profilePicPreview || '/default-avatar.png'}
                alt="Profile"
                className="w-full h-full rounded-full object-cover border-2 border-gray-200"
              />
              {(profilePicPreview || profilePicFile) && (
                <button
                  type="button"
                  onClick={handleRemoveProfilePic}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  title="Eliminar foto"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-600 rounded-md hover:bg-blue-200 transition-colors"
            >
              <Upload size={16} />
              {profilePicFile ? 'Cambiar foto' : 'Subir foto'}
            </button>
            <p className="text-xs text-gray-500 mt-2">Formatos: JPG, PNG. Máx. 5MB</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teléfono
            </label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              País
            </label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Género
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Seleccionar...</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
              <option value="O">Otro</option>
              <option value="P">Prefiero no decirlo</option>
            </select>
          </div>
          
          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Biografía
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange as any}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Cuéntales a tus pacientes sobre ti y tu enfoque terapéutico"
            />
          </div>

          {/* Experience */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Años de experiencia
            </label>
            <input
              type="number"
              name="years_experience"
              value={formData.years_experience}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          {/* Therapeutic Approach */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enfoque terapéutico
            </label>
            <input
              type="text"
              name="therapeutic_approach"
              value={formData.therapeutic_approach}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Ej: Cognitivo-conductual, Psicoanálisis, etc."
            />
          </div>

          {/* Specialties */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Especialidades
            </label>
            <div className="grid grid-cols-2 gap-2">
              {specialties?.filter(s => s && s.id).map(specialty => (
                <div key={`specialty-${specialty.id}`} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedSpecialties.includes(specialty.id)}
                    onChange={() => handleSpecialtyChange(specialty.id)}
                    className="rounded text-blue-600"
                    id={`specialty-${specialty.id}`}
                  />
                  <label htmlFor={`specialty-${specialty.id}`} className="cursor-pointer">
                    {specialty.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Idiomas
            </label>
            <div className="grid grid-cols-2 gap-2">
              {languages?.filter(l => l && l.id).map(language => (
                <div key={`language-${language.id}`} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedLanguages.includes(language.id)}
                    onChange={() => handleLanguageChange(language.id)}
                    className="rounded text-blue-600"
                    id={`language-${language.id}`}
                  />
                  <label htmlFor={`language-${language.id}`} className="cursor-pointer">
                    {language.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Free Session */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="offers_free_30min_session"
              name="offers_free_30min_session"
              checked={formData.offers_free_30min_session}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                offers_free_30min_session: e.target.checked
              }))}
              className="h-4 w-4 text-blue-600 rounded"
            />
            <label htmlFor="offers_free_30min_session" className="ml-2 text-sm text-gray-700">
              Ofrecer sesión gratuita de 30 minutos
            </label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPsychologistProfileModal;