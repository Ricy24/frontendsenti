import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Groups from '../pages/community/Groups';
import Chat from '../pages/community/Chat';

const CommunityRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="groups" element={<Groups />} />
      <Route path="chat" element={<Chat />} />
    </Routes>
  );
};

export default CommunityRoutes;
