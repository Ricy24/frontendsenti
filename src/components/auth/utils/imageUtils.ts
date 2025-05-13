import axios from 'axios';
import imageCompression from 'browser-image-compression';
import toast from 'react-hot-toast';

const VITE_SIGHTENGINE_USER = import.meta.env.VITE_SIGHTENGINE_USER;
const VITE_SIGHTENGINE_SECRET = import.meta.env.VITE_SIGHTENGINE_SECRET;
const sightengineConfigured = VITE_SIGHTENGINE_USER && VITE_SIGHTENGINE_SECRET;

export const moderateImage = async (file: File): Promise<boolean> => {
  if (!sightengineConfigured) return true;
  const formData = new FormData();
  formData.append('media', file);
  formData.append('models', 'nudity-2.0,wad,offensive');
  formData.append('api_user', VITE_SIGHTENGINE_USER);
  formData.append('api_secret', VITE_SIGHTENGINE_SECRET);
  try {
    const { data } = await axios.post('https://api.sightengine.com/1.0/check.json', formData);
    if (data.status !== 'success') throw new Error(data.error?.message || 'Error API Sightengine');
    const isNude = data.nudity?.sexual_activity > 0.5 || data.nudity?.suggestive > 0.5 || data.nudity?.revealing > 0.5;
    const hasWeapon = (data.weapon || 0) > 0.6;
    const isOffensive = (data.offensive?.prob || 0) > 0.6;
    if (isNude || hasWeapon || isOffensive) {
      const reason = isNude ? 'Posible desnudez detectada.' : hasWeapon ? 'Posible arma detectada.' : 'Contenido ofensivo detectado.';
      toast.error(`🚫 ${reason} Imagen no permitida.`, { duration: 4000 });
      return false;
    }
    return true;
  } catch (error) {
    toast.error(`Error al verificar imagen: ${error.message || 'Inténtalo'}`);
    return false;
  }
};

export const compressImage = async (file: File): Promise<File> => {
  const options = { maxSizeMB: 0.2, maxWidthOrHeight: 250, useWebWorker: true };
  try {
    return await imageCompression(file, options);
  } catch (error) {
    throw new Error('No se pudo comprimir la imagen.');
  }
};