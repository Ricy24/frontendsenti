// src/psicologia/dashboard/components/PsychologistDashboard.tsx
// Archivo movido desde src/psicologia/PsychologistDashboard.tsx

import React, { useState, useEffect, useCallback, ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
    MessageCircle, Video, X, ChevronUp, ChevronDown, Edit, Save, User, Mail, Phone, Globe,
    Calendar as CalendarIcon, Briefcase, Award, Languages, CheckSquare, Image as ImageIcon, Loader2, Info, Users, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { AxiosError } from 'axios';

// === Servicios API (sin cambios) ===
import api, {
    getUserInfo,
    getPsychologistProfile,
    updatePsychologistProfile,
    getSpecialties,
    getLanguages,
    getPsychologistPatients,
    fetchCalendarEvents,
    // getTherapyDetails, // Placeholder
} from '../../services/api';

// === Componentes Internos (Asume que existen) ===
import ChatComponent from '../../components/Chat/ChatComponent';

// === NUEVAS IMPORTACIONES ===
import SessionCompletedChallenges from '../SessionCompleted'; // Ajusta la ruta si es necesario
import Modal from '../moda'; // <-- NECESITAS UN COMPONENTE MODAL AQUÍ
import InputField from './InputField';
import TextareaField from './TextareaField';
import CheckboxGroup from './CheckboxGroup';

// --- Tipos (sin cambios) ---
// ...existing code...

// --- Componentes Reutilizables (Sin cambios) ---
// ...existing code...

// --- Lógica principal y export ---
const PsychologistDashboard = () => {
  // ...existing code...
};

export default PsychologistDashboard;
