import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Layout.css';

const Layout = ({ children, user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:8000/api/logout/');
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-brand">PsicoApp</div>
        <div className="nav-links">
          <button onClick={() => navigate('/dashboard')}>Dashboard</button>
          {user?.latestTest && (
            <button onClick={() => navigate('/post-evaluation')}>
              Resultados
            </button>
          )}
        </div>
        <div className="nav-user">
          <span>Bienvenido, {user?.username}</span>
          <button onClick={handleLogout}>Cerrar Sesión</button>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
