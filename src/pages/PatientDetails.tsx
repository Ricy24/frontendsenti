// src/pages/PatientDetails.tsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

const PatientDetails = () => {
  const { patientId } = useParams();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get(`/psychologist/patient/${patientId}/`);
        setPatient(response.data);
      } catch (err) {
        console.error('Error cargando detalles del paciente:', err);
        setError('No se pudo cargar los detalles del paciente.');
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [patientId]);

  if (loading) return <div className="text-center py-10">Cargando...</div>;
  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;
  if (!patient) return <div className="text-center py-10">Paciente no encontrado</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Detalles del Paciente: {patient.name}</h1>

      {/* Información General */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Información General</h2>
        <p><span className="font-semibold">Nombre:</span> {patient.name}</p>
        <p><span className="font-semibold">Email:</span> {patient.email}</p>
        <p>
          <span className="font-semibold">Estado de Ánimo Actual:</span> {patient.stats.mood}
        </p>
      </section>

      {/* Historial de Estado de Ánimo */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Historial de Estado de Ánimo</h2>
        {patient.mood_history && patient.mood_history.length > 0 ? (
          <ul className="divide-y">
            {patient.mood_history.map((m: any, index: number) => (
              <li key={index} className="py-2">
                <span className="font-semibold">{m.mood}</span> - {new Date(m.date).toLocaleDateString()}
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay historial de estado de ánimo.</p>
        )}
      </section>

      {/* Estadísticas Rápidas */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Estadísticas Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-bold">{patient.quick_stats.completed_sessions}</p>
            <p>Sesiones Completadas</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{patient.quick_stats.streak_days}</p>
            <p>Días Consecutivos</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{patient.quick_stats.total_time_hours}</p>
            <p>Horas Totales</p>
          </div>
        </div>
      </section>

      {/* Próximas Citas */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Próximas Citas</h2>
        {patient.stats.next_appointments && patient.stats.next_appointments.length > 0 ? (
          <ul className="divide-y">
            {patient.stats.next_appointments.map((appt: any, index: number) => (
              <li key={index} className="py-3">
                <p className="font-semibold">{appt.title}</p>
                <p className="text-sm text-gray-600">
                  {appt.type} - {new Date(appt.date).toLocaleString()}
                </p>
                <p className="mt-1">{appt.description}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay citas programadas.</p>
        )}
      </section>

      {/* Tests Realizados */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Tests Realizados</h2>
        {patient.psychological_tests && patient.psychological_tests.length > 0 ? (
          <ul className="divide-y">
            {patient.psychological_tests.map((test: any, index: number) => (
              <li key={index} className="py-3">
                <p className="font-semibold">{test.name}</p>
                <p className="text-sm text-gray-600">
                  Puntuación: {test.score} - Completado el: {new Date(test.completed_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No se han realizado tests.</p>
        )}
      </section>

      {/* Retos Completados */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Retos Completados</h2>
        {patient.challenges && patient.challenges.length > 0 ? (
          <ul className="divide-y">
            {patient.challenges.map((challenge: any, index: number) => (
              <li key={index} className="py-3">
                <p className="font-semibold">{challenge.title}</p>
                <p className="text-sm text-gray-600">
                  Dificultad: {challenge.difficulty} - Completado: {challenge.completed ? 'Sí' : 'No'}
                </p>
                <p className="mt-1">{challenge.description}</p>
                {challenge.response && (
                  <p className="mt-1">
                    <span className="font-semibold">Respuesta:</span> {challenge.response}
                  </p>
                )}
                <p className="text-xs text-gray-500">Fecha: {new Date(challenge.date).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No se han completado retos.</p>
        )}
      </section>

      {/* Checks Emocionales */}
      <section className="mb-8 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">Checks Emocionales</h2>
        {patient.emotional_checks && patient.emotional_checks.length > 0 ? (
          <ul className="divide-y">
            {patient.emotional_checks.map((check: any, index: number) => (
              <li key={index} className="py-2">
                <p>
                  <span className="font-semibold">Sentimiento:</span> {check.feeling}
                </p>
                <p className="text-sm text-gray-600">
                  Fecha: {new Date(check.date).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No se han registrado checks emocionales.</p>
        )}
      </section>
    </div>
  );
};

export default PatientDetails;
