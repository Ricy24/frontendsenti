import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain, Heart, Smile, Calendar, Users, MessageCircle, BookOpen, Clock,
    Flower2, Sparkles, LineChart, Target, Bell, Star, CheckCircle2, Bookmark,
    ArrowRight, Coffee, Music, Sun, Moon, ArrowLeft, Plus,
    ChevronUp, ChevronDown, ChevronRight, ChevronLeft, Settings, HelpCircle,
    Edit2, Trash2, MoreHorizontal, MoreVertical, RefreshCw, Mic, Link as LinkIcon,
    Bed, X // Asegúrate de que X esté importado si lo usas en VoiceAssistant
} from 'lucide-react';
import {
    getDashboardData, updateMood, scheduleAppointment, joinSupportGroup,
    updateGoalProgress, createWellnessGoal, getPersonalizedResources,
    getAllResources, fetchUserProfile, sendAssistantAudio, fetchTherapies,
    generateInvitation, logSleep, fetchPlant, carePlant, customizePlant
} from '../services/api'; // Asegúrate que la ruta a tu api es correcta
import { useNavigate } from 'react-router-dom'; // Importante para la navegación
import toast from 'react-hot-toast';

// Componente VoiceAssistant (sin cambios, pero asegúrate de que 'X' esté importado arriba)
const VoiceAssistant = ({ onClose }: { onClose: () => void }) => {
    const [recording, setRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [error, setError] = useState("");
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

    const startRecording = async () => {
        setError("");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            let audioChunks: Blob[] = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunks.push(event.data);
            };

            recorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
                try {
                    // Asumiendo 'user_1' es un placeholder, deberías usar el ID real del usuario
                    const responseBlob = await sendAssistantAudio(audioBlob, "user_1");
                    const url = URL.createObjectURL(responseBlob);
                    setAudioUrl(url);
                    if (audioRef.current) audioRef.current.src = url;
                } catch (err) {
                    setError("Error enviando audio: " + (err as Error).message);
                    toast.error("Error al procesar el audio.");
                }
            };

            recorder.start();
            setMediaRecorder(recorder);
            setRecording(true);
        } catch (err) {
            setError("Error accediendo al micrófono: " + (err as Error).message);
            toast.error("No se pudo acceder al micrófono.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorder) {
            mediaRecorder.stop();
            setRecording(false);
        }
    };

    const playAudio = () => {
        if (audioRef.current) audioRef.current.play();
    };

    return (
        <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ duration: 0.4, type: 'spring' }}
            className="bg-white p-6 rounded-3xl shadow-xl max-w-sm w-full mx-4 relative border border-gray-100"
        >
            <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"
            >
                <X className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-purple-100 p-2 rounded-xl">
                    <Mic className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Asistente de Voz</h3>
            </div>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            <div className="flex gap-2 mb-4">
                {!recording ? (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={startRecording}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl shadow-md flex items-center gap-2"
                    >
                        <Mic className="w-5 h-5" />
                        Iniciar Grabación
                    </motion.button>
                ) : (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={stopRecording}
                        className="px-4 py-2 bg-red-500 text-white rounded-xl shadow-md flex items-center gap-2"
                    >
                        <Mic className="w-5 h-5" />
                        Detener Grabación
                    </motion.button>
                )}
            </div>
            <div>
                <p className="text-sm text-gray-600 mb-2">Respuesta del Asistente:</p>
                <audio ref={audioRef} controls className="w-full mb-2" />
                {audioUrl && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={playAudio}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl shadow-sm"
                    >
                        Reproducir Respuesta
                    </motion.button>
                )}
            </div>
        </motion.div>
    );
};


