import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchUserTherapies,
  fetchScreeningQuestions,
  submitScreeningAssessment,
  ScreeningQuestion,
  ScreeningResponse,
  ScreeningResult,
} from '../../services/api';
import { Loader2, Shield, ArrowLeft, ArrowRight, Check, Moon, Sun, Star } from 'lucide-react';

const InitialAssessmentPage: React.FC = () => {
  const [questions, setQuestions] = useState<ScreeningQuestion[]>([]);
  const [responses, setResponses] = useState<Record<number, number>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [therapyId, setTherapyId] = useState<number | null>(null);
  const [therapyType, setTherapyType] = useState<'individual' | 'couple' | 'family'>('individual');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScreeningResult | null>(null);
  const navigate = useNavigate();

  // Labels para las respuestas
  const responseLabels = ['Nunca', 'Rara vez', 'A veces', 'A menudo', 'Siempre'];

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

        const selectedTherapy = therapies[0];
        setTherapyId(selectedTherapy.id);
        setTherapyType(selectedTherapy.therapy_type);

        const questionsData = await fetchScreeningQuestions(selectedTherapy.id, selectedTherapy.therapy_type);
        setQuestions(questionsData.questions);
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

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

      const params = {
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

  const progressPercentage = questions.length > 0 
    ? ((currentQuestionIndex + 1) / questions.length) * 100 
    : 0;

  // Renderizado cuando está cargando
  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-4">
        <div className="relative bg-white p-8 rounded-xl shadow-lg flex flex-col items-center max-w-md w-full border border-blue-100 overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-blue-600 to-blue-400"></div>
          <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-blue-100 opacity-30"></div>
          <div className="absolute -bottom-16 -left-8 w-32 h-32 rounded-full bg-blue-100 opacity-30"></div>
          
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
          <p className="text-lg font-medium text-gray-700">Preparando tu evaluación</p>
          <p className="text-sm text-gray-500 mt-2 text-center">Estamos configurando tu experiencia personalizada</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-4 md:p-6 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-blue-200 opacity-10 mix-blend-multiply"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-blue-200 opacity-10 mix-blend-multiply"></div>
        <div className="absolute top-1/4 right-1/3 w-32 h-32 rounded-full bg-indigo-200 opacity-10 mix-blend-multiply"></div>
        
        {/* Tiny stars/decorations */}
        <div className="hidden md:block absolute top-20 right-20">
          <Star className="w-4 h-4 text-blue-200" />
        </div>
        <div className="hidden md:block absolute bottom-32 left-24">
          <Moon className="w-5 h-5 text-blue-200" />
        </div>
        <div className="hidden md:block absolute top-1/3 left-24">
          <Sun className="w-4 h-4 text-blue-200" />
        </div>
      </div>

      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-50 border border-red-100 text-red-700 p-3 rounded-md shadow-lg max-w-md w-full z-50 flex items-center">
          <div className="mr-3 flex-shrink-0">
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <p>{error}</p>
        </div>
      )}

      {!result && questions.length > 0 && (
        <div className="max-w-2xl w-full mx-auto bg-white p-5 md:p-8 rounded-xl shadow-md border border-blue-100 relative z-10">
          {/* Detalle visual superior */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 via-blue-600 to-blue-400 rounded-t-xl"></div>
          
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-50 p-2 rounded-lg mr-3">
              <Shield className="text-blue-600 w-5 h-5" />
            </div>
            <h1 className="text-xl md:text-2xl font-medium text-gray-800">Evaluación Emocional</h1>
          </div>

          <div className="mb-6 bg-gradient-to-r from-blue-50 to-slate-50 p-4 rounded-lg border-l-4 border-blue-300">
            <p className="text-center text-gray-700 text-sm md:text-base">
              Esta evaluación nos permitirá comprender mejor tus necesidades.
              Responde con calma y sinceridad. Tus respuestas son confidenciales.
            </p>
          </div>

          <div className="mb-6">
            <div className="flex justify-between text-xs text-gray-500 mb-1 px-1">
              <span>Progreso</span>
              <span className="font-medium">{currentQuestionIndex + 1} de {questions.length}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-400 h-2 transition-all duration-300 ease-out" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {questions[currentQuestionIndex] && (
            <div className="mb-8">
              <div className="p-5 rounded-lg bg-gradient-to-b from-slate-50 to-blue-50 border border-blue-100 shadow-sm mb-6">
                <p className="text-base md:text-lg text-center text-gray-700">
                  {questions[currentQuestionIndex].text}
                </p>
              </div>
              
              {/* Versión móvil - respuestas en columna */}
              <div className="block md:hidden space-y-2">
                {[0, 1, 2, 3, 4].map((score) => {
                  const isSelected = responses[questions[currentQuestionIndex].question_id] === score;
                  return (
                    <button
                      key={score}
                      onClick={() => handleResponseChange(questions[currentQuestionIndex].question_id, score)}
                      className={`flex items-center justify-between w-full p-3 rounded-lg transition-all duration-200 ${
                        isSelected 
                          ? 'bg-blue-100 border border-blue-300 text-blue-700 shadow-sm' 
                          : 'bg-white border border-slate-200 text-gray-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base font-medium">{responseLabels[score]}</span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full border-2 border-blue-500 flex items-center justify-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              
              {/* Versión desktop - respuestas en grid */}
              <div className="hidden md:grid grid-cols-5 gap-3">
                {[0, 1, 2, 3, 4].map((score) => {
                  const isSelected = responses[questions[currentQuestionIndex].question_id] === score;
                  return (
                    <button
                      key={score}
                      onClick={() => handleResponseChange(questions[currentQuestionIndex].question_id, score)}
                      className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg transition-all duration-200 ${
                        isSelected 
                          ? 'bg-blue-100 border border-blue-300 text-blue-700 shadow-sm' 
                          : 'bg-white border border-slate-200 text-gray-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm font-medium">{responseLabels[score]}</span>
                      {isSelected && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center">
            <button
              onClick={handlePreviousQuestion}
              className={`px-4 py-2 rounded-lg flex items-center transition-colors ${
                currentQuestionIndex === 0
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span>Anterior</span>
            </button>

            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={handleNextQuestion}
                className="px-4 py-2 rounded-lg flex items-center transition-colors bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 hover:shadow-md"
              >
                <span>Siguiente</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            ) : (
              <button
                onClick={handleSubmitAssessment}
                className={`px-4 py-2 rounded-lg flex items-center transition-colors ${
                  Object.keys(responses).length !== questions.length
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 hover:shadow-md'
                }`}
                disabled={Object.keys(responses).length !== questions.length}
              >
                <span>Finalizar</span>
                <Check className="w-4 h-4 ml-1" />
              </button>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className="max-w-2xl w-full mx-auto bg-white p-6 md:p-8 rounded-xl shadow-md border border-blue-100 relative z-10">
          {/* Detalle visual superior */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 via-blue-600 to-blue-400 rounded-t-xl"></div>
          
          <div className="text-center mb-6">
            <div className="inline-flex justify-center items-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 mb-4 shadow-inner">
              <Check className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-xl md:text-2xl font-medium text-gray-800">Evaluación Completada</h1>
            <p className="text-gray-600 mt-2 text-sm md:text-base px-4">
              Gracias por completar esta evaluación. Los resultados nos ayudarán a enfocar tu proceso terapéutico.
            </p>
          </div>

          <div className="mb-6 bg-gradient-to-r from-slate-50 to-blue-50 p-5 rounded-lg border border-blue-100 shadow-sm">
            <h2 className="text-lg font-medium text-gray-700 mb-4">Resultados de tu evaluación</h2>
            
            {result.profile.high_priority.length > 0 && (
              <div className="mb-5 bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                <h3 className="font-medium text-gray-700 flex items-center mb-2 text-sm md:text-base">
                  <div className="w-3 h-3 bg-red-400 rounded-full mr-2"></div>
                  Prioridad alta
                </h3>
                <ul className="pl-5 space-y-1.5 text-sm md:text-base list-disc marker:text-red-300">
                  {result.profile.high_priority.map((cat) => (
                    <li key={cat} className="text-gray-700">{cat}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {result.profile.moderate_priority.length > 0 && (
              <div className="mb-5 bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                <h3 className="font-medium text-gray-700 flex items-center mb-2 text-sm md:text-base">
                  <div className="w-3 h-3 bg-amber-400 rounded-full mr-2"></div>
                  Prioridad moderada
                </h3>
                <ul className="pl-5 space-y-1.5 text-sm md:text-base list-disc marker:text-amber-300">
                  {result.profile.moderate_priority.map((cat) => (
                    <li key={cat} className="text-gray-700">{cat}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {result.profile.low_priority.length > 0 && (
              <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                <h3 className="font-medium text-gray-700 flex items-center mb-2 text-sm md:text-base">
                  <div className="w-3 h-3 bg-blue-400 rounded-full mr-2"></div>
                  Prioridad baja
                </h3>
                <ul className="pl-5 space-y-1.5 text-sm md:text-base list-disc marker:text-blue-300">
                  {result.profile.low_priority.map((cat) => (
                    <li key={cat} className="text-gray-700">{cat}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="text-center">
            <p className="text-gray-600 mb-5 text-sm md:text-base">
            Gracias por completar la evaluación. Nuestro sistema ha analizado tus respuestas y está preparando una ruta personalizada para ayudarte de la mejor manera.
            </p>
            <button
              onClick={() => navigate('/dashboard/therapy')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all shadow-sm hover:shadow-md"
            >
              Continuar a Mi Panel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InitialAssessmentPage;