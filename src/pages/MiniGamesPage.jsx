import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MiniGameComponent from '../components/MiniGameComponent';

const MiniGamesPage = () => {
  const [minigames, setMinigames] = useState([]);

  useEffect(() => {
    const fetchMinigames = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/minigames/');
        setMinigames(response.data);
      } catch (error) {
        console.error('Error al cargar los minijuegos:', error);
      }
    };
    fetchMinigames();
  }, []);

  return (
    <div>
      <h1>Minijuegos</h1>
      {minigames.map((minigame) => (
        <MiniGameComponent key={minigame.id} minigame={minigame} />
      ))}
    </div>
  );
};

export default MiniGamesPage;