const Dashboard: React.FC = () => {
    const [userStats, setUserStats] = useState({
        nextAppointment: { date: '', type: '' },
        wellnessDays: 0,
        averageSleep: 0,
    });
    const [moodHistory, setMoodHistory] = useState<any[]>([]);
    const [sleepLogs, setSleepLogs] = useState<any[]>([]);
    const [wellnessGoals, setWellnessGoals] = useState<any[]>([]);
    const [personalizedResources, setPersonalizedResources] = useState<any[]>([]);
    const [allResources, setAllResources] = useState<any[]>([]);
    const [selectedResource, setSelectedResource] = useState<any | null>(null);
    const [message, setMessage] = useState(''); // Para notificaciones internas, considera usar toast para todo
    const [userGoals, setUserGoals] = useState(''); // No parece usarse, considerar eliminar
    const [showGoalsInput, setShowGoalsInput] = useState(false); // No parece usarse, considerar eliminar
    const [loading, setLoading] = useState(true);
    const [userFirstName, setUserFirstName] = useState('Usuario');
    const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
    const [therapies, setTherapies] = useState<any[]>([]); // No parece usarse directamente en UI, revisar si es necesario aquí
    const [invitationLink, setInvitationLink] = useState(''); // No parece usarse directamente en UI, revisar si es necesario aquí
    const [showMoodDescription, setShowMoodDescription] = useState(false);
    const [selectedMood, setSelectedMood] = useState<string | null>(null); // Almacena el último ánimo seleccionado (excepto 'Necesito Ayuda')
    const [moodDescription, setMoodDescription] = useState('');
    const [showSleepInput, setShowSleepInput] = useState(false);
    const [hoursSlept, setHoursSlept] = useState('');
    const [plants, setPlants] = useState<{ [key: number]: any }>({}); // No parece usarse directamente en UI, revisar si es necesario aquí
    const [showCustomizePlant, setShowCustomizePlant] = useState<number | null>(null); // No parece usarse, considerar eliminar
    const [newPlantName, setNewPlantName] = useState(''); // No parece usarse, considerar eliminar

    const navigate = useNavigate(); // Hook para navegación

    const getSleepColor = (hours: number) => {
        if (hours >= 7 && hours <= 9) return 'text-green-600';
        if (hours >= 6 && hours < 7) return 'text-yellow-600';
        if (hours > 9) return 'text-blue-600'; // ¿Más de 9 es azul? Considera si esto es correcto
        return 'text-red-600';
    };

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            navigate('/auth');
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                // Simplificado para claridad, asumiendo getDashboardData devuelve todo lo necesario
                const dashboardData = await getDashboardData();
                const userProfile = await fetchUserProfile(); // Asumiendo que esta llamada es necesaria

                // Extraer el primer nombre del perfil del usuario y formatearlo
                const fullName = userProfile.nombre || 'Usuario';
                const firstNameRaw = fullName.split(' ')[0];
                const firstName = firstNameRaw.charAt(0).toUpperCase() + firstNameRaw.slice(1).toLowerCase();
                setUserFirstName(firstName);

                // Actualizar estados desde dashboardData
                setUserStats(dashboardData.stats || { nextAppointment: { date: '', type: '' }, wellnessDays: 0, averageSleep: 0 });
                setMoodHistory(dashboardData.moodHistory || []);
                setSleepLogs(dashboardData.sleepLogs || []);
                setWellnessGoals(dashboardData.wellnessGoals || []);
                // Establecer el último estado de ánimo registrado (si existe)
                if (dashboardData.moodHistory && dashboardData.moodHistory.length > 0) {
                    const lastMood = dashboardData.moodHistory[dashboardData.moodHistory.length - 1];
                    // No establecer 'Necesito Ayuda' como estado inicial persistente si esa fue la última acción
                    if (lastMood.mood !== 'Necesito Ayuda') {
                        setSelectedMood(lastMood.mood);
                    }
                }

                // Carga de otros datos si es necesario (recursos, terapias, plantas, etc.)
                // const personalized = await getPersonalizedResources();
                // const all = await getAllResources();
                // setPersonalizedResources(personalized.resources || []);
                // setAllResources(all.resources || []);
                // ... carga de terapias y plantas si se usan en esta UI ...

            } catch (error: any) {
                console.error('Error cargando datos del dashboard:', error);
                toast.error('Error al cargar datos. Intenta de nuevo.');
                if (error.response?.status === 401) {
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('refreshToken');
                    navigate('/auth');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]); // navigate como dependencia

    // Abre el modal para describir el ánimo (no se llama para 'Necesito Ayuda')
    const handleMoodSelection = (mood: string) => {
        setSelectedMood(mood);
        setMoodDescription(''); // Limpia la descripción anterior
        setShowMoodDescription(true);
    };

    // Guarda el ánimo y la descripción desde el modal
    const handleUpdateMood = async () => {
        if (!selectedMood) return;
        try {
            const response = await updateMood(selectedMood, moodDescription);
            // Actualizar historial localmente
            setMoodHistory(prev => [...prev.slice(-6), { mood: response.mood, date: response.date, description: response.description }]);
            // Actualizar estadísticas si la API devuelve datos actualizados
            setUserStats(prev => ({ ...prev, wellnessDays: response.wellnessDays }));
            toast.success(response.message || 'Estado de ánimo actualizado');
            setShowMoodDescription(false);
            // selectedMood ya está puesto, no necesita re-setearse aquí
            setMoodDescription(''); // Limpiar campo
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error al actualizar el estado de ánimo');
            console.error('Error en handleUpdateMood:', error);
        }
    };

    // Guarda el registro de sueño desde el modal
    const handleLogSleep = async () => {
        if (!hoursSlept) {
            toast.error('Ingresa las horas dormidas.');
            return;
        }
        try {
            const hours = parseFloat(hoursSlept);
            if (isNaN(hours) || hours < 0 || hours > 24) {
                toast.error('Ingresa un número válido de horas (0-24)');
                return;
            }
            const response = await logSleep(hours);
            // Actualizar logs localmente (ordenar por fecha y limitar)
            setSleepLogs(prev =>
                [...prev.filter(log => log.date !== response.date), {
                    hours_slept: response.hours_slept,
                    date: response.date,
                    sleep_quality: response.sleep_quality,
                    color: response.color
                }]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 7)
            );
             // Recalcular promedio de sueño basado en los logs actualizados
             const updatedLogs = sleepLogs.filter(log => log.date !== response.date);
             updatedLogs.push({ hours_slept: response.hours_slept, date: response.date, sleep_quality: response.sleep_quality, color: response.color });
             const totalHours = updatedLogs.reduce((sum, log) => sum + log.hours_slept, 0);
             const newAverage = updatedLogs.length > 0 ? totalHours / updatedLogs.length : 0;

            setUserStats(prev => ({
                ...prev,
                averageSleep: newAverage,
            }));
            toast.success(response.message || 'Sueño registrado');
            setShowSleepInput(false);
            setHoursSlept('');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Error al registrar el sueño');
            console.error('Error en handleLogSleep:', error);
        }
    };

    // Funciones no usadas directamente en UI visible (revisar si son necesarias aquí o en otros componentes)
    const handleScheduleAppointment = async () => { /* ... */ };
    const handleGenerateInvitation = async (terapiaId: string) => { /* ... */ };
    const handleCarePlant = async (terapiaId: number) => { /* ... */ };
    const handleCustomizePlant = async (terapiaId: number) => { /* ... */ };

    const moodTracker = [
        { label: 'Excelente', icon: Sun, color: 'bg-yellow-500' },
        { label: 'Bien', icon: Smile, color: 'bg-green-500' },
        { label: 'Regular', icon: Coffee, color: 'bg-blue-500' },
        { label: 'Necesito Ayuda', icon: Heart, color: 'bg-red-500' }, // Botón clave
    ];

    const handleNavigateToCalendar = () => navigate('/dashboard/calendar'); // Asumiendo esta ruta existe

    // Renderiza el tracker de ánimo vertical
    const renderVerticalMoodTracker = () => {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-4 sm:p-6 rounded-3xl shadow-lg min-h-[350px] flex flex-col sticky top-6" // sticky puede necesitar ajuste de layout padre
            >
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-gray-50 p-3 rounded-xl">
                        <Heart className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-medium text-gray-800">¿Cómo te sientes hoy?</h3>
                        <p className="text-sm text-gray-600">Selecciona tu estado de ánimo</p>
                    </div>
                </div>
                <div className="flex-grow space-y-3">
                    {moodTracker.map((moodOption) => (
                        <motion.button
                            key={moodOption.label}
                            whileHover={{ scale: 1.02, x: 5 }}
                            whileTap={{ scale: 0.98 }}
                            // --- MODIFICACIÓN AQUÍ ---
                            onClick={() => {
                                if (moodOption.label === 'Necesito Ayuda') {
                                    // Navegar a la página de ayuda
                                    navigate('/dashboard/ayuda');
                                    // Opcional: No actualizamos selectedMood aquí para no dejarlo "seleccionado" visualmente
                                } else {
                                    // Comportamiento original para otros estados de ánimo
                                    handleMoodSelection(moodOption.label);
                                }
                            }}
                            // --- FIN DE LA MODIFICACIÓN ---
                            className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-300 ${
                                // Aplica estilo seleccionado solo si es el ánimo actual Y NO es "Necesito Ayuda"
                                selectedMood === moodOption.label && moodOption.label !== 'Necesito Ayuda'
                                    ? `${moodOption.color} bg-opacity-100 text-white shadow-md` // Añade sombra al seleccionado
                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                            }`}
                        >
                            <div className={`p-2 rounded-lg ${
                                // Ajuste similar para el fondo del icono
                                selectedMood === moodOption.label && moodOption.label !== 'Necesito Ayuda'
                                    ? 'bg-white/20' // Fondo blanco translúcido si seleccionado
                                    : moodOption.color // Fondo de color sólido si no seleccionado
                            }`}>
                                {/* El icono siempre será blanco contra el fondo coloreado */}
                                <moodOption.icon className={`w-5 h-5 text-white`} />
                            </div>
                            {/* Ajusta color del texto basado en selección */}
                            <span className={`font-medium ${selectedMood === moodOption.label && moodOption.label !== 'Necesito Ayuda' ? 'text-white' : 'text-gray-800'}`}>
                                {moodOption.label}
                            </span>
                            {/* Muestra el check solo si está seleccionado y NO es "Necesito Ayuda" */}
                            {selectedMood === moodOption.label && moodOption.label !== 'Necesito Ayuda' && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="ml-auto"
                                >
                                    <CheckCircle2 className="w-5 h-5 text-white" />
                                </motion.div>
                            )}
                        </motion.button>
                    ))}
                </div>
            </motion.div>
        );
    };

    // --- Renderizado del componente ---

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full"
                />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 pt-2"> {/* Fondo ligeramente gris para contraste */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-10 gap-6">

                {/* Columna Principal (Izquierda) */}
                <div className="lg:col-span-7 space-y-6">

                    {/* Tarjeta de Bienvenida y Stats Rápidos */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className={`flex flex-col lg:flex-row justify-between bg-white p-4 sm:p-6 lg:p-8 rounded-3xl shadow-lg h-auto lg:h-[350px] relative overflow-hidden border ${
                            // Borde coloreado basado en el ánimo seleccionado (sutil)
                            selectedMood === 'Excelente' ? 'border-yellow-400' :
                            selectedMood === 'Bien' ? 'border-green-400' :
                            selectedMood === 'Regular' ? 'border-blue-400' :
                            // No ponemos borde rojo si fue 'Necesito Ayuda' ya que navegó
                            'border-gray-200' // Borde por defecto
                          }`}
                    >
                        {/* Contenido Izquierdo: Saludo, Stats, Botones */}
                        <div className="flex flex-col justify-between h-full lg:w-1/3 z-10 mb-6 lg:mb-0">
                            <div className="space-y-4"> {/* Ajuste de espacio */}
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800 mb-1">Hola, {userFirstName}</h1>
                                    <p className="text-lg text-gray-600">¿Cómo te encuentras hoy?</p> {/* Mensaje más general */}
                                </div>

                                {/* Widgets Compactos */}
                                <div className="flex flex-wrap gap-3">
                                    {/* Días de Bienestar */}
                                    <div className="bg-purple-50 p-3 rounded-xl shadow-sm min-w-[100px]">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Smile className="w-4 h-4 text-purple-600" />
                                            <span className="text-sm text-purple-800">Bienestar</span>
                                        </div>
                                        <p className="text-xl font-bold text-purple-700">
                                            {userStats.wellnessDays} días
                                        </p>
                                    </div>

                                    {/* Sueño Promedio */}
                                    <div className="bg-blue-50 p-3 rounded-xl shadow-sm min-w-[100px]">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Bed className="w-4 h-4 text-blue-600" />
                                            <span className={`text-sm ${getSleepColor(userStats.averageSleep)}`}>Sueño</span>
                                        </div>
                                        <p className={`text-xl font-bold ${getSleepColor(userStats.averageSleep)}`}>
                                            {userStats.averageSleep.toFixed(1)}h
                                        </p>
                                    </div>

                                    {/* Próxima Consulta */}
                                    <div className="bg-emerald-50 p-3 rounded-xl shadow-sm min-w-[150px]">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Calendar className="w-4 h-4 text-emerald-600" />
                                            <span className="text-sm text-emerald-800">Próxima Cita</span>
                                        </div>
                                        <p className="text-base font-medium text-emerald-700">
                                            {userStats.nextAppointment.date ? new Date(userStats.nextAppointment.date + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : 'Sin programar'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Botones de Acción Rápida */}
                            <div className="flex gap-3 mt-4">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleNavigateToCalendar}
                                    className="p-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                    aria-label="Ver calendario"
                                >
                                    <Calendar className="w-5 h-5" />
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowSleepInput(true)}
                                    className="p-3 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors duration-300 flex items-center gap-2"
                                    aria-label="Registrar sueño"
                                >
                                    <Moon className="w-5 h-5" />
                                </motion.button>
                                {/* Botón Asistente de Voz (opcional) */}
                                {/* <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowVoiceAssistant(true)}
                                    className="p-3 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition-colors duration-300"
                                    aria-label="Abrir asistente de voz"
                                >
                                    <Mic className="w-5 h-5" />
                                </motion.button> */}
                            </div>
                        </div>

                        {/* Imagen Decorativa (Derecha) */}
                        <div className="relative lg:w-2/3 h-full flex items-center justify-center lg:justify-end">
                            <motion.img
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                src="/image/dashboard/koala.png" // Asegúrate que esta ruta es correcta desde la carpeta public
                                alt="Ilustración Koala"
                                className="h-[250px] sm:h-[300px] lg:h-[380px] object-contain mt-4 lg:mt-0" // Ajuste de tamaño responsivo
                            />
                            {/* Gradiente para móvil */}
                            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent lg:hidden" />
                        </div>
                    </motion.div>

                    {/* Sección de Objetivos */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.5 }}
                        className="bg-white p-6 sm:p-8 rounded-3xl shadow-lg"
                    >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="bg-indigo-100 p-3 rounded-xl shadow-sm"> {/* Sombra más sutil */}
                                    <Star className="w-6 h-6 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">Mis Objetivos</h3>
                                    <p className="text-sm text-gray-600">Sigue tu progreso</p>
                                </div>
                            </div>
                            {/* Botón para añadir/editar objetivos (si existe esa funcionalidad) */}
                            {/* <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-100">
                                Gestionar Objetivos
                            </motion.button> */}
                        </div>
                        <div className="space-y-4">
                            {wellnessGoals.length === 0 ? (
                                <div className="text-center py-6 px-4 bg-gray-50 rounded-xl">
                                    <Target className="w-10 h-10 mx-auto text-gray-400 mb-3" />
                                    <p className="text-gray-600">Aún no has definido objetivos.</p>
                                    <p className="text-sm text-gray-500 mt-1">Crea metas para empezar tu camino.</p>
                                    {/* <button className="mt-3 text-sm text-indigo-600 font-medium hover:underline">Crear mi primer objetivo</button> */}
                                </div>
                            ) : (
                                wellnessGoals.map((goal) => (
                                    <motion.div
                                        key={goal.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-300 flex items-start gap-3"
                                    >
                                        <div className="bg-indigo-100 p-2 rounded-lg mt-1">
                                            <Target className="w-4 h-4 text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">{goal.title}</p>
                                            <p className="text-sm text-gray-600 mt-1">{goal.description}</p>
                                            {/* Podrías añadir progreso aquí si lo tienes */}
                                            {/* <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                                                <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${goal.progress || 0}%` }}></div>
                                            </div> */}
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </motion.div>

                </div> {/* Fin Columna Principal */}

                {/* Columna Derecha (Mood Tracker) */}
                <div className="lg:col-span-3">
                    {renderVerticalMoodTracker()}
                </div>

            </div> {/* Fin Grid Layout */}

            {/* Modales (AnimatePresence envuelve cada modal individualmente) */}
            <AnimatePresence>
                {showMoodDescription && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm" // Fondo semi-transparente y blur
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                            className="bg-white p-6 rounded-3xl shadow-xl max-w-md w-full"
                        >
                            <h3 className="text-lg font-semibold text-gray-800 mb-1">Te sientes: <span className="font-bold">{selectedMood}</span></h3>
                            <p className="text-sm text-gray-600 mb-4">¿Hay algo más que quieras compartir?</p>
                            <textarea
                                value={moodDescription}
                                onChange={(e) => setMoodDescription(e.target.value)}
                                placeholder="Opcional: Describe brevemente cómo te sientes, qué pasó..."
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none text-sm"
                                rows={4}
                            />
                            <div className="mt-5 flex gap-3 justify-end">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowMoodDescription(false)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleUpdateMood}
                                    className="px-5 py-2 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition-colors text-sm font-medium"
                                >
                                    Guardar
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showSleepInput && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
                    >
                        <motion.div
                           initial={{ scale: 0.9, y: 20, opacity: 0 }}
                           animate={{ scale: 1, y: 0, opacity: 1 }}
                           exit={{ scale: 0.9, y: 20, opacity: 0 }}
                           transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                            className="bg-white p-6 rounded-3xl shadow-xl max-w-xs w-full" // Más pequeño
                        >
                            <div className="flex items-center gap-2 mb-4">
                                <Moon className="w-5 h-5 text-blue-600"/>
                                <h3 className="text-lg font-semibold text-gray-800">Registrar Sueño</h3>
                            </div>
                            <label htmlFor="hoursSlept" className="block text-sm font-medium text-gray-600 mb-1">¿Cuántas horas dormiste anoche?</label>
                            <input
                                id="hoursSlept"
                                type="number"
                                value={hoursSlept}
                                onChange={(e) => setHoursSlept(e.target.value)}
                                placeholder="Ej: 7.5"
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent text-sm"
                                step="0.1"
                                min="0"
                                max="24"
                            />
                             <div className="mt-5 flex gap-3 justify-end">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowSleepInput(false)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleLogSleep}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition-colors text-sm font-medium"
                                >
                                    Guardar
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showVoiceAssistant && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm"
                    >
                        <VoiceAssistant onClose={() => setShowVoiceAssistant(false)} />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modales de Planta (si se usan) */}
            {/* <AnimatePresence>
                {showCustomizePlant && (
                   // ... tu modal para personalizar planta ...
                )}
            </AnimatePresence> */}

            {/* Notificación de mensaje (considera reemplazar con toast) */}
            {/* {message && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="fixed bottom-4 right-4 bg-indigo-600 text-white p-4 rounded-xl shadow-lg z-[60]" // Asegura z-index alto
                >
                    {message}
                </motion.div>
            )} */}

        </div> // Fin Contenedor Principal
    );
};

export default Dashboard;