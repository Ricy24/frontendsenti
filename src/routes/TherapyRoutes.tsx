import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sessions from '../pages/therapy/Sessions';
import Resources from '../pages/therapy/Resources';
import Progress from '../pages/therapy/Progress';

const TherapyRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="sessions" element={<Sessions />} />
      <Route path="resources" element={<Resources />} />
      <Route path="progress" element={<Progress />} />
    </Routes>
  );
};

export default TherapyRoutes;
