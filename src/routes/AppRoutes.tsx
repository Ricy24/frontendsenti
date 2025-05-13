import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import DashboardLayout from '../layouts/DashboardLayout';
import Dashboard from '../pages/Dashboard';
import Calendar from '../pages/Calendar';
import Sessions from '../pages/Sessions';
import Resources from '../pages/Resources';
import Progress from '../pages/Progress';
import Settings from '../pages/Settings';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="sessions" element={<Sessions />} />
        <Route path="resources" element={<Resources />} />
        <Route path="progress" element={<Progress />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
