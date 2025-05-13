import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft,
    Heart,
    Wind,
    CloudRain,
    Waves,
    Music,
    Leaf,
    VolumeX,
    Volume2,
    Play,
    Pause,
    RefreshCcw,
    Check
} from 'lucide-react';

// --- Constantes ---
const TOTAL_CYCLES = 3;

const exercises = {
    '4-7-8': {
        name: 'Respiración 4-7-8',
        description: 'Calma y reduce ansiedad',
        phases: [
            { name: 'inhala', duration: 4, text: 'Inhala' },
            { name: 'mantener', duration: 7, text: 'Mantén' },
            { name: 'exhala', duration: 8, text: 'Exhala' }
        ]
    },
    'respiracion-cuadrada': {
        name: 'Respiración Cuadrada',
        description: 'Equilibra y centra',
        phases: [
            { name: 'inhala', duration: 4, text: 'Inhala' },
            { name: 'mantener', duration: 4, text: 'Mantén' },
            { name: 'exhala', duration: 4, text: 'Exhala' },
            { name: 'pausa', duration: 4, text: 'Pausa' }
        ]
    },
    'respiracion-coherente': {
        name: 'Respiración Coherente',
        description: 'Armoniza mente y cuerpo',
        phases: [
            { name: 'inhala', duration: 5, text: 'Inhala' },
            { name: 'exhala', duration: 5, text: 'Exhala' }
        ]
    }
};

const motivationalMessages = [
    "Has dado un gran paso para cuidar tu bienestar. ¡Sigue así!",
    "Cada respiración consciente te fortalece. Eres más resiliente de lo que crees.",
    "Has plantado una semilla de calma que crecerá contigo cada día.",
    "Este momento de paz es un regalo que te has dado a ti mismo.",
    "Has encontrado tu centro en medio de la tormenta. Llévalo contigo.",
    "La serenidad que sientes ahora es parte de ti. Puedes acceder a ella cuando lo necesites.",
    "Has demostrado que tienes el poder de calmar tu mente. Eso es fortaleza.",
    "Cada ejercicio de respiración te acerca más a tu mejor versión."
];

const sounds = [
    { id: 'nature', name: 'Naturaleza', icon: Leaf, file: '/sounds/nature.mp3' },
    { id: 'rain', name: 'Lluvia', icon: CloudRain, file: '/sounds/rain.mp3' },
    { id: 'waves', name: 'Olas', icon: Waves, file: '/sounds/waves.mp3' },
    { id: 'white-noise', name: 'Ruido Blanco', icon: Music, file: '/sounds/white-noise.mp3' },
    { id: 'wind', name: 'Viento', icon: Wind, file: '/sounds/wind.mp3' }
];

// --- Componente ---
const AyudaPage = () => {
    const navigate = useNavigate();

    // Estado del ejercicio
    const [selectedExercise, setSelectedExercise] = useState('4-7-8');
    const [isBreathingActive, setIsBreathingActive] = useState(false);
    const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
    const [currentCycle, setCurrentCycle] = useState(0);
    const [secondsLeftInPhase, setSecondsLeftInPhase] = useState(0);
    const [breathingPhaseName, setBreathingPhaseName] = useState('inicio'); // 'inicio', 'inhala', 'mantener', 'exhala', 'pausa', 'completado'

    // Estado del audio
    const [selectedSoundId, setSelectedSoundId] = useState(null);
    const [isSoundPlaying, setIsSoundPlaying] = useState(false);
    const audioRef = useRef(null);

    // Estado del mensaje motivacional
    const [showMotivational, setShowMotivational] = useState(false);
    const [motivationalMessage, setMotivationalMessage] = useState('');

    // Refs para temporizadores
    const phaseTimerRef = useRef(null);
    const countdownTimerRef = useRef(null);
    const motivationalTimeoutRef = useRef(null);

    // --- Limpieza General ---
    const cleanupTimers = useCallback(() => {
        clearTimeout(phaseTimerRef.current);
        clearInterval(countdownTimerRef.current); // Usamos intervalo para la cuenta atrás
        clearTimeout(motivationalTimeoutRef.current);
        phaseTimerRef.current = null;
        countdownTimerRef.current = null;
        motivationalTimeoutRef.current = null;
    }, []);

    // Limpieza al desmontar el componente
    useEffect(() => {
        return () => {
            cleanupTimers();
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, [cleanupTimers]);

    // --- Lógica del Ciclo de Respiración ---
    useEffect(() => {
        // Si el ejercicio no está activo, no hacer nada
        if (!isBreathingActive) {
            return;
        }

        // Obtener detalles del ejercicio y fase actual
        const exercise = exercises[selectedExercise];
        if (!exercise) return; // Seguridad por si acaso

        const phase = exercise.phases[currentPhaseIndex];
        if (!phase) return; // Seguridad

        // Establecer el nombre y segundos iniciales de la fase actual
        setBreathingPhaseName(phase.name);
        setSecondsLeftInPhase(phase.duration);

        // --- Cuenta Regresiva de Segundos (Intervalo) ---
        countdownTimerRef.current = setInterval(() => {
            setSecondsLeftInPhase(prev => {
                if (prev <= 1) {
                    clearInterval(countdownTimerRef.current); // Detener cuando llegue a 0 o menos
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        // --- Temporizador Principal de Fase (setTimeout) ---
        phaseTimerRef.current = setTimeout(() => {
            clearInterval(countdownTimerRef.current); // Limpiar intervalo de cuenta atrás

            // Calcular siguiente fase y ciclo
            const nextPhaseIndex = (currentPhaseIndex + 1) % exercise.phases.length;
            let nextCycle = currentCycle;
            if (nextPhaseIndex === 0) { // Si completamos una vuelta de fases
                nextCycle++;
            }

            // ¿Hemos terminado todos los ciclos?
            if (nextCycle >= TOTAL_CYCLES) {
                // --- Ejercicio Completado ---
                setBreathingPhaseName('completado');
                setIsBreathingActive(false); // Detener el ciclo
                setCurrentCycle(TOTAL_CYCLES); // Asegurarse de mostrar los 3 ciclos llenos
                setSecondsLeftInPhase(0);

                // Mostrar mensaje motivacional
                const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
                setMotivationalMessage(randomMessage);
                setShowMotivational(true);

                // Ocultar mensaje y resetear visualmente después de unos segundos
                motivationalTimeoutRef.current = setTimeout(() => {
                     setShowMotivational(false);
                     // No reseteamos completamente aquí, solo el estado visual si queremos
                     // setBreathingPhaseName('inicio'); // Opcional, depende de si quieres que vuelva a 'inicio'
                }, 6000); // Mostrar mensaje por 6 segundos

            } else {
                // --- Pasar a la Siguiente Fase/Ciclo ---
                setCurrentPhaseIndex(nextPhaseIndex);
                setCurrentCycle(nextCycle);
                // El useEffect se volverá a ejecutar con los nuevos índices
            }

        }, phase.duration * 1000); // Esperar la duración de la fase actual

        // --- Función de Limpieza del useEffect ---
        // Se ejecuta cuando cambia una dependencia (isBreathingActive, selectedExercise, currentPhaseIndex, currentCycle)
        // o cuando el componente se desmonta.
        return () => {
            cleanupTimers();
        };

    }, [isBreathingActive, selectedExercise, currentPhaseIndex, currentCycle, cleanupTimers]); // Dependencias clave


    // --- Funciones de Control ---

    const startBreathingExercise = () => {
        if (isBreathingActive) return; // No empezar si ya está activo
        resetBreathingExercise(false); // Resetear estado sin detener audio si se reinicia
        setCurrentPhaseIndex(0);
        setCurrentCycle(0);
        setIsBreathingActive(true); // Esto disparará el useEffect principal
    };

    const resetBreathingExercise = (stopAudio = true) => {
        cleanupTimers(); // Limpia todos los temporizadores
        setIsBreathingActive(false);
        setBreathingPhaseName('inicio');
        setCurrentCycle(0);
        setCurrentPhaseIndex(0);
        setSecondsLeftInPhase(0);
        setShowMotivational(false); // Ocultar mensaje si estaba visible
        if (stopAudio) {
            stopSound(); // Detener sonido si se especifica
        }
    };

    // --- Funciones de Audio ---
    const playSound = (soundId) => {
        // Si ya hay un audio y es el mismo, alternar play/pause
        if (audioRef.current && selectedSoundId === soundId) {
            if (isSoundPlaying) {
                audioRef.current.pause();
                setIsSoundPlaying(false);
            } else {
                audioRef.current.play().catch(e => console.error("Error reanudando audio:", e));
                setIsSoundPlaying(true);
            }
            return;
        }

        // Si hay un audio diferente, detenerlo
        if (audioRef.current) {
            audioRef.current.pause();
        }

        // Configurar y reproducir nuevo sonido
        const soundConfig = sounds.find(s => s.id === soundId);
        if (soundConfig) {
            audioRef.current = new Audio(soundConfig.file);
            audioRef.current.loop = true;
            audioRef.current.play().then(() => {
                setSelectedSoundId(soundId);
                setIsSoundPlaying(true);
            }).catch(e => {
                console.error('Error reproduciendo audio:', e);
                audioRef.current = null; // Resetear si falla
                setSelectedSoundId(null);
                setIsSoundPlaying(false);
            });
        }
    };

    const stopSound = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0; // Opcional: rebobinar
        }
        //setSelectedSoundId(null); // Mantenemos el id seleccionado, pero marcamos como no sonando
        setIsSoundPlaying(false);
    };


    // --- Información Visual ---
    const getCurrentPhaseInfo = () => {
        if (breathingPhaseName === 'completado') {
            return { name: 'completado', text: '¡Hecho!', duration: 0, color: 'from-amber-400 to-yellow-300' };
        }
        if (breathingPhaseName === 'inicio' || !isBreathingActive) {
            return { name: 'inicio', text: 'Comenzar', duration: 0, color: 'from-blue-400 to-indigo-400' };
        }

        const exercise = exercises[selectedExercise];
        if (!exercise) return { name: 'error', text: '', duration: 0, color: 'from-gray-400 to-gray-300' };

        const phase = exercise.phases[currentPhaseIndex];
        if (!phase) return { name: 'error', text: '', duration: 0, color: 'from-gray-400 to-gray-300' };

        const colors = {
            'inhala': 'from-blue-400 to-cyan-300',
            'mantener': 'from-purple-400 to-indigo-400',
            'exhala': 'from-teal-400 to-green-300',
            'pausa': 'from-pink-400 to-rose-300'
        };

        return {
            name: phase.name,
            text: phase.text,
            duration: phase.duration,
            color: colors[phase.name] || 'from-gray-400 to-gray-300'
        };
    };

    const phaseInfo = getCurrentPhaseInfo();

    // Animación del círculo de respiración
    const circleVariants = {
        inhala: { scale: 1.5, transition: { duration: phaseInfo.duration, ease: "easeInOut" } },
        mantener: { scale: 1.5, transition: { duration: phaseInfo.duration, ease: "easeInOut" } },
        exhala: { scale: 1, transition: { duration: phaseInfo.duration, ease: "easeInOut" } },
        pausa: { scale: 1, transition: { duration: phaseInfo.duration, ease: "easeInOut" } },
        inicio: { scale: 1, transition: { duration: 0.5 } },
        completado: { scale: [1, 1.2, 1], transition: { duration: 1, times: [0, 0.5, 1] } } // Animación simple al completar
    };

    // Componente de mensaje motivacional
    const MotivationalPopup = () => (
        <AnimatePresence>
            {showMotivational && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-black bg-opacity-50 backdrop-blur-sm"
                >
                    <motion.div
                        className="bg-white p-6 rounded-2xl shadow-xl max-w-md w-full relative overflow-hidden"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", damping: 15, stiffness: 200 }}
                    >
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-green-400 to-teal-500" />
                        <div className="mb-4 flex justify-center">
                            <div className="bg-green-100 p-3 rounded-full">
                                <Check className="w-8 h-8 text-green-600" />
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-center text-gray-800 mb-3">
                            ¡Excelente trabajo!
                        </h3>
                        <p className="text-center text-gray-700 mb-6">
                            {motivationalMessage}
                        </p>
                        <div className="flex justify-center">
                            <button
                                onClick={() => {
                                    setShowMotivational(false);
                                    // Opcional: resetear el estado visual a 'inicio' aquí si se desea
                                    // setBreathingPhaseName('inicio');
                                }}
                                className="px-5 py-2 bg-gradient-to-r from-teal-500 to-green-500 text-white rounded-lg shadow-md font-medium transition-transform hover:scale-105"
                            >
                                Continuar
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );


    // --- Renderizado ---
    return (
        <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-blue-50 p-4 sm:p-6">
            <MotivationalPopup />

            <div className="max-w-5xl mx-auto"> {/* Ajustado max-width */}
                {/* Botón para volver */}
                <div className="flex justify-between items-center mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-3 bg-white rounded-full hover:bg-gray-100 transition-colors shadow-md flex items-center gap-2 group"
                        aria-label="Volver"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600 transition-transform group-hover:-translate-x-1" />
                        <span className="text-gray-600 hidden sm:inline">Volver</span>
                    </button>
                    <div>
                        <Heart className="w-8 h-8 text-rose-500 animate-pulse" /> {/* Pequeña animación */}
                    </div>
                </div>

                {/* Contenido principal */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Columna 1: Ejercicios */}
                    <div className="bg-white p-5 rounded-2xl shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Wind className="w-5 h-5 text-blue-500" />
                            Elige un Ejercicio
                        </h2>
                        <div className="space-y-3">
                            {Object.entries(exercises).map(([id, exercise]) => (
                                <button
                                    key={id}
                                    onClick={() => { if (!isBreathingActive) setSelectedExercise(id); }}
                                    disabled={isBreathingActive}
                                    className={`w-full p-3 rounded-xl transition-all duration-200 flex items-center justify-between text-left border-2 ${selectedExercise === id
                                            ? 'bg-blue-50 border-blue-400 shadow-inner'
                                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                                        } ${isBreathingActive ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                    <div>
                                        <p className="font-medium text-gray-800 text-sm">{exercise.name}</p>
                                        <p className="text-xs text-gray-600">{exercise.description}</p>
                                    </div>
                                    {selectedExercise === id && (
                                        <motion.div
                                            layoutId="selected-exercise-dot" // Animación suave al cambiar
                                            className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 ml-2"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Columna 2: Círculo de respiración */}
                    <div className="bg-white p-6 rounded-2xl shadow-lg flex flex-col items-center min-h-[400px]"> {/* Altura mínima */}
                        <h2 className="text-lg font-bold text-gray-800 mb-4 self-start">
                            {exercises[selectedExercise]?.name || 'Respiración'}
                        </h2>

                        <div className="flex-1 flex flex-col items-center justify-center w-full relative mt-4 mb-12"> {/* Espacio para ciclos */}
                             {/* Círculo principal */}
                            <motion.div
                                variants={circleVariants}
                                animate={phaseInfo.name} // Animar basado en el nombre de la fase
                                initial="inicio"
                                className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br ${phaseInfo.color} shadow-xl flex items-center justify-center text-center text-white relative`}
                            >
                                {/* Contenido dentro del círculo */}
                                <div>
                                    {/* Usamos AnimatePresence sin mode="wait" para el texto y contador */}
                                    <AnimatePresence>
                                        <motion.div
                                            key={phaseInfo.name + secondsLeftInPhase} // Clave cambia con fase y segundos
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            <p className="text-xl sm:text-2xl font-semibold mb-1">
                                                {phaseInfo.text}
                                            </p>
                                            {secondsLeftInPhase > 0 && breathingPhaseName !== 'inicio' && breathingPhaseName !== 'completado' && (
                                                <p className="text-2xl sm:text-3xl font-bold">
                                                    {secondsLeftInPhase}
                                                </p>
                                            )}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                                {/* Indicador circular de tiempo (Opcional, puede ser complejo) */}
                            </motion.div>

                            {/* Indicadores de ciclo */}
                            <div className="absolute bottom-0 flex gap-2.5 justify-center">
                                {[...Array(TOTAL_CYCLES)].map((_, index) => (
                                    <motion.div
                                        key={index}
                                        className={`w-3 h-3 rounded-full transition-colors duration-300 ${currentCycle > index ? 'bg-blue-500' : 'bg-gray-300'}`}
                                        // Animación sutil si es el ciclo actual activo
                                        animate={isBreathingActive && currentCycle === index +1 ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                                        transition={isBreathingActive && currentCycle === index +1 ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
                                    />
                                ))}
                            </div>
                        </div>

                         {/* Botones de control */}
                        <div className="mt-auto w-full pt-4"> {/* Empuja botones hacia abajo */}
                            {!isBreathingActive && breathingPhaseName !== 'completado' ? (
                                <button
                                    onClick={startBreathingExercise}
                                    className="w-full py-3 px-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-md font-medium flex items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95"
                                >
                                    <Play className="w-5 h-5" />
                                    {breathingPhaseName === 'inicio' ? 'Comenzar' : 'Empezar de Nuevo'}
                                </button>
                            ) : (
                                <button
                                    onClick={() => resetBreathingExercise(false)} // No detener sonido al reiniciar
                                    className="w-full py-3 px-6 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl shadow-md font-medium flex items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95"
                                >
                                    <RefreshCcw className="w-5 h-5" />
                                    Reiniciar
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Columna 3: Sonidos */}
                    <div className="bg-white p-5 rounded-2xl shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Music className="w-5 h-5 text-purple-500" />
                            Sonidos Relajantes
                        </h2>
                        <div className="space-y-3">
                            {sounds.map((soundItem) => {
                                const Icon = soundItem.icon;
                                const isCurrentlySelected = selectedSoundId === soundItem.id;
                                const isActive = isCurrentlySelected && isSoundPlaying;

                                return (
                                    <button
                                        key={soundItem.id}
                                        onClick={() => playSound(soundItem.id)}
                                        className={`w-full p-3 rounded-xl transition-all duration-200 flex items-center justify-between text-left border-2 ${isActive
                                                ? 'bg-purple-50 border-purple-400 shadow-inner'
                                                : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-1.5 rounded-full transition-colors ${isActive ? 'bg-purple-200' : 'bg-gray-200'}`}>
                                                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-purple-600' : 'text-gray-600'}`} />
                                            </div>
                                            <span className="font-medium text-gray-800 text-sm">{soundItem.name}</span>
                                        </div>

                                        {isCurrentlySelected && (
                                            <motion.div initial={false} animate={isSoundPlaying ? "playing" : "paused"}>
                                                {isSoundPlaying ? (
                                                    <Pause className="w-4 h-4 text-purple-600" />
                                                ) : (
                                                    <Play className="w-4 h-4 text-gray-500" />
                                                )}
                                            </motion.div>
                                        )}
                                    </button>
                                );
                            })}

                            {isSoundPlaying && (
                                <button
                                    onClick={stopSound}
                                    className="w-full mt-3 p-2.5 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center gap-2 text-sm hover:bg-gray-200 transition-colors active:scale-95"
                                >
                                    <VolumeX className="w-4 h-4" />
                                    Detener sonido
                                </button>
                            )}
                        </div>
                    </div>
                </div> {/* Fin del grid */}

                 {/* Mensaje motivador simple */}
                <div className="mt-6 bg-gradient-to-r from-pink-100 via-purple-50 to-blue-100 p-4 rounded-xl shadow-inner text-center">
                    <p className="text-gray-700 italic text-sm sm:text-base">
                        "Dentro de ti hay una quietud y un santuario al que puedes retirarte en cualquier momento y ser tú mismo." - Hermann Hesse
                    </p>
                </div>
            </div> {/* Fin max-w */}
        </div> // Fin contenedor principal
    );
};

export default AyudaPage;