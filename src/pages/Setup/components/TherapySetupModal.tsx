// src/pages/Setup/components/TherapySetupModal.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Users, RefreshCw, ArrowLeft, ArrowRight, Check, Copy, Heart, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import { FamilyRole } from './types';

interface TherapySetupModalProps {
  tipoTerapia: 'individual' | 'pareja' | 'familiar' | '';
  familyName: string;
  setFamilyName: (name: string) => void;
  selectedRole: string;
  setSelectedRole: (role: string) => void;
  joinToken: string;
  setJoinToken: (token: string) => void;
  joinRole: string;
  setJoinRole: (role: string) => void;
  familyRoles: FamilyRole[];
  invitationLink: string;
  setInvitationLink: (link: string) => void;
  onCreate: () => void;
  onJoin: () => void;
  loading: boolean;
}

const TherapySetupModal = ({
  tipoTerapia,
  familyName,
  setFamilyName,
  selectedRole,
  setSelectedRole,
  joinToken,
  setJoinToken,
  joinRole,
  setJoinRole,
  familyRoles,
  invitationLink,
  setInvitationLink,
  onCreate,
  onJoin,
  loading,
}: TherapySetupModalProps) => {
  // Mode: 'choice' (initial), 'create', 'join', 'success'
  const [mode, setMode] = useState<'choice' | 'create' | 'join' | 'success'>('choice');
  const [isLinkCopied, setIsLinkCopied] = useState(false);

  const getTherapyTitle = () => {
    switch (tipoTerapia) {
      case 'individual':
        return 'Terapia Individual';
      case 'pareja':
        return 'Terapia de Pareja';
      case 'familiar':
        return 'Terapia Familiar';
      default:
        return 'Terapia';
    }
  };

  const getTherapyIcon = () => {
    switch (tipoTerapia) {
      case 'pareja':
        return <Heart className="w-5 h-5 text-pink-500" />;
      case 'familiar':
        return <Home className="w-5 h-5 text-emerald-500" />;
      default:
        return null;
    }
  };

  const copyInvitationLink = () => {
    navigator.clipboard.writeText(invitationLink);
    setIsLinkCopied(true);
    toast.success('Enlace copiado al portapapeles', {
      duration: 2000,
      style: {
        borderRadius: '10px',
        background: '#F0FDF4',
        color: '#166534',
      },
    });
    setTimeout(() => setIsLinkCopied(false), 2000);
  };

  const handleCreate = () => {
    onCreate();
    if (tipoTerapia === 'individual') {
      setMode('success');
    }
  };

  const variants = {
    enter: { opacity: 0, x: 20 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

  const renderChoiceScreen = () => (
    <motion.div 
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      className="flex flex-col h-full"
    >
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-50 mb-4">
          {getTherapyIcon() || <Users className="w-6 h-6 text-blue-600" />}
        </div>
        <h3 className="text-2xl font-semibold text-gray-800 mb-2">
          {getTherapyTitle()}
        </h3>
        <p className="text-gray-600">
          {tipoTerapia === 'pareja'
            ? 'Fortalece tu relación con un espacio seguro para crecer juntos.'
            : tipoTerapia === 'familiar'
            ? 'Crea un espacio para conectar y fortalecer los lazos familiares.'
            : 'Inicia tu proceso de bienestar y crecimiento personal.'}
        </p>
      </div>
      
      <div className="flex flex-col gap-4 flex-grow justify-center">
        <button
          onClick={() => setMode('create')}
          className="flex items-center justify-between p-4 bg-white text-left border border-blue-100 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
              <Plus className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-800">Crear nuevo proceso</h4>
              <p className="text-sm text-gray-500">Inicia una nueva terapia para ti {tipoTerapia !== 'individual' ? 'y tus seres queridos' : ''}</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
        </button>
        
        <button
          onClick={() => setMode('join')}
          className="flex items-center justify-between p-4 bg-white text-left border border-purple-100 rounded-xl hover:bg-purple-50 hover:border-purple-200 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center group-hover:bg-purple-200 transition-colors">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-800">Unirse a un proceso</h4>
              <p className="text-sm text-gray-500">Usa un código de invitación para conectarte</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-500 transition-colors" />
        </button>
      </div>
    </motion.div>
  );

  const renderCreateScreen = () => (
    <motion.div
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      className="flex flex-col h-full"
    >
      <div className="mb-6">
        <button 
          onClick={() => setMode('choice')}
          className="flex items-center text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="text-sm">Volver</span>
        </button>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Crear nuevo proceso</h3>
        <p className="text-sm text-gray-600">
          {tipoTerapia === 'pareja'
            ? 'Configura tu espacio para terapia de pareja.'
            : tipoTerapia === 'familiar'
            ? 'Configura tu espacio para terapia familiar.'
            : 'Configura tu espacio para terapia individual.'}
        </p>
      </div>

      {!invitationLink ? (
        <div className="space-y-5 flex-grow">
          {tipoTerapia === 'familiar' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la familia</label>
                <input
                  type="text"
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="Ej: Familia Pérez"
                  className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tu rol en la familia</label>
                <div className="relative">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white pr-10"
                    disabled={loading}
                  >
                    <option value="" disabled>Selecciona tu rol</option>
                    {familyRoles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <ArrowRight className="w-4 h-4 text-gray-400 rotate-90" />
                  </div>
                </div>
              </div>
            </>
          )}
          
          <div className="mt-auto pt-4">
            <button
              onClick={handleCreate}
              disabled={loading || (tipoTerapia === 'familiar' && (!familyName || !selectedRole))}
              className="w-full p-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>Crear mi espacio</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col flex-grow">
          <div className="bg-green-50 border border-green-100 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-5 h-5 text-green-600" />
              <h4 className="font-medium text-green-800">¡Creado con éxito!</h4>
            </div>
            <p className="text-sm text-green-700 mb-4">
              Tu espacio de terapia ha sido creado. Comparte este enlace para invitar a {tipoTerapia === 'pareja' ? 'tu pareja' : 'los miembros de tu familia'}.
            </p>
            
            <div className="relative">
              <input
                type="text"
                readOnly
                value={invitationLink}
                className="w-full p-3 pr-16 text-sm bg-white border border-green-200 rounded-lg focus:outline-none"
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <button
                onClick={copyInvitationLink}
                className="absolute right-1 top-1 bottom-1 px-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-md text-sm font-medium transition-colors flex items-center gap-1"
              >
                {isLinkCopied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="mt-auto pt-4">
            <button
              onClick={() => setMode('success')}
              className="w-full p-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              Continuar
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );

  const renderJoinScreen = () => (
    <motion.div
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      className="flex flex-col h-full"
    >
      <div className="mb-6">
        <button 
          onClick={() => setMode('choice')}
          className="flex items-center text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="text-sm">Volver</span>
        </button>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Unirse a un proceso</h3>
        <p className="text-sm text-gray-600">
          Ingresa el código de invitación que recibiste.
        </p>
      </div>

      <div className="space-y-5 flex-grow">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Código de invitación</label>
          <input
            type="text"
            value={joinToken}
            onChange={(e) => setJoinToken(e.target.value)}
            placeholder="Pega el código aquí"
            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
            disabled={loading}
          />
        </div>
        
        {tipoTerapia === 'familiar' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tu rol en la familia</label>
            <div className="relative">
              <select
                value={joinRole}
                onChange={(e) => setJoinRole(e.target.value)}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none appearance-none bg-white pr-10"
                disabled={loading}
              >
                <option value="" disabled>Selecciona tu rol</option>
                {familyRoles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <ArrowRight className="w-4 h-4 text-gray-400 rotate-90" />
              </div>
            </div>
          </div>
        )}
        
        <div className="mt-auto pt-4">
          <button
            onClick={() => {
              onJoin();
              setMode('success');
            }}
            disabled={loading || !joinToken || (tipoTerapia === 'familiar' && !joinRole)}
            className="w-full p-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Users className="w-5 h-5" />
                <span>Unirse</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );

  const renderSuccessScreen = () => (
    <motion.div
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      className="flex flex-col items-center justify-center h-full text-center"
    >
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
        <Check className="w-8 h-8 text-green-600" />
      </div>
      <h3 className="text-xl font-semibold text-gray-800 mb-2">
        ¡Todo listo!
      </h3>
      <p className="text-gray-600 mb-8">
        Tu espacio de terapia está preparado para comenzar tu proceso de bienestar.
      </p>
      <button
        onClick={() => setInvitationLink('')}
        className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        Comenzar
      </button>
    </motion.div>
  );

  return (
    <motion.div
      key="therapy-setup-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white/95 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="relative bg-white p-6 rounded-2xl shadow-lg w-full max-w-md border border-gray-100 h-[480px] flex flex-col"
      >
        {mode !== 'choice' && mode !== 'success' && (
          <button
            onClick={() => setInvitationLink('')}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        
        <AnimatePresence mode="wait">
          {mode === 'choice' && renderChoiceScreen()}
          {mode === 'create' && renderCreateScreen()}
          {mode === 'join' && renderJoinScreen()}
          {mode === 'success' && renderSuccessScreen()}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default TherapySetupModal;