import React from 'react';

interface PrivateRouteProps {
  children: React.ReactNode;
}

// Temporalmente, el PrivateRoute simplemente renderiza los children sin verificación
const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  return <>{children}</>;
};

export default PrivateRoute;
