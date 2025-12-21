import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Fleet from './pages/Fleet';
import Maintenance from './pages/Maintenance';
import Tracking from './pages/Tracking';
import Rentals from './pages/Rentals';
import Employees from './pages/Employees';
import 'leaflet/dist/leaflet.css';

// Компонент для защиты путей
const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="navbar" style={{ display: 'flex', gap: '15px', padding: '10px', background: '#f4f4f4' }}>
      {token && (
        <>
          <Link to="/">Дашборд</Link>
          <Link to="/fleet">Автопарк</Link>
          <Link to="/maintenance">Обслуживание</Link>
          <Link to="/tracking">GPS Карта</Link>
          <Link to="/rentals">История Аренд</Link>
          <Link to="/employees">Сотрудники</Link>
        </>
      )}
      
      <div style={{ marginLeft: 'auto' }}>
        {!token ? (
          <>
            <Link to="/login" style={{ marginRight: '10px' }}>Вход</Link>
            <Link to="/register">Регистрация</Link>
          </>
        ) : (
          <button onClick={handleLogout} style={{ cursor: 'pointer', background: '#ff4d4d', color: 'white', border: 'none', borderRadius: '4px', padding: '5px 10px' }}>
            Выход
          </button>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Защищенные маршруты */}
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/fleet" element={<ProtectedRoute><Fleet /></ProtectedRoute>} />
        <Route path="/maintenance" element={<ProtectedRoute><Maintenance /></ProtectedRoute>} />
        <Route path="/tracking" element={<ProtectedRoute><Tracking /></ProtectedRoute>} />
        <Route path="/rentals" element={<ProtectedRoute><Rentals /></ProtectedRoute>} />
        <Route path="/employees" element={<ProtectedRoute><Employees /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;