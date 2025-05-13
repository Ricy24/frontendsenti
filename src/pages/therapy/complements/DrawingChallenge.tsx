import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { completeChallenge } from '../../../services/api'; // Importa la función MODIFICADA
import { UserChallenge } from '../../../types/therapy';
import { Palette, Eraser, Square, Circle, Save, ArrowLeft, Trash2, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

const DrawingChallenge: React.FC<{ challenge: UserChallenge }> = ({ challenge }) => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  // Estados para el dibujo y la UI
  const [tool, setTool] = useState<'brush' | 'eraser' | 'square' | 'circle'>('brush');
  const [brushColor, setBrushColor] = useState<string>('#4f46e5');
  const [brushSize, setBrushSize] = useState<number>(2);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [startX, setStartX] = useState<number>(0);
  const [startY, setStartY] = useState<number>(0);

  // Estados para el archivo y la subida
  const [drawingBlob, setDrawingBlob] = useState<Blob | null>(null); // Guardar el Blob
  const [drawingPreviewUrl, setDrawingPreviewUrl] = useState<string>(''); // Vista previa
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false); // Estado mientras se genera el Blob
  const [isUploading, setIsUploading] = useState(false); // Estado mientras se sube

  const colors = ['#4f46e5','#ef4444','#10b981','#f59e0b','#6366f1','#000000','#6b7280'];
  const brushSizes = [1, 2, 5, 10];

  // --- Lógica de Dibujo (Redimensionar, Inicializar, Dibujar, Historial) ---
  // (Tu lógica existente para resizeCanvas, inicializar canvas, startDrawing, draw, endDrawing, saveState, handleUndo, handleRedo)
  // Asegúrate de que esta lógica esté presente y funcione correctamente.
    // Ajustar el tamaño del canvas al tamaño del contenedor
  useEffect(() => {
    const resizeCanvas = () => {
      if (canvasRef.current && canvasContainerRef.current) {
        const { width } = canvasContainerRef.current.getBoundingClientRect();
        const height = width * 0.67; // Mantener proporción

        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        // Guardar el contenido actual si hay historial
        const currentData = historyIndex >= 0 ? history[historyIndex] : null;

        // Actualizar dimensiones
        canvasRef.current.width = width;
        canvasRef.current.height = height;

        // Rellenar con blanco por defecto
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // Restaurar el contenido guardado
        if (currentData) {
          const img = new Image();
          img.onload = () => {
              ctx.drawImage(img, 0, 0, width, height);
          };
          img.src = currentData;
        }
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [history, historyIndex]); // Dependencia del historial

   // Guardar el estado del canvas en el historial
  const saveState = () => {
    if (canvasRef.current) {
      const newState = canvasRef.current.toDataURL();
      const newHistory = [...history.slice(0, historyIndex + 1), newState];
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  };

  // Inicializar el canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveState(); // Guarda el estado inicial vacío
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Ejecutar solo al montar


 // Manejar eventos de dibujo
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastX = 0, lastY = 0;

    const getPos = (e: MouseEvent | TouchEvent): { x: number, y: number } => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };


    const startDrawing = (e: MouseEvent | TouchEvent) => {
      e.preventDefault(); // Prevenir scroll en táctil
      const pos = getPos(e);
      setIsDrawing(true);

      if (tool === 'square' || tool === 'circle') {
        // Restaurar el estado anterior antes de dibujar la forma temporalmente
         if (historyIndex >= 0) {
           const img = new Image();
           img.onload = () => {
             ctx.clearRect(0, 0, canvas.width, canvas.height);
             ctx.drawImage(img, 0, 0);
             setStartX(pos.x);
             setStartY(pos.y);
           }
           img.src = history[historyIndex];
         } else {
            // Si no hay historial, solo limpiar
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            setStartX(pos.x);
            setStartY(pos.y);
         }

      } else {
        // Para pincel y borrador, empezar trazo
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        lastX = pos.x;
        lastY = pos.y;
         // Configurar estilo aquí también por si cambia
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor; // Blanco para borrador
        ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'; // Borrador efectivo
      }
    };

    const draw = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
       e.preventDefault(); // Prevenir scroll en táctil
      const pos = getPos(e);

      // Configurar estilo en cada paso de dibujo
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : brushColor;
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';


      if (tool === 'brush' || tool === 'eraser') {
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        [lastX, lastY] = [pos.x, pos.y];
      } else if (tool === 'square' || tool === 'circle') {
          // Dibujar la forma temporalmente sobre el estado anterior
          if (historyIndex >= 0) {
              const img = new Image();
              img.onload = () => {
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                  ctx.drawImage(img, 0, 0); // Restaurar estado anterior
                  ctx.beginPath();
                  if (tool === 'square') {
                      ctx.rect(startX, startY, pos.x - startX, pos.y - startY);
                  } else { // circle
                      const radius = Math.sqrt(Math.pow(pos.x - startX, 2) + Math.pow(pos.y - startY, 2));
                      ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
                  }
                  ctx.stroke(); // Dibujar forma actual
              }
              img.src = history[historyIndex];
          } else {
               // Si no hay historial, limpiar y dibujar forma
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.beginPath();
                if (tool === 'square') {
                    ctx.rect(startX, startY, pos.x - startX, pos.y - startY);
                } else { // circle
                    const radius = Math.sqrt(Math.pow(pos.x - startX, 2) + Math.pow(pos.y - startY, 2));
                    ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
                }
                ctx.stroke();
          }
      }
    };

    const endDrawing = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      setIsDrawing(false);

      // Finalizar dibujo de formas
       if (tool === 'square' || tool === 'circle') {
         // El estado final se dibujó en el último 'draw', ahora solo guardamos
          saveState();
       } else if (tool === 'brush' || tool === 'eraser') {
          // Para trazos, el estado se actualizó continuamente, guardar al final
           saveState();
       }
    };

    // Agregar listeners
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', endDrawing);
    canvas.addEventListener('mouseleave', endDrawing); // Terminar si el mouse sale
    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', endDrawing);

    // Limpiar listeners
    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', endDrawing);
      canvas.removeEventListener('mouseleave', endDrawing);
      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', endDrawing);
    };
  }, [isDrawing, tool, brushColor, brushSize, startX, startY, history, historyIndex]); // Añadir dependencias necesarias


    // Deshacer
  const handleUndo = () => {
    if (historyIndex > 0) { // No deshacer el estado inicial vacío
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpiar antes de redibujar
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          };
          img.src = history[newIndex];
        }
      }
      setDrawingBlob(null); // Invalidar blob guardado al deshacer
      if (drawingPreviewUrl) URL.revokeObjectURL(drawingPreviewUrl);
      setDrawingPreviewUrl('');
    }
  };

  // Rehacer
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          };
          img.src = history[newIndex];
        }
      }
       setDrawingBlob(null); // Invalidar blob guardado al rehacer
       if (drawingPreviewUrl) URL.revokeObjectURL(drawingPreviewUrl);
       setDrawingPreviewUrl('');
    }
  };


  // --- Funciones de Guardado y Envío ---

  // Guardar el dibujo como Blob
  const handleSaveDrawing = () => {
    if (canvasRef.current && !isSaving && historyIndex >= 0) { // Solo guardar si hay algo en el historial
      setIsSaving(true);
      setError(null);
      canvasRef.current.toBlob((blob) => {
        if (blob) {
          setDrawingBlob(blob);
          if (drawingPreviewUrl) URL.revokeObjectURL(drawingPreviewUrl);
          setDrawingPreviewUrl(URL.createObjectURL(blob));
          console.log('Dibujo guardado como Blob:', blob);
        } else {
          setError('No se pudo generar el archivo del dibujo.');
        }
        setIsSaving(false);
      }, 'image/png');
    } else if (historyIndex < 0) {
        setError('No hay nada que guardar.');
    }
  };

  // Limpiar canvas y estado
  const handleClear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Reiniciar historial al estado inicial vacío
        const initialDataUrl = canvas.toDataURL(); // DataURL del canvas limpio
        setHistory([initialDataUrl]);
        setHistoryIndex(0);
        setDrawingBlob(null);
        if (drawingPreviewUrl) URL.revokeObjectURL(drawingPreviewUrl);
        setDrawingPreviewUrl('');
        setError(null);
      }
    }
  };

  // Completar el reto (Enviar FormData)
  const handleComplete = async () => {
    if (!drawingBlob) {
      // Intentar guardar automáticamente si no se ha hecho
      handleSaveDrawing();
      // Necesitamos esperar a que el estado drawingBlob se actualice,
      // lo ideal sería encadenar esto o mostrar un mensaje "Guarda primero".
      // Por simplicidad, mostraremos error si aún no está listo.
      if (!canvasRef.current?.toBlob) { // Check si toBlob está disponible
          setError('Función toBlob no soportada por el navegador.');
          return;
      }
       canvasRef.current.toBlob(async (blob) => {
          if (blob) {
              setDrawingBlob(blob); // Actualiza el estado
              // Ahora intenta enviar
              await sendDrawing(blob);
          } else {
              setError('No se pudo generar el archivo. Guarda tu dibujo e inténtalo de nuevo.');
          }
      }, 'image/png');
      return; // Salir por ahora, el envío se hará en el callback de toBlob si tiene éxito
    }
     // Si ya tenemos el blob, enviar directamente
     await sendDrawing(drawingBlob);
  };

   // Función auxiliar para enviar el dibujo
  const sendDrawing = async (blobToSend: Blob) => {
      setError(null);
      setIsUploading(true);
      try {
        const formData = new FormData();
        const idToUse = challengeId ? parseInt(challengeId, 10) : challenge.id;
        const terapiaId = typeof challenge.terapia === 'number'
                          ? challenge.terapia
                          : challenge.terapia?.id;

        if (!idToUse || terapiaId === null || terapiaId === undefined) {
          throw new Error('Falta ID del reto o ID de la terapia.');
        }
        formData.append('user_challenge_id', String(idToUse));
        formData.append('terapia_id', String(terapiaId));

        // Crear File desde Blob
        const drawingFile = new File([blobToSend], `drawing_${idToUse}_${Date.now()}.png`, { type: 'image/png' });
        formData.append('challenge_file', drawingFile, drawingFile.name);

        await completeChallenge(formData);
        navigate('/dashboard/therapy');

      } catch (err: any) {
        console.error('Error al completar el reto (Dibujo):', err);
        setError(err.message || 'Error al subir el dibujo.');
      } finally {
        setIsUploading(false);
      }
  }


  // Limpieza de URL de vista previa
  useEffect(() => {
    return () => {
      if (drawingPreviewUrl) {
        URL.revokeObjectURL(drawingPreviewUrl);
      }
    };
  }, [drawingPreviewUrl]);


  return (
    <div className="min-h-screen p-2 sm:p-4 bg-gray-100">
      <div className="max-w-full md:max-w-4xl mx-auto bg-white p-3 sm:p-6 rounded-lg shadow-md">
        {/* Título y Descripción */}
        <h1 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-4">{challenge.challenge.title}</h1>
        <p className="mb-4 sm:mb-6">{challenge.challenge.description}</p>

        {/* Herramientas de dibujo */}
         <div className="mb-4 sm:mb-6">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
            {/* Herramientas */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button type="button" className={`p-1 sm:p-2 rounded ${tool === 'brush' ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300' : 'bg-gray-100 hover:bg-gray-200'}`} onClick={() => setTool('brush')} title="Pincel"><Palette size={18} /></button>
              <button type="button" className={`p-1 sm:p-2 rounded ${tool === 'eraser' ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300' : 'bg-gray-100 hover:bg-gray-200'}`} onClick={() => setTool('eraser')} title="Borrador"><Eraser size={18} /></button>
              <button type="button" className={`p-1 sm:p-2 rounded ${tool === 'square' ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300' : 'bg-gray-100 hover:bg-gray-200'}`} onClick={() => setTool('square')} title="Cuadrado"><Square size={18} /></button>
              <button type="button" className={`p-1 sm:p-2 rounded ${tool === 'circle' ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300' : 'bg-gray-100 hover:bg-gray-200'}`} onClick={() => setTool('circle')} title="Círculo"><Circle size={18} /></button>
            </div>
             {/* Colores */}
            <div className="flex flex-wrap items-center gap-1">
              {colors.map((color) => (
                <button key={color} type="button" className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-gray-300 ${brushColor === color ? 'ring-2 ring-offset-1 sm:ring-offset-2 ring-indigo-500' : ''}`} style={{ backgroundColor: color }} onClick={() => setBrushColor(color)} title={`Color ${color}`} />
              ))}
            </div>
             {/* Tamaños de pincel */}
             <div className="flex items-center gap-1 sm:gap-2">
              {brushSizes.map((size) => (
                 <button
                  key={size}
                  type="button"
                  className={`flex items-center justify-center rounded-full ${brushSize === size ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300' : 'bg-gray-100 hover:bg-gray-200'}`}
                  style={{ width: size * 2 + 16, height: size * 2 + 16 }} // Ajustar tamaño botón
                  onClick={() => setBrushSize(size)}
                  title={`Tamaño ${size}px`}
                >
                  <div className="rounded-full bg-black" style={{ width: `${size}px`, height: `${size}px` }}/>
                </button>
              ))}
            </div>
          </div>

           {/* Canvas */}
           <div ref={canvasContainerRef} className="border rounded-lg bg-white w-full mb-3 overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-full h-auto touch-none block" // block para evitar espacio extra abajo
              style={{ touchAction: 'none' }}
            />
          </div>

           {/* Controles: Deshacer, Rehacer, Limpiar, Guardar */}
           <div className="flex flex-wrap gap-1 sm:gap-2 mt-3">
             <button className="px-2 sm:px-3 py-1 sm:py-2 text-sm sm:text-base bg-gray-200 text-gray-700 rounded flex items-center gap-1 hover:bg-gray-300 disabled:opacity-50" onClick={handleUndo} disabled={historyIndex <= 0 || isUploading} type="button"> {/* No deshacer estado 0 */}
              <ArrowLeft size={14} className="sm:hidden" /><ArrowLeft size={16} className="hidden sm:block" /> <span className="hidden xs:inline">Deshacer</span>
            </button>
            <button className="px-2 sm:px-3 py-1 sm:py-2 text-sm sm:text-base bg-gray-200 text-gray-700 rounded flex items-center gap-1 hover:bg-gray-300 disabled:opacity-50" onClick={handleRedo} disabled={historyIndex >= history.length - 1 || isUploading} type="button">
              <RefreshCw size={14} className="sm:hidden" /><RefreshCw size={16} className="hidden sm:block" /> <span className="hidden xs:inline">Rehacer</span>
            </button>
            <button className="px-2 sm:px-3 py-1 sm:py-2 text-sm sm:text-base bg-red-100 text-red-700 rounded flex items-center gap-1 hover:bg-red-200 disabled:opacity-50" onClick={handleClear} disabled={isUploading} type="button">
              <Trash2 size={14} className="sm:hidden" /><Trash2 size={16} className="hidden sm:block" /> <span className="hidden xs:inline">Limpiar</span>
            </button>
             <button
              className={`px-2 sm:px-3 py-1 sm:py-2 text-sm sm:text-base text-white rounded flex items-center gap-1 ml-auto ${
                  isSaving || drawingBlob ? 'bg-green-500' : 'bg-blue-500 hover:bg-blue-600' // Cambia color si ya está guardado
              } ${isSaving ? 'cursor-wait' : ''} disabled:opacity-50`}
              onClick={handleSaveDrawing}
              disabled={isSaving || isUploading}
              type="button"
            >
              <Save size={14} className="sm:hidden" /><Save size={16} className="hidden sm:block" />
              <span>{isSaving ? 'Guardando...' : (drawingBlob ? 'Guardado' : 'Guardar Dibujo')}</span>
            </button>
          </div>

           {/* Vista previa */}
           {drawingPreviewUrl && (
            <div className="mt-4 p-2 sm:p-3 border rounded bg-gray-50">
              <p className="font-medium mb-2 text-sm sm:text-base">Vista previa guardada:</p>
              <img src={drawingPreviewUrl} alt="Dibujo guardado" className="max-w-full h-auto border rounded" style={{ maxHeight: '150px' }} />
            </div>
          )}
        </div>

        {/* Mensaje de Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Botones de Navegación y Completar */}
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => navigate('/dashboard/therapy')}
            className="flex items-center px-3 sm:px-4 py-1 sm:py-2 text-sm sm:text-base bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            disabled={isUploading}
          >
            <ArrowLeft size={16} /> Volver
          </button>
          <button
            onClick={handleComplete}
            className={`flex items-center px-3 sm:px-4 py-1 sm:py-2 text-sm sm:text-base text-white rounded transition-colors ${
              !drawingBlob || isUploading
                ? 'bg-green-300 cursor-not-allowed' // Deshabilitado si no hay blob o está subiendo
                : 'bg-green-500 hover:bg-green-600'
            }`}
            disabled={!drawingBlob || isUploading}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            {isUploading ? 'Enviando...' : 'Marcar como Completado'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DrawingChallenge;