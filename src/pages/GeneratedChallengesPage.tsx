import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { motion } from "framer-motion";
import { CheckCircle, PlayCircle } from "lucide-react";

const GeneratedChallengesPage = () => {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const response = await api.get("/therapy/challenges/");
        setChallenges(response.data.challenges.slice(0, 5)); // Limitar a 5 retos
        setError(null);
      } catch (error) {
        console.error("Error al obtener retos:", error);
        setError("No se pudieron cargar los retos. Por favor, intenta de nuevo más tarde.");
      } finally {
        setLoading(false);
      }
    };
    fetchChallenges();
  }, []);

  const handleStartChallenge = (challengeId: number) => {
    navigate(`/dashboard/challenge/${challengeId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-red-600 text-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-8 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gray-800 text-white rounded-full px-6 py-2 mb-8 text-center inline-block"
        >
          <h1 className="text-xl font-semibold">Día 1: Conociéndonos</h1>
        </motion.div>

        <div className="relative">
          <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-green-300 to-purple-300 z-0">
            <div className="absolute inset-0 w-full h-full border-l-2 border-dashed border-gray-300"></div>
          </div>

          <div className="space-y-12 relative z-10">
            {challenges.length > 0 ? (
              challenges.map((challenge: any, index: number) => (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className={`flex items-center gap-4 ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}
                >
                  <div className="flex-1 text-center">
                    <p className="text-sm font-semibold text-gray-600 flex items-center justify-center gap-1">
                      <span className="text-yellow-500">⚡</span> Reto {index + 1}
                    </p>
                  </div>
                  <div className="flex-1 flex items-center gap-4">
                    <div className="relative">
                      <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-gray-500">🎮</span>
                      </div>
                      {challenge.completed && (
                        <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-1">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-800">{challenge.title}</h3>
                      <p className="text-sm text-gray-600">{challenge.description}</p>
                      <div className="mt-2">
                        {challenge.completed ? (
                          <span className="inline-block px-4 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                            COMPLETADO
                          </span>
                        ) : (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-2 px-4 py-1 bg-orange-500 text-white rounded-full text-sm font-medium"
                            onClick={() => handleStartChallenge(challenge.id)}
                          >
                            <PlayCircle className="w-4 h-4" />
                            INICIAR
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="text-gray-600 text-center text-lg">
                No hay retos disponibles en este momento.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneratedChallengesPage;