import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { login, enviarTokenAlBackend, acceptInvitation } from '../../../services/api';
import { moderateImage, compressImage } from '../utils/imageUtils';
import { AuthState } from '../types';

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    step: 1,
    isRegistering: false,
    isResettingPassword: false,
    isGoogleNewUser: false,
    loading: false,
    moderationLoading: false,
    showPassword: false,
    nombre: '',
    telefono: '',
    phoneCountryCode: '',
    email: '',
    password: '',
    birthdate: null,
    gender: '',
    profilePic: null,
    profilePicPreview: null,
  });

  const navigate = useNavigate();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const invitationToken = queryParams.get('token');
  const inviteCode = queryParams.get('invite_code');

  useEffect(() => {
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    if (invitationToken) toast('Invitación a terapia detectada.', { icon: '📩' });
    if (inviteCode) toast('¡Invitado por un amigo!', { icon: '🎁' });
  }, [invitationToken, inviteCode]);

  const checkUserStatusAndRedirect = useCallback(async (token: string) => {
    try {
      const { data } = await enviarTokenAlBackend({ token });
      if (data.is_psychologist) {
        toast.error('Acceso denegado: Usa el inicio de sesión para psicólogas.');
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        navigate('/auth');
        return;
      }
      navigate(data.is_new_user ? '/setup' : '/dashboard');
    } catch (error) {
      toast.error('Error verificando usuario');
      navigate('/auth');
    }
  }, [navigate]);

  const handleResetPasswordRequest = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // TODO: Desactiva temporalmente reCAPTCHA para desarrollo
    const recaptchaToken = 'dummy-token-dev';
    
    // if (!executeRecaptcha) {
    //   toast.error('reCAPTCHA no está listo.');
    //   return;
    // }
    // let recaptchaToken;
    // try {
    //   recaptchaToken = await executeRecaptcha('password_reset');
    // } catch (error) {
    //   toast.error('Error en reCAPTCHA.');
    //   return;
    // }
    // if (!recaptchaToken) {
    //   toast.error('Fallo en la verificación de reCAPTCHA.');
    //   return;
    // }
    if (!state.email) {
      toast.error('Por favor, ingresa tu correo.');
      return;
    }
    setState((prev) => ({ ...prev, loading: true }));
    try {
      await api.post('/api/emails/password-reset/request/', {
        email: state.email.trim().toLowerCase(),
        recaptcha_response: recaptchaToken,
      });
      toast.success('Revisa tu correo para restablecer tu contraseña.');
      setState((prev) => ({ ...prev, email: '' }));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al enviar el correo.');
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [state.email, executeRecaptcha]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setState((prev) => ({ ...prev, profilePic: null, profilePicPreview: null }));
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagen muy grande (máx 5MB).');
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Archivo no es imagen.');
      return;
    }
    const isSafe = await moderateImage(file);
    if (!isSafe) {
      e.target.value = '';
      return;
    }
    try {
      const compressedFile = await compressImage(file);
      setState((prev) => ({
        ...prev,
        profilePic: compressedFile,
        profilePicPreview: URL.createObjectURL(compressedFile),
      }));
    } catch (error) {
      toast.error('Error al procesar la imagen.');
      e.target.value = '';
    }
  }, []);

  const handleAuth = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!executeRecaptcha) {
      toast.error('reCAPTCHA no listo.');
      return;
    }
    const action = state.isRegistering
      ? state.step === 1
        ? 'register_step1'
        : 'register_final'
      : 'login';
    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha(action);
    } catch (error) {
      toast.error('Error reCAPTCHA.');
      return;
    }
    if (!recaptchaToken) {
      toast.error('Fallo verificación reCAPTCHA.');
      return;
    }

    if (state.isRegistering) {
      if (state.step === 1) {
        if (!state.nombre || !state.telefono || !state.birthdate || !state.gender) {
          toast.error('Completa nombre, teléfono, fecha y género.');
          return;
        }
        if (state.telefono.length < 8) {
          toast.error('Teléfono inválido.');
          return;
        }
        const today = new Date();
        const minBirthDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
        if (state.birthdate > minBirthDate) {
          toast.error('Debes tener al menos 16 años.');
          return;
        }
        if (!state.phoneCountryCode) {
          toast.error('Selecciona país del teléfono.');
          return;
        }
        setState((prev) => ({ ...prev, step: 2 }));
      } else if (state.step === 2) {
        if (!state.email || !state.password) {
          toast.error('Ingresa correo y contraseña.');
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(state.email)) {
          toast.error('Correo inválido.');
          return;
        }
        if (state.password.length < 8) {
          toast.error('Contraseña: mín 8 caracteres.');
          return;
        }
        setState((prev) => ({ ...prev, loading: true }));
        try {
          const formData = new FormData();
          formData.append('nombre', state.nombre.trim());
          formData.append('telefono', state.telefono);
          formData.append('email', state.email.trim().toLowerCase());
          formData.append('password', state.password);
          formData.append('birthdate', state.birthdate?.toISOString().split('T')[0] || '');
          formData.append('country', state.phoneCountryCode);
          formData.append('gender', state.gender);
          formData.append('recaptcha_response', recaptchaToken);
          if (invitationToken) formData.append('token', invitationToken);
          if (state.profilePic) {
            formData.append('profile_pic', state.profilePic, `profile_${Date.now()}.jpg`);
          }

          const response = await api.post('/api/register/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          localStorage.setItem('authToken', response.data.access);
          localStorage.setItem('refreshToken', response.data.refresh);
          let successMessage = '¡Registro exitoso!';
          if (state.profilePic) successMessage += ' Foto subida.';
          if (inviteCode) {
            try {
              await acceptInvitation(inviteCode);
              successMessage += ' ¡Amigo notificado!';
            } catch (e) {
              toast.error('Registro OK, error invitación.');
            }
          }
          toast.success(successMessage, { duration: 4000 });
          await checkUserStatusAndRedirect(response.data.access);
        } catch (error) {
          const errors = error.response?.data;
          let errorMessage = 'Error en el registro.';
          if (typeof errors === 'object' && errors !== null) {
            errorMessage = Object.entries(errors)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
              .join(' ');
          } else if (typeof errors === 'string') {
            errorMessage = errors;
          }
          toast.error(errorMessage, { duration: 5000 });
        } finally {
          setState((prev) => ({ ...prev, loading: false }));
        }
      }
    } else {
      if (!state.email || !state.password) {
        toast.error('Ingresa correo y contraseña.');
        return;
      }
      setState((prev) => ({ ...prev, loading: true }));
      try {
        const response = await login(state.email.trim().toLowerCase(), state.password);
        localStorage.setItem('authToken', response.access);
        localStorage.setItem('refreshToken', response.refresh);
        toast.success('Inicio de sesión exitoso');
        await checkUserStatusAndRedirect(response.access);
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Credenciales incorrectas.');
      } finally {
        setState((prev) => ({ ...prev, loading: false }));
      }
    }
  }, [state, executeRecaptcha, invitationToken, inviteCode, checkUserStatusAndRedirect]);

  const handleGoogleSuccess = useCallback(async (credentialResponse: any) => {
    if (!executeRecaptcha) {
      toast.error('reCAPTCHA no listo.');
      return;
    }
    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha('google_login');
    } catch (error) {
      toast.error('Error reCAPTCHA.');
      return;
    }
    if (!recaptchaToken) {
      toast.error('Fallo verificación reCAPTCHA.');
      return;
    }
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const response = await api.post('/api/google-login/', {
        token: credentialResponse.credential,
        recaptcha_response: recaptchaToken,
        token_invitacion: invitationToken,
      });
      localStorage.setItem('authToken', response.data.access);
      localStorage.setItem('refreshToken', response.data.refresh);
      let successMessage = 'Login con Google exitoso';
      if (response.data.is_psychologist) {
        toast.error('Acceso denegado: Usa el inicio de sesión para psicólogas.');
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        navigate('/auth');
        return;
      }
      if (inviteCode && response.data.is_new_user) {
        try {
          await acceptInvitation(inviteCode);
          successMessage += '. ¡Amigo notificado!';
        } catch (e) {
          toast.error('Login OK, error invitación.');
        }
      }
      toast.success(successMessage);
      if (response.data.is_new_user) {
        setState((prev) => ({ ...prev, isGoogleNewUser: true }));
      } else {
        await checkUserStatusAndRedirect(response.data.access);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error login Google.');
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [executeRecaptcha, invitationToken, inviteCode, navigate, checkUserStatusAndRedirect]);

  const handleGoogleNewUserSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.telefono || !state.gender) {
      toast.error('Teléfono y género son obligatorios.');
      return;
    }
    if (state.telefono.length < 8) {
      toast.error('Teléfono inválido.');
      return;
    }
    setState((prev) => ({ ...prev, loading: true }));
    try {
      await api.post(
        '/api/update-profile/',
        { telefono: state.telefono, gender: state.gender },
        { headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` } }
      );
      toast.success('Perfil actualizado.');
      const token = localStorage.getItem('authToken');
      if (token) {
        await checkUserStatusAndRedirect(token);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al actualizar perfil.');
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [state.telefono, state.gender, checkUserStatusAndRedirect]);

  const handleGoogleError = useCallback(() => {
    toast.error('Error con Google Login.');
    setState((prev) => ({ ...prev, loading: false }));
  }, []);

  const handleBack = useCallback(() => {
    setState((prev) => ({
      ...prev,
      step: prev.step > 1 ? prev.step - 1 : prev.step,
      isRegistering: prev.step > 1 ? prev.isRegistering : false,
    }));
  }, []);

  return {
    state,
    setState,
    handleAuth,
    handleResetPasswordRequest,
    handleFileChange,
    handleGoogleSuccess,
    handleGoogleNewUserSubmit,
    handleGoogleError,
    handleBack,
    invitationToken,
    inviteCode,
  };
};