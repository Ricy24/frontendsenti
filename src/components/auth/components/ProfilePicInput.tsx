import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Loader2 } from 'lucide-react';

interface ProfilePicInputProps {
  profilePic: File | null;
  profilePicPreview: string | null;
  moderationLoading: boolean;
  nombre: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

const ProfilePicInput: React.FC<ProfilePicInputProps> = ({
  profilePic,
  profilePicPreview,
  moderationLoading,
  nombre,
  onChange,
  onRemove,
}) => (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    transition={{ delay: 0.2, duration: 0.4 }}
    className="pt-4 border-t border-gray-200 mt-6"
  >
    <label className="block text-sm font-medium text-gray-700 mb-2">Foto de perfil (Opcional)</label>
    <div className="flex items-center gap-4">
      <motion.div
        className={`relative shrink-0 w-16 h-16 rounded-full border-2 ${
          profilePic ? 'border-blue-300 animate-pulse-border' : 'border-gray-300'
        } p-0.5 transition-colors`}
        whileHover={{ scale: 1.05 }}
      >
        <img
          src={
            profilePicPreview ||
            `https://ui-avatars.com/api/?name=${
              nombre ? encodeURIComponent(nombre) : '?'
            }&background=e0f2fe&color=0284c7&size=128&bold=true&rounded=true`
          }
          alt="Preview"
          className="w-full h-full rounded-full object-cover"
        />
        {moderationLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-full">
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          </div>
        )}
        <label
          htmlFor="profilePicInput"
          className={`absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-pointer ${
            moderationLoading ? 'opacity-50 cursor-not-allowed !bg-transparent' : ''
          }`}
        >
          {!moderationLoading && <Camera className="w-5 h-5 text-white" />}
        </label>
      </motion.div>
      <div className="flex-grow">
        <input
          id="profilePicInput"
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={onChange}
          className="hidden"
          aria-label="Seleccionar foto"
          disabled={moderationLoading}
        />
        <p className="text-xs text-gray-500">Sube una foto (Máx 5MB). Se revisará el contenido.</p>
        {profilePic && !moderationLoading && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs text-red-600 hover:underline mt-1"
          >
            Quitar foto
          </button>
        )}
      </div>
    </div>
  </motion.div>
);

export default ProfilePicInput;