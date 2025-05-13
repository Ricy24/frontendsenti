import React, { useState, useEffect, useCallback, ChangeEvent, FormEvent } from 'react';
import { Calendar, momentLocalizer, Event } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'moment/locale/es'; // Import Spanish locale for moment
import { toast } from 'react-toastify';
import { Loader2, Calendar as CalendarIcon, Clock, Plus, Edit2, Trash2, Save, X } from 'lucide-react';

// Importa las funciones API actualizadas y la interfaz
import {
    fetchCalendarEvents, // Para la pestaña de citas
    getAvailability,
    createAvailability,
    updateAvailability,
    deleteAvailability,
    Availability // Importa la interfaz
} from '../services/api'; // Ajusta la ruta

// Configura Moment.js para usar español globalmente para react-big-calendar
moment.locale('es');

// Tipos locales
interface CalendarAppointmentEvent extends Event {
  resource?: any; // Puedes añadir datos extra si los necesitas en el evento
  title: string;
}

interface AppointmentData { // Datos que vienen de fetchCalendarEvents
    id: string;
    title: string;
    start_time: string; // ISO string
    end_time: string; // ISO string
    // Añade otros campos si fetchCalendarEvents los devuelve y los necesitas
    patientName?: string;
    role?: string; // Para filtrar si es necesario
}

// Mapa para traducir nombres de días
const dayNameToSpanish: { [key: string]: string } = {
    Monday: 'Lunes',
    Tuesday: 'Martes',
    Wednesday: 'Miércoles',
    Thursday: 'Jueves',
    Friday: 'Viernes',
    Saturday: 'Sábado',
    Sunday: 'Domingo',
};
const spanishToDayName: { [key: string]: string } = {
    Lunes: 'Monday',
    Martes: 'Tuesday',
    Miércoles: 'Wednesday',
    Jueves: 'Thursday',
    Viernes: 'Friday',
    Sábado: 'Saturday',
    Domingo: 'Sunday',
}

// Orden deseado de los días
const orderedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Configura el localizador de Moment.js para react-big-calendar
const localizer = momentLocalizer(moment);

// --- Componente Principal ---
const PsychologistAvailabilityManager: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'appointments' | 'availability'>('appointments');
    const [appointments, setAppointments] = useState<AppointmentData[]>([]);
    const [availabilityList, setAvailabilityList] = useState<Availability[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Estados para la gestión de disponibilidad
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false); // Para CUD
    const [editingSlotId, setEditingSlotId] = useState<number | null>(null); // ID del slot en edición
    const [editingSlotData, setEditingSlotData] = useState<{ start_time: string; end_time: string }>({ start_time: '', end_time: '' });
    const [addingSlotDay, setAddingSlotDay] = useState<string | null>(null); // Día para el que se añade ('Monday', etc.)
    const [newSlotData, setNewSlotData] = useState<{ start_time: string; end_time: string }>({ start_time: '', end_time: '' });

    // --- Carga de Datos Inicial ---
    const loadData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Obtener citas y disponibilidad en paralelo
            const [eventsData, availabilityData] = await Promise.all([
                fetchCalendarEvents(), // Asume que devuelve { events: [...] }
                getAvailability()      // Asume que devuelve Availability[]
            ]);

            // Procesar eventos de calendario para la vista de citas
            // Filtra eventos donde el psicólogo es el 'psychologist'
             const psychologistAppointments = (eventsData?.events || []).filter(
                 (event: any) => event.role === 'psychologist'
             );
             setAppointments(psychologistAppointments.map((event: any) => ({ // Mapea a AppointmentData
                 id: event.id, // Usa el ID del evento del calendario
                 title: event.title,
                 start_time: event.start_time,
                 end_time: event.end_time,
                 patientName: event.patient?.nombre || 'Paciente'
             })));

            // Guardar la lista de disponibilidad
            setAvailabilityList(availabilityData);

        } catch (err: any) {
            const message = err.message || 'Error al cargar datos.';
            setError(message);
            toast.error(`Error: ${message}`);
            console.error(err);
            setAppointments([]);
            setAvailabilityList([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // --- Handlers para Disponibilidad ---

    const handleTimeChange = (
        e: ChangeEvent<HTMLInputElement>,
        setter: React.Dispatch<React.SetStateAction<{ start_time: string; end_time: string }>>
    ) => {
        setter(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const validateTimes = (start: string, end: string): boolean => {
        if (!start || !end) {
            toast.error("Debes ingresar hora de inicio y fin.");
            return false;
        }
        if (start >= end) {
            toast.error("La hora de inicio debe ser anterior a la hora de fin.");
            return false;
        }
        return true;
    };

    // ADD
    const handleShowAddForm = (day: string) => {
        setAddingSlotDay(day);
        setNewSlotData({ start_time: '', end_time: '' }); // Reset form
        setEditingSlotId(null); // Cierra edición si estaba abierta
    };
    const handleCancelAdd = () => {
        setAddingSlotDay(null);
    };
    const handleSaveNewSlot = async (e: FormEvent) => {
        e.preventDefault();
        if (!addingSlotDay || !validateTimes(newSlotData.start_time, newSlotData.end_time)) return;

        setIsSubmitting(true);
        try {
            const dataToSend: Availability = {
                day_of_week: addingSlotDay,
                start_time: newSlotData.start_time,
                end_time: newSlotData.end_time,
            };
            await createAvailability(dataToSend);
            toast.success(`Horario agregado para ${dayNameToSpanish[addingSlotDay]}.`);
            setAddingSlotDay(null); // Cierra el form
            await loadData(); // Recarga la lista
        } catch (err: any) {
            const message = err.message || 'Error al guardar el horario.';
            setError(message);
            toast.error(`Error: ${message}`);
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    // EDIT
    const handleEditClick = (slot: Availability) => {
        if (!slot.id) return; // Necesita ID para editar
        setEditingSlotId(slot.id);
        setEditingSlotData({ start_time: slot.start_time, end_time: slot.end_time });
        setAddingSlotDay(null); // Cierra form de añadir si estaba abierto
    };
    const handleCancelEdit = () => {
        setEditingSlotId(null);
    };
    const handleSaveEdit = async (e: FormEvent) => {
        e.preventDefault();
        if (!editingSlotId || !validateTimes(editingSlotData.start_time, editingSlotData.end_time)) return;

        setIsSubmitting(true);
        try {
            await updateAvailability(editingSlotId, {
                start_time: editingSlotData.start_time,
                end_time: editingSlotData.end_time,
            });
            toast.success("Horario actualizado.");
            setEditingSlotId(null); // Cierra edición
            await loadData(); // Recarga lista
        } catch (err: any) {
            const message = err.message || 'Error al actualizar.';
            setError(message);
            toast.error(`Error: ${message}`);
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    // DELETE
    const handleDeleteClick = async (slotId?: number) => {
        if (!slotId) return;
        // Confirmación
        if (!window.confirm("¿Estás seguro de que quieres eliminar este horario?")) {
            return;
        }

        setIsSubmitting(true);
        try {
            await deleteAvailability(slotId);
            toast.success("Horario eliminado.");
            // Opcional: Actualizar estado localmente para UI más rápida
            // setAvailabilityList(prev => prev.filter(s => s.id !== slotId));
            await loadData(); // Recarga la lista para confirmar desde el backend
        } catch (err: any) {
            const message = err.message || 'Error al eliminar.';
            setError(message);
            toast.error(`Error: ${message}`);
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Preparar Eventos para react-big-calendar ---
    const calendarEvents: CalendarAppointmentEvent[] = appointments.map((appt) => ({
        title: `${appt.title}${appt.patientName ? ` - ${appt.patientName}` : ''}`,
        start: new Date(appt.start_time),
        end: new Date(appt.end_time),
        allDay: false,
        resource: appt, // Guardar datos originales si se necesitan en `onSelectEvent`, etc.
    }));

    // --- Renderizado ---
    return (
        <div className="p-4 md:p-6 lg:p-8 bg-gradient-to-br from-teal-50 via-blue-50 to-indigo-50 min-h-[calc(100vh-theme.header.height)]"> {/* Ajusta altura si tienes header fijo */}
            <div className="bg-white p-6 rounded-2xl shadow-lg max-w-6xl mx-auto">
                {/* Pestañas */}
                <div className="mb-6 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('appointments')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'appointments'
                                    ? 'border-teal-500 text-teal-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            <CalendarIcon className="inline-block w-5 h-5 mr-1.5 align-text-bottom" />
                            Calendario de Citas
                        </button>
                        <button
                            onClick={() => setActiveTab('availability')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'availability'
                                    ? 'border-teal-500 text-teal-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            <Clock className="inline-block w-5 h-5 mr-1.5 align-text-bottom" />
                            Gestionar Disponibilidad Semanal
                        </button>
                    </nav>
                </div>

                {/* Indicador de Carga General */}
                {isLoading && (
                    <div className="flex items-center justify-center py-10 text-gray-500">
                        <Loader2 className="w-6 h-6 animate-spin mr-2" />
                        Cargando datos...
                    </div>
                )}

                {/* Contenido de la Pestaña */}
                {!isLoading && (
                    <>
                        {/* Pestaña de Citas */}
                        {activeTab === 'appointments' && (
                            <div>
                                <h2 className="text-2xl font-semibold text-gray-800 mb-4">Calendario de Citas</h2>
                                {appointments.length > 0 ? (
                                    <Calendar
                                        localizer={localizer}
                                        events={calendarEvents}
                                        startAccessor="start"
                                        endAccessor="end"
                                        style={{ height: '60vh', minHeight: '500px' }}
                                        messages={{ // Traducciones básicas
                                            next: "Sig",
                                            previous: "Ant",
                                            today: "Hoy",
                                            month: "Mes",
                                            week: "Semana",
                                            day: "Día",
                                            agenda: "Agenda",
                                            date: "Fecha",
                                            time: "Hora",
                                            event: "Evento",
                                            noEventsInRange: "No hay eventos en este rango.",
                                            showMore: total => `+ Ver más (${total})`
                                        }}
                                        culture='es' // Asegura que use español
                                    />
                                ) : (
                                    <p className="text-gray-600 mt-4 text-center py-10 bg-gray-50 rounded-lg">
                                        No tienes citas programadas en el calendario.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Pestaña de Disponibilidad */}
                        {activeTab === 'availability' && (
                            <div>
                                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Gestionar Disponibilidad Semanal</h2>
                                <p className='text-sm text-gray-500 mb-6 -mt-4'>Define los bloques de tiempo en los que estarás disponible para recibir citas cada semana.</p>

                                {/* Contenedor Principal de Disponibilidad */}
                                <div className="space-y-6">
                                    {orderedDays.map((dayKey) => (
                                        <div key={dayKey} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <div className="flex justify-between items-center mb-3">
                                                <h3 className="text-lg font-semibold text-gray-700">{dayNameToSpanish[dayKey]}</h3>
                                                {/* Botón para mostrar el form de añadir PARA ESTE DÍA */}
                                                {addingSlotDay !== dayKey && (
                                                    <button
                                                        onClick={() => handleShowAddForm(dayKey)}
                                                        className="text-sm text-teal-600 hover:text-teal-800 font-medium flex items-center gap-1"
                                                        disabled={isSubmitting || editingSlotId !== null}
                                                    >
                                                        <Plus size={16} /> Agregar Horario
                                                    </button>
                                                )}
                                            </div>

                                            {/* Formulario para Añadir Nuevo Slot (condicional) */}
                                            {addingSlotDay === dayKey && (
                                                <form onSubmit={handleSaveNewSlot} className="bg-white p-3 rounded-md border border-teal-200 mb-4 space-y-3 animate-fade-in">
                                                     <p className="text-sm font-medium text-gray-700">Nuevo horario para {dayNameToSpanish[dayKey]}:</p>
                                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                                                        <div>
                                                            <label htmlFor={`new_start_time_${dayKey}`} className="block text-xs font-medium text-gray-600">Inicio</label>
                                                            <input
                                                                type="time"
                                                                id={`new_start_time_${dayKey}`}
                                                                name="start_time"
                                                                value={newSlotData.start_time}
                                                                onChange={(e) => handleTimeChange(e, setNewSlotData)}
                                                                className="mt-1 block w-full border border-gray-300 rounded px-2 py-1.5 text-sm shadow-sm focus:ring-teal-500 focus:border-teal-500"
                                                                required
                                                                step="1800" // Pasos de 30 min
                                                            />
                                                        </div>
                                                        <div>
                                                             <label htmlFor={`new_end_time_${dayKey}`} className="block text-xs font-medium text-gray-600">Fin</label>
                                                            <input
                                                                type="time"
                                                                id={`new_end_time_${dayKey}`}
                                                                name="end_time"
                                                                value={newSlotData.end_time}
                                                                onChange={(e) => handleTimeChange(e, setNewSlotData)}
                                                                className="mt-1 block w-full border border-gray-300 rounded px-2 py-1.5 text-sm shadow-sm focus:ring-teal-500 focus:border-teal-500"
                                                                required
                                                                step="1800"
                                                            />
                                                        </div>
                                                        <div className="flex gap-2 sm:col-span-1 justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={handleCancelAdd}
                                                                className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
                                                                disabled={isSubmitting}
                                                            >
                                                                Cancelar
                                                            </button>
                                                            <button
                                                                type="submit"
                                                                className="px-3 py-1.5 text-xs font-medium text-white bg-teal-600 rounded hover:bg-teal-700 flex items-center gap-1 disabled:opacity-50"
                                                                disabled={isSubmitting}
                                                            >
                                                                {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin"/> : <Save size={12}/>} Guardar
                                                            </button>
                                                        </div>
                                                    </div>
                                                </form>
                                            )}

                                            {/* Lista de Slots Existentes para este Día */}
                                            <div className="space-y-2">
                                                {availabilityList.filter(slot => slot.day_of_week === dayKey).length === 0 && addingSlotDay !== dayKey && (
                                                    <p className="text-sm text-gray-500 italic px-2">No hay horarios definidos para este día.</p>
                                                )}
                                                {availabilityList.filter(slot => slot.day_of_week === dayKey).map((slot) => (
                                                    slot.id && editingSlotId === slot.id ? (
                                                        /* Formulario de Edición Inline */
                                                        <form key={`edit-${slot.id}`} onSubmit={handleSaveEdit} className="bg-white p-3 rounded-md border border-blue-200 flex flex-wrap items-end gap-3 animate-fade-in">
                                                            <span className="text-sm font-medium text-blue-700 mr-2 hidden sm:inline">Editando:</span>
                                                            <div className="flex-grow">
                                                                <label htmlFor={`edit_start_time_${slot.id}`} className="block text-xs font-medium text-gray-600">Inicio</label>
                                                                <input
                                                                    type="time"
                                                                    id={`edit_start_time_${slot.id}`}
                                                                    name="start_time"
                                                                    value={editingSlotData.start_time}
                                                                    onChange={(e) => handleTimeChange(e, setEditingSlotData)}
                                                                    className="mt-1 block w-full border border-gray-300 rounded px-2 py-1.5 text-sm shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                                                    required
                                                                    step="1800"
                                                                />
                                                            </div>
                                                            <div className="flex-grow">
                                                                <label htmlFor={`edit_end_time_${slot.id}`} className="block text-xs font-medium text-gray-600">Fin</label>
                                                                <input
                                                                    type="time"
                                                                    id={`edit_end_time_${slot.id}`}
                                                                    name="end_time"
                                                                    value={editingSlotData.end_time}
                                                                    onChange={(e) => handleTimeChange(e, setEditingSlotData)}
                                                                    className="mt-1 block w-full border border-gray-300 rounded px-2 py-1.5 text-sm shadow-sm focus:ring-blue-500 focus:border-blue-500"
                                                                    required
                                                                    step="1800"
                                                                />
                                                            </div>
                                                            <div className="flex gap-2 flex-shrink-0 self-end">
                                                                <button
                                                                    type="button"
                                                                    onClick={handleCancelEdit}
                                                                    className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                                                                    disabled={isSubmitting}
                                                                    title="Cancelar Edición"
                                                                > <X size={16} /> </button>
                                                                <button
                                                                    type="submit"
                                                                    className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded disabled:opacity-50"
                                                                    disabled={isSubmitting}
                                                                    title="Guardar Cambios"
                                                                > {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save size={16}/>} </button>
                                                            </div>
                                                        </form>
                                                    ) : (
                                                        /* Vista Normal del Slot */
                                                        <div key={slot.id || `slot-${dayKey}-${slot.start_time}`} className="flex justify-between items-center bg-white p-2 rounded-md border border-gray-100 text-sm">
                                                            <span className="font-mono text-gray-700">
                                                                {moment(slot.start_time, "HH:mm:ss").format("HH:mm")} - {moment(slot.end_time, "HH:mm:ss").format("HH:mm")}
                                                            </span>
                                                            <div className="flex gap-1">
                                                                <button
                                                                    onClick={() => handleEditClick(slot)}
                                                                    className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded disabled:opacity-50"
                                                                    disabled={isSubmitting || editingSlotId !== null || addingSlotDay !== null}
                                                                    title="Editar Horario"
                                                                > <Edit2 size={14} /> </button>
                                                                <button
                                                                    onClick={() => handleDeleteClick(slot.id)}
                                                                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-100 rounded disabled:opacity-50"
                                                                    disabled={isSubmitting || editingSlotId !== null || addingSlotDay !== null}
                                                                    title="Eliminar Horario"
                                                                > <Trash2 size={14} /> </button>
                                                            </div>
                                                        </div>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default PsychologistAvailabilityManager;