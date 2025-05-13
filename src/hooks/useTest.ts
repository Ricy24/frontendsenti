import { useState, useEffect } from 'react';
import axios from 'axios';
import { PsychologicalTest, TestResult } from '../types/test';

export const useTest = () => {
  const [tests, setTests] = useState<PsychologicalTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTest, setCurrentTest] = useState<PsychologicalTest | null>(null);
  const [results, setResults] = useState<TestResult | null>(null);

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/psychology/tests/available/');
      setTests(response.data || []);
      setError(null);
    } catch (err) {
      setError('Error al cargar los tests psicológicos');
      console.error('Error fetching tests:', err);
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  const startTest = async (testId: number) => {
    try {
      const response = await axios.get(`/api/psychology/tests/${testId}/`);
      setCurrentTest(response.data);
      setResults(null);
    } catch (err) {
      setError('Error al iniciar el test');
      console.error('Error starting test:', err);
    }
  };

  const submitTest = async (answers: { [key: string]: number }) => {
    if (!currentTest?.id) return;
    
    try {
      const response = await axios.post(`/api/psychology/tests/${currentTest.id}/submit/`, {
        answers: answers
      });
      setResults(response.data);
      setCurrentTest(null);
      // Actualizar la lista de tests disponibles después de completar uno
      fetchTests();
    } catch (err) {
      setError('Error al enviar las respuestas');
      console.error('Error submitting test:', err);
    }
  };

  return { 
    tests, 
    loading, 
    error, 
    startTest, 
    submitTest, 
    currentTest, 
    results 
  };
};
