import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle } from "lucide-react";

const ChallengeExecutionPage = () => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const navigate = useNavigate();

  // Estados generales del componente
  const [challenge, setChallenge] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(3);
  const [showInstructions, setShowInstructions] = useState(false);
  const [understood, setUnderstood] = useState(false);
  const [content, setContent] = useState<any>({});
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Estados específicos de cada reto (definidos en el nivel superior)
  const [clockData, setClockData] = useState<string[]>(Array(24).fill(""));
  const [tower, setTower] = useState<string[]>([]);
  const [nodes, setNodes] = useState<any[]>([]);
  const [plate, setPlate] = useState<string[]>([]);
  const [sleepHours, setSleepHours] = useState<number>(0);
  const [energy, setEnergy] = useState<number>(0);

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        const response = await api.get("/therapy/challenges/");
        const selectedChallenge = response.data.challenges.find((c: any) => c.id === parseInt(challengeId || ""));
        if (!selectedChallenge) throw new Error("Reto no encontrado");
        setChallenge(selectedChallenge);
        setContent(selectedChallenge.content || {});
        // Restaurar estados desde el contenido si existen
        if (selectedChallenge.content) {
          setClockData(selectedChallenge.content.clock || Array(24).fill(""));
          setTower(selectedChallenge.content.tower || []);
          setNodes(selectedChallenge.content.nodes || []);
          setPlate(selectedChallenge.content.plate || []);
          setSleepHours(selectedChallenge.content.sleepHours || 0);
          setEnergy(selectedChallenge.content.energy || 0);
        }
        setError(null);
      } catch (error) {
        console.error("Error al obtener el reto:", error);
        setError("No se pudo cargar el reto. Por favor, intenta de nuevo más tarde.");
      } finally {
        setLoading(false);
      }
    };
    fetchChallenge();
  }, [challengeId]);

  useEffect(() => {
    if (loading) return;
    const countdownTimer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimer);
          setShowInstructions(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(countdownTimer);
  }, [loading]);

  const handleCompleteChallenge = async () => {
    try {
      const payload = {
        minigame_id: challenge.id,
        score: 100,
        content,
      };
      await api.post("/therapy/challenges/", payload);
      navigate("/dashboard/generated-challenges");
    } catch (error) {
      console.error("Error al completar el reto:", error);
      setError("No se pudo completar el reto. Por favor, intenta de nuevo.");
    }
  };

  // Funciones de renderizado sin hooks internos
  const renderClockChallenge = () => {
    const activities = ["Trabajo", "Sueño", "Comida", "Ejercicio", "Ocio"];

    const handleDrop = (hour: number, activity: string) => {
      const newClock = [...clockData];
      newClock[hour] = activity;
      setClockData(newClock);
      setContent({ ...content, clock: newClock });
    };

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Tu Día en 24 Horas</h3>
        <div className="grid grid-cols-6 gap-2">
          {clockData.map((activity, hour) => (
            <div
              key={hour}
              className="h-12 border border-gray-300 rounded flex items-center justify-center text-sm"
              onDrop={(e) => {
                e.preventDefault();
                const droppedActivity = e.dataTransfer.getData("text");
                handleDrop(hour, droppedActivity);
              }}
              onDragOver={(e) => e.preventDefault()}
            >
              {activity || hour}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          {activities.map((activity) => (
            <div
              key={activity}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text", activity)}
              className="px-3 py-1 bg-blue-200 rounded cursor-move"
            >
              {activity}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStressTower = () => {
    const stressSources = ["Trabajo", "Familia", "Finanzas", "Salud"];

    const handleAddBlock = (source: string) => {
      setTower([...tower, source]);
      setContent({ ...content, tower: [...tower, source] });
    };

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Construye tu Torre</h3>
        <div className="flex flex-col items-center">
          {tower.map((block, index) => (
            <div key={index} className="w-24 h-8 bg-red-300 rounded mb-1 text-center">
              {block}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          {stressSources.map((source) => (
            <button
              key={source}
              onClick={() => handleAddBlock(source)}
              className="px-3 py-1 bg-red-500 text-white rounded"
              disabled={tower.includes(source)}
            >
              {source}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderNetworkMap = () => {
    const addNode = () => {
      const name = prompt("Nombre de la persona:");
      if (name) {
        const closeness = prompt("Cercanía emocional (1-5):");
        const contact = prompt("Frecuencia de contacto (1-5):");
        const support = prompt("Calidad de apoyo (1-5):");
        const newNode = { name, closeness: Number(closeness), contact: Number(contact), support: Number(support) };
        setNodes([...nodes, newNode]);
        setContent({ ...content, nodes: [...nodes, newNode] });
      }
    };

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Mapa de Relaciones</h3>
        <button onClick={addNode} className="px-3 py-1 bg-blue-500 text-white rounded">
          Agregar Persona
        </button>
        <div className="grid grid-cols-3 gap-2">
          {nodes.map((node, index) => (
            <div key={index} className="p-2 bg-gray-100 rounded text-center">
              <p>{node.name}</p>
              <p>Cercanía: {node.closeness}</p>
              <p>Contacto: {node.contact}</p>
              <p>Apoyo: {node.support}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPlateChallenge = () => {
    const foodGroups = ["Proteínas", "Carbohidratos", "Verduras", "Frutas", "Grasas"];

    const handleDropFood = (food: string) => {
      setPlate([...plate, food]);
      setContent({ ...content, plate: [...plate, food] });
    };

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Arma tu Plato</h3>
        <div
          className="w-48 h-48 bg-gray-200 rounded-full flex items-center justify-center flex-wrap p-2"
          onDrop={(e) => {
            e.preventDefault();
            const food = e.dataTransfer.getData("text");
            handleDropFood(food);
          }}
          onDragOver={(e) => e.preventDefault()}
        >
          {plate.map((food, index) => (
            <span key={index} className="px-2 py-1 bg-green-200 rounded m-1">
              {food}
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          {foodGroups.map((food) => (
            <div
              key={food}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text", food)}
              className="px-3 py-1 bg-green-500 text-white rounded cursor-move"
            >
              {food}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSleepJourney = () => {
    const calculateEnergy = (hours: number) => {
      setEnergy(hours >= 7 ? 100 : hours * 10);
      setContent({ ...content, sleepHours: hours, energy: hours >= 7 ? 100 : hours * 10 });
    };

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Tu Viaje del Sueño</h3>
        <input
          type="number"
          min="0"
          max="12"
          value={sleepHours}
          onChange={(e) => {
            const hours = Number(e.target.value);
            setSleepHours(hours);
            calculateEnergy(hours);
          }}
          className="w-full p-2 border rounded"
          placeholder="¿Cuántas horas dormiste?"
        />
        <div className="w-full h-8 bg-gray-200 rounded">
          <div
            className="h-full bg-blue-500 rounded"
            style={{ width: `${energy}%` }}
          ></div>
        </div>
        <p>Energía: {energy}%</p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-red-600 text-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-purple-100 rounded-full -ml-16 -mt-16 opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-100 rounded-full -mr-16 -mb-16 opacity-50"></div>

        <AnimatePresence>
          {countdown > 0 && (
            <motion.div
              key="countdown"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-80 rounded-2xl z-10"
            >
              <motion.span
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1 }}
                className="text-8xl font-bold text-white"
              >
                {countdown}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showInstructions && countdown === 0 && (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="relative z-0 space-y-6"
            >
              <h1 className="text-3xl font-bold text-gray-800 text-center">{challenge.title}</h1>

              {!understood ? (
                <div className="space-y-4">
                  <p className="text-gray-600 bg-gray-50 p-4 rounded-lg text-center">{challenge.instructions}</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setUnderstood(true)}
                    className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-md"
                  >
                    Entendido
                  </motion.button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Renderizar herramientas según el reto */}
                  {challenge.title === "Tu Día en 60 Segundos" && renderClockChallenge()}
                  {challenge.title === "La Torre del Estrés" && renderStressTower()}
                  {challenge.title === "Tu Red de Conexiones" && renderNetworkMap()}
                  {challenge.title === "El Plato de la Vida" && renderPlateChallenge()}
                  {challenge.title === "El Viaje del Sueño" && renderSleepJourney()}

                  <div className="flex gap-4 justify-center">
                    {challenge.completed ? (
                      <span className="inline-flex items-center gap-2 px-6 py-3 bg-green-100 text-green-700 rounded-lg text-lg font-medium">
                        <CheckCircle className="w-5 h-5" /> Completado
                      </span>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCompleteChallenge}
                        className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-md"
                      >
                        Completar Reto
                      </motion.button>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate("/dashboard/generated-challenges")}
                      className="px-6 py-3 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors shadow-md"
                    >
                      Volver
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ChallengeExecutionPage;