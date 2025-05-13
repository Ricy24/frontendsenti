// src/components/AssessmentForm.tsx
import { useState } from 'react';

interface Props {
  onSubmit: (responses: any) => void;
}

const AssessmentForm: React.FC<Props> = ({ onSubmit }) => {
  const [responses, setResponses] = useState({
    anxiety: 0,
    depression: 0,
    stress: 0,
    // Añade más según tus necesidades
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(responses);
  };

  return (
    <form onSubmit={handleSubmit} className="assessment-form border p-4 rounded">
      <h3 className="text-lg mb-4">Evalúa tu estado emocional</h3>
      <div className="mb-4">
        <label className="block mb-2">Nivel de ansiedad (0-10)</label>
        <input
          type="number"
          min="0"
          max="10"
          className="w-full p-2 border rounded"
          value={responses.anxiety}
          onChange={(e) => setResponses({ ...responses, anxiety: parseInt(e.target.value) })}
        />
      </div>
      <div className="mb-4">
        <label className="block mb-2">Nivel de depresión (0-10)</label>
        <input
          type="number"
          min="0"
          max="10"
          className="w-full p-2 border rounded"
          value={responses.depression}
          onChange={(e) => setResponses({ ...responses, depression: parseInt(e.target.value) })}
        />
      </div>
      <div className="mb-4">
        <label className="block mb-2">Nivel de estrés (0-10)</label>
        <input
          type="number"
          min="0"
          max="10"
          className="w-full p-2 border rounded"
          value={responses.stress}
          onChange={(e) => setResponses({ ...responses, stress: parseInt(e.target.value) })}
        />
      </div>
      <button type="submit" className="bg-blue-500 text-white p-2 rounded">
        Enviar Evaluación
      </button>
    </form>
  );
};

export default AssessmentForm;