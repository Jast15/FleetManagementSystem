import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // URL должен вести на Auth Service (проверьте порт в Docker Compose)
      const res = await axios.post('http://localhost:8081/auth/login', form);
      
      const token = res.data;
      localStorage.setItem('token', token);
      
      // Устанавливаем заголовок по умолчанию для всех будущих запросов
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      navigate('/');
      window.location.reload(); // Перезагружаем для обновления состояния Navbar
    } catch (err) {
      setError('Неверный логин или пароль');
    }
  };

  return (
    <div className="container">
      <h2>Вход</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleLogin}>
        <input placeholder="Логин" onChange={e => setForm({...form, username: e.target.value})} required />
        <input placeholder="Пароль" type="password" onChange={e => setForm({...form, password: e.target.value})} required />
        <button type="submit">Войти</button>
      </form>
    </div>
  );
};

export default Login;