import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [form, setForm] = useState({ username: '', password: '', firstName: '', lastName: '', email: '', role: 'MANAGER' });
  const [status, setStatus] = useState({ msg: '', type: '' });
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8081/auth/register', form);
      setStatus({ msg: 'Регистрация успешна! Идем на вход...', type: 'success' });
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setStatus({ msg: 'Ошибка: логин занят или сервер недоступен', type: 'error' });
    }
  };

  return (
    <div className="container">
      <h2>Регистрация</h2>
      {status.msg && <div className={status.type}>{status.msg}</div>}
      <form onSubmit={handleRegister}>
        <input placeholder="Имя" onChange={e => setForm({...form, firstName: e.target.value})} required />
        <input placeholder="Фамилия" onChange={e => setForm({...form, lastName: e.target.value})} required />
        <input placeholder="Email" type="email" onChange={e => setForm({...form, email: e.target.value})} required />
        <input placeholder="Логин" onChange={e => setForm({...form, username: e.target.value})} required />
        <input placeholder="Пароль" type="password" onChange={e => setForm({...form, password: e.target.value})} required />
        <select onChange={e => setForm({...form, role: e.target.value})}>
          <option value="MANAGER">Менеджер</option>
          <option value="ADMIN">Админ</option>
          <option value="DRIVER">Водитель</option>
        </select>
        <button type="submit">Создать аккаунт</button>
      </form>
    </div>
  );
};

export default Register;