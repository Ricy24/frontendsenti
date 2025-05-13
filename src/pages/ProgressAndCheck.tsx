import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import api from '../services/api';

const ProgressAndCheck: React.FC = () => {
  const [feeling, setFeeling] = useState('');
  const [progress, setProgress] = useState(0);
  const [checks, setChecks] = useState<any[]>([]);
  const [completedChallenges, setCompletedChallenges] = useState<number[]>([]);
  const [missedChallenges, setMissedChallenges] = useState<number[]>([]);
  const [labels, setLabels] = useState<string[]>([]);

  useEffect(() => {
    // Obtener chequeos emocionales
    api.get('/therapy/emotional-checks/')
      .then(res => setChecks(res.data))
      .catch(err => console.error('Error fetching checks:', err));

    // Obtener progreso y retos
    api.get('/therapy/user-progress/')
      .then(res => {
        setProgress(res.data.progress || 0);
        setCompletedChallenges(res.data.completed || []);
        setMissedChallenges(res.data.missed || []);
        setLabels(res.data.labels || []);
      })
      .catch(err => console.error('Error fetching progress:', err));
  }, []);

  const handleSubmit = async () => {
    try {
      await api.post('/therapy/create-emotional-check/', { feeling });
      setFeeling('');
      const res = await api.get('/therapy/emotional-checks/');
      setChecks(res.data);
    } catch (error) {
      console.error('Error submitting check:', error);
    }
  };

  // Días de la semana fijos
  const weekDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Progreso y Chequeo Emocional</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
{/* Panel de Seguimiento y Bienestar */}

  {/* Gráfico Circular de Progreso - Rediseñado */}
  <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-3xl shadow-lg border border-indigo-100 flex flex-col items-center relative overflow-hidden">
    <div className="flex items-center justify-center mb-4 w-full">
      <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-indigo-400 opacity-60"></div>
      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-400 opacity-60"></div>
      <h3 className="text-xl font-bold text-indigo-900">Tu Progreso Semanal</h3>
    </div>
    
    <div className="w-48 h-48 relative flex items-center justify-center z-10 my-2">
      <CircularProgressbar
        value={progress}
        text={`${progress}%`}
        styles={{
          path: { 
            stroke: 'url(#progressGradient)',
            strokeLinecap: 'round',
            transition: 'stroke-dashoffset 0.5s ease'
          },
          trail: {
            stroke: '#e6e8f0'
          },
          text: { 
            fill: '#4338ca', 
            fontSize: '22px',
            fontWeight: 'bold'
          },
          background: {
            fill: '#ffffff'
          }
        }}
      />
      <svg style={{ height: 0, width: 0 }}>
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
    
    <div className="mt-4 w-full flex justify-between items-center text-sm">
      <div className="flex items-center">
        <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
        <span className="text-indigo-700">Completado</span>
      </div>
      <span className="font-medium text-indigo-900">{progress}% de objetivos</span>
    </div>
    
    {/* Mensaje motivacional personalizado basado en el progreso */}
    <p className="text-center text-indigo-600 text-sm mt-4 italic">
      {progress < 30 
        ? "Cada pequeño paso es un avance importante" 
        : progress < 70 
          ? "¡Vas por buen camino! Sigue así" 
          : "¡Excelente trabajo! Tu constancia da resultados"}
    </p>
  </div>

  {/* Formulario de Chequeo Emocional - Rediseñado */}
  <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-3xl shadow-lg border border-indigo-100 relative overflow-hidden">
    <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-indigo-400 opacity-60"></div>
    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-400 opacity-60"></div>
    <div className="flex items-center mb-5">
      <div className="mr-3">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
      <div>
        <h3 className="text-xl font-bold text-indigo-900">¿Cómo te sientes hoy?</h3>
        <p className="text-indigo-600 text-sm">Tu bienestar es nuestra prioridad</p>
      </div>
    </div>
    
    <div className="mb-4 mt-2 flex justify-center">
      <div className="flex space-x-4">
        {/* Emojis de estado de ánimo para selección rápida */}
        {['😊', '😐', '😢', '😡', '😴'].map((emoji) => (
          <button 
            key={emoji}
            className="w-10 h-10 rounded-full bg-white shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center text-xl focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
    
    <textarea
      value={feeling}
      onChange={(e) => setFeeling(e.target.value)}
      className="w-full p-4 bg-white border border-indigo-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-sm transition-all duration-200 text-indigo-900"
      rows={4}
      placeholder="Cuéntanos cómo te sientes hoy y qué te ha ayudado..."
    />
    
    <div className="mt-5">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSubmit}
        className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center"
      >
        <span className="mr-2">Registrar estado de ánimo</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </motion.button>
      
      <p className="text-center text-xs text-indigo-500 mt-3">
        Tus respuestas son confidenciales y solo visibles para tu terapeuta
      </p>
    </div>
  </div>
</div>

      {/* Seguimiento de Progreso Terapéutico Semanal */}
<div className="mt-10 overflow-hidden bg-gradient-to-br from-white to-indigo-50 p-8 rounded-3xl shadow-lg border border-indigo-100">
  <div className="flex justify-between items-center mb-6">
    <div>
      <h3 className="text-2xl font-bold text-indigo-900">Tu Camino Semanal</h3>
      <p className="text-indigo-600 mt-1 font-medium">Cada paso cuenta en tu bienestar</p>
    </div>
    <div className="bg-indigo-100 p-2 rounded-lg">
      <button className="text-indigo-700 hover:text-indigo-900 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      </button>
    </div>
  </div>

  <div className="grid grid-cols-7 gap-4">
    {weekDays.map((day, index) => {
      const completed = completedChallenges[index] > 0;
      const missed = missedChallenges[index] > 0 && !completed;
      const today = new Date().getDay() === index;
      const isWeekend = index === 5 || index === 6;
      
      // Variable styles based on status
      let cardBaseStyle = "relative group flex flex-col items-center justify-center p-4 rounded-2xl transition-all duration-300";
      let statusLabel = "";
      let progressCircle = "";
      
      if (completed) {
        cardBaseStyle += " bg-gradient-to-br from-teal-100 to-teal-50 shadow-sm text-teal-800";
        statusLabel = "Completado";
        progressCircle = "bg-teal-500";
      } else if (missed) {
        cardBaseStyle += " bg-gradient-to-br from-amber-100 to-amber-50 shadow-sm text-amber-800";
        statusLabel = "Pendiente";
        progressCircle = "bg-amber-400";
      } else {
        cardBaseStyle += " bg-white shadow-sm text-gray-600";
        statusLabel = "Sin actividad";
        progressCircle = "bg-gray-300";
      }
      
      if (today) {
        cardBaseStyle += " ring-2 ring-indigo-400 ring-offset-2";
      }
      
      if (isWeekend) {
        cardBaseStyle += " bg-opacity-90";
      }

      return (
        <div 
          key={day} 
          className={`${cardBaseStyle} hover:shadow-md hover:transform hover:-translate-y-1`}
        >
          <div className="absolute top-2 left-2 w-1 h-1 rounded-full bg-indigo-400 opacity-60"></div>
          <div className="absolute top-2 right-2 w-1 h-1 rounded-full bg-indigo-400 opacity-60"></div>
          
          {/* Day name */}
          <span className={`text-sm font-bold ${isWeekend ? 'text-indigo-500' : ''}`}>
            {day.substring(0, 3)}
          </span>
          
          {/* Progress indicator */}
          <div className="my-2 w-full flex justify-center">
            <div className={`${progressCircle} w-5 h-5 rounded-full flex items-center justify-center`}>
              {completed && <div className="w-2 h-2 rounded-full bg-white"></div>}
            </div>
          </div>
          
          {/* Status label - visible on hover */}
          <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity mt-1">
            {statusLabel}
          </span>
        </div>
      );
    })}
  </div>
  
  {/* Progress bar */}
  <div className="mt-8 mb-4">
    <div className="flex justify-between text-sm text-indigo-700 mb-2">
      <span>Progreso semanal</span>
      <span className="font-bold">
        {completedChallenges.filter(count => count > 0).length}/{weekDays.length}
      </span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div 
        className="bg-gradient-to-r from-indigo-500 to-teal-500 h-2.5 rounded-full transition-all duration-500" 
        style={{ width: `${(completedChallenges.filter(count => count > 0).length / weekDays.length) * 100}%` }}
      ></div>
    </div>
  </div>
  
  {/* Motivational message */}
  <p className="text-center text-indigo-600 italic text-sm mt-4">
    "La constancia es el camino hacia el bienestar mental"
  </p>
</div>

      {/* Lista de Chequeos Previos */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">Tus Chequeos Previos</h3>
        {checks.length === 0 ? (
          <p className="text-gray-500">Aún no hay chequeos registrados.</p>
        ) : (
          <ul className="space-y-4">
            {checks.map((check) => (
              <li key={check.id} className="bg-gray-100 p-4 rounded-md">
                <p className="text-sm text-gray-600">
                  {new Date(check.date).toLocaleDateString()}
                </p>
                <p className="mt-1">{check.feeling}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ProgressAndCheck;