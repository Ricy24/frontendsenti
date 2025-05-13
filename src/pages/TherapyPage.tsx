import React, { useState, useEffect } from 'react';
import { fetchUserTherapies, fetchScreeningQuestions, submitScreeningAssessment, ScreeningQuestion, ScreeningResponse, ScreeningResult } from '../services/api';
import { Loader2 } from 'lucide-react';

const TherapyPage: React.FC = () => {
  const [questions, setQuestions] = useState<ScreeningQuestion[]>([]);
  const [responses, setResponses] = useState<Record<number, number>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [therapyId, setTherapyId] = useState<number | null>(null);
  const [therapyType, setTherapyType] = useState<'individual' | 'couple' | 'family'>('individual');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScreeningResult | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);

      try {
        const therapies = await fetchUserTherapies();
        if (therapies.length === 0) {
          setError('No tienes terapias activas.');
          setLoading(false);
          return;
        }

        const selectedTherapyId = therapies[0].id;
        setTherapyId(selectedTherapyId);

        const questionsData = await fetchScreeningQuestions(selectedTherapyId, therapyType);
        setQuestions(questionsData.questions);
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [therapyType]);

  const handleResponseChange = (questionId: number, score: number) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: score,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitAssessment = async () => {
    setError(null);
    try {
      if (Object.keys(responses).length !== questions.length) {
        setError('Por favor, responde todas las preguntas.');
        return;
      }
      if (!therapyId) {
        setError('No hay terapia seleccionada.');
        return;
      }

      const formattedResponses: ScreeningResponse[] = questions.map((q) => ({
        question_id: q.question_id,
        score: responses[q.question_id] ?? 0,
      }));

      const params: ScreeningAssessmentParams = {
        terapia: therapyId,
        therapy_type: therapyType,
        responses: formattedResponses,
      };

      const result = await submitScreeningAssessment(params);
      setResult(result);
      setResponses({});
    } catch (err: any) {
      setError(err.message || 'Error al enviar la evaluación.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
        <p>Cargando evaluación...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 flex items-center justify-center">
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded mb-4 absolute top-4 w-full max-w-2xl">
          <p>{error}</p>
        </div>
      )}

      {!result && questions.length > 0 && (
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-3xl font-bold mb-6 text-center">Evaluación Emocional Inicial</h1>
          <p className="mb-4 text-center">
            Responde según la frecuencia con la que experimentas cada situación:
          </p>
          <div className="mb-6">
            <label className="mr-2">Tipo de terapia:</label>
            <select
              value={therapyType}
              onChange={(e) => setTherapyType(e.target.value as 'individual' | 'couple' | 'family')}
              className="border rounded p-2"
            >
              <option value="individual">Individual</option>
              <option value="couple">Pareja</option>
              <option value="family">Familiar</option>
            </select>
          </div>

          {/* Mostrar una pregunta a la vez */}
          {questions[currentQuestionIndex] && (
            <div className="mb-6">
              <p className="text-lg mb-4 text-center font-medium">
                Pregunta {currentQuestionIndex + 1} de {questions.length}
              </p>
              <p className="text-lg mb-4">{questions[currentQuestionIndex].text}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {[0, 1, 2, 3, 4].map((score) => (
                  <button
                    key={score}
                    onClick={() => handleResponseChange(questions[currentQuestionIndex].question_id, score)}
                    className={`px-4 py-2 rounded text-sm ${
                      responses[questions[currentQuestionIndex].question_id] === score
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 hover:bg-gray-300'
                    }`}
                  >
                    {score === 0
                      ? 'Nunca'
                      : score === 1
                      ? 'Rara vez'
                      : score === 2
                      ? 'A veces'
                      : score === 3
                      ? 'A menudo'
                      : 'Siempre'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Navegación */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePreviousQuestion}
              className={`px-4 py-2 rounded ${
                currentQuestionIndex === 0
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
              disabled={currentQuestionIndex === 0}
            >
              Anterior
            </button>
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={handleNextQuestion}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Siguiente
              </button>
            ) : (
              <button
                onClick={handleSubmitAssessment}
                className={`px-4 py-2 rounded ${
                  Object.keys(responses).length !== questions.length
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
                disabled={Object.keys(responses).length !== questions.length}
              >
                Enviar Evaluación
              </button>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className="max-w-2xl mx-auto text-center bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-3xl font-bold mb-4">¡Evaluación Completada!</h1>
          <p className="mb-4">Aquí está tu perfil emocional:</p>
          <div className="text-left">
            {Object.keys(result.profile.high_priority).length > 0 && (
              <div>
                <h2 className="text-xl font-semibold">Prioridad alta:</h2>
                <ul className="list-disc pl-5">
                  {Object.entries(result.profile.high_priority).map(([cat, score]) => (
                    <li key={cat}>
                      {cat}: {score} puntos
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Object.keys(result.profile.moderate_priority).length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mt-4">Prioridad moderada:</h2>
                <ul className="list-disc pl-5">
                  {Object.entries(result.profile.moderate_priority).map(([cat, score]) => (
                    <li key={cat}>
                      {cat}: {score} puntos
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Object.keys(result.profile.low_priority).length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mt-4">Prioridad baja:</h2>
                <ul className="list-disc pl-5">
                  {Object.entries(result.profile.low_priority).map(([cat, score]) => (
                    <li key={cat}>
                      {cat}: {score} puntos
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.recommended_challenges.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mt-4">Retos recomendados:</h2>
                <ul className="list-disc pl-5">
                  {result.recommended_challenges.map((challenge, index) => (
                    <li key={index}>
                      <strong>{challenge.title}</strong> ({challenge.duration_minutes} min):{' '}
                      {challenge.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TherapyPage;