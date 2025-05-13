import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const MiniGameComponent = ({ minigame }) => {
  const [completed, setCompleted] = useState(false);
  const canvasRef = useRef(null);
  // Estados para "Caja de Emociones"
  const [emotion, setEmotion] = useState('');
  const [color, setColor] = useState('#ffffff');
  // Estados para "Rompecabezas de Calma"
  const [pieces, setPieces] = useState([
    { id: 1, x: 0, y: 0 },
    { id: 2, x: 50, y: 0 },
    { id: 3, x: 0, y: 50 },
    { id: 4, x: 50, y: 50 },
  ]);
  // Estados para "Palabras Positivas"
  const [words, setWords] = useState([]);
  const [input, setInput] = useState('');

  // Lógica para "Respiración Guiada"
  useEffect(() => {
    if (minigame.game_type === 'simple_action' && minigame.title === 'Respiración Guiada') {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      let radius = 20;
      let growing = true;
      const maxRadius = 50;
      const minRadius = 20;
      const speed = 0.5;

      const drawCircle = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'blue';
        ctx.fill();
      };

      const animate = () => {
        if (growing) {
          radius += speed;
          if (radius >= maxRadius) growing = false;
        } else {
          radius -= speed;
          if (radius <= minRadius) growing = true;
        }
        drawCircle();
        requestAnimationFrame(animate);
      };

      animate();
    }
  }, [minigame]);

  // Lógica para "Caja de Emociones"
  const emotions = ['Felicidad', 'Tristeza', 'Enojo', 'Calma', 'Ansiedad'];
  const colors = ['#FFD700', '#4682B4', '#FF4500', '#98FB98', '#DDA0DD'];
  const handleBoxClick = () => {
    if (!completed) {
      const randomIndex = Math.floor(Math.random() * emotions.length);
      setEmotion(emotions[randomIndex]);
      setColor(colors[randomIndex]);
    }
  };

  // Lógica para "Rompecabezas de Calma"
  const handleDragStart = (e, id) => {
    e.dataTransfer.setData('pieceId', id);
  };

  const handleDrop = (e, targetX, targetY) => {
    const pieceId = parseInt(e.dataTransfer.getData('pieceId'));
    const newPieces = pieces.map((piece) =>
      piece.id === pieceId ? { ...piece, x: targetX, y: targetY } : piece
    );
    setPieces(newPieces);

    const isComplete = newPieces.every((p) =>
      (p.id === 1 && p.x === 0 && p.y === 0) ||
      (p.id === 2 && p.x === 50 && p.y === 0) ||
      (p.id === 3 && p.x === 0 && p.y === 50) ||
      (p.id === 4 && p.x === 50 && p.y === 50)
    );
    if (isComplete) setCompleted(true);
  };

  // Lógica para "Palabras Positivas"
  const handleInputChange = (e) => {
    setInput(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && words.length < 5) {
      setWords([...words, input.trim()]);
      setInput('');
    }
    if (words.length + 1 >= 5) setCompleted(true);
  };

  const handleComplete = async () => {
    try {
      await axios.post('http://localhost:8000/api/complete-minigame/', {
        minigame_id: minigame.id,
      });
      setCompleted(true);
    } catch (error) {
      console.error('Error al completar el minijuego:', error);
    }
  };

  return (
    <div className="minigame-card" style={{ border: '1px solid #ccc', padding: '20px', margin: '10px' }}>
      <h2>{minigame.title}</h2>
      <p>{minigame.description}</p>
      <p><strong>Instrucciones:</strong> {minigame.instructions}</p>
      <p><strong>Categoría:</strong> {minigame.category}</p>

      {/* Respiración Guiada */}
      {minigame.game_type === 'simple_action' && minigame.title === 'Respiración Guiada' && (
        <canvas ref={canvasRef} width={200} height={200} style={{ border: '1px solid black' }} />
      )}

      {/* Caja de Emociones */}
      {minigame.game_type === 'simple_action' && minigame.title === 'Caja de Emociones' && (
        <div
          onClick={handleBoxClick}
          style={{
            width: '100px',
            height: '100px',
            backgroundColor: color,
            margin: '20px auto',
            cursor: completed ? 'default' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
          }}
        >
          {emotion || 'Toca aquí'}
        </div>
      )}

      {/* Rompecabezas de Calma */}
      {minigame.game_type === 'puzzle' && minigame.title === 'Rompecabezas de Calma' && (
        <div style={{ position: 'relative', width: '100px', height: '100px', margin: '20px auto' }}>
          {pieces.map((piece) => (
            <div
              key={piece.id}
              draggable={!completed}
              onDragStart={(e) => handleDragStart(e, piece.id)}
              onDrop={(e) => handleDrop(e, piece.x, piece.y)}
              onDragOver={(e) => e.preventDefault()}
              style={{
                position: 'absolute',
                left: piece.x,
                top: piece.y,
                width: '50px',
                height: '50px',
                backgroundColor: '#87CEEB',
                border: '1px solid #000',
              }}
            />
          ))}
        </div>
      )}

      {/* Palabras Positivas */}
      {minigame.game_type === 'text_input' && minigame.title === 'Palabras Positivas' && (
        <div>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              disabled={completed}
              placeholder="Escribe una palabra positiva"
            />
            <button type="submit" disabled={completed}>Agregar</button>
          </form>
          <div style={{ marginTop: '20px' }}>
            {words.map((word, index) => (
              <span
                key={index}
                style={{
                  display: 'inline-block',
                  margin: '5px',
                  padding: '5px 10px',
                  backgroundColor: '#32CD32',
                  color: '#fff',
                  borderRadius: '5px',
                  animation: 'fadeIn 0.5s',
                }}
              >
                {word}
              </span>
            ))}
          </div>
          <style>
            {`
              @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
              }
            `}
          </style>
        </div>
      )}

      <button onClick={handleComplete} disabled={completed}>
        {completed ? 'Completado' : 'Marcar como completado'}
      </button>
    </div>
  );
};

export default MiniGameComponent;