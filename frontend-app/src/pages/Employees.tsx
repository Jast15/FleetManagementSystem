import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Employees = () => {
    const [employees, setEmployees] = useState<any[]>([]);
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', position: '' });
    const [editingId, setEditingId] = useState<number | null>(null);

    const API_URL = 'http://localhost:8081/api/employees';
    
    // Получаем токен из хранилища
    const getAuthHeader = () => ({
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await axios.get(API_URL, getAuthHeader());
            setEmployees(res.data);
        } catch (err) {
            console.error("Ошибка доступа", err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, form, getAuthHeader());
            } else {
                await axios.post(API_URL, form, getAuthHeader());
            }
            setForm({ firstName: '', lastName: '', email: '', position: '' });
            setEditingId(null);
            fetchEmployees();
        } catch (err) {
            alert("Нет прав для этого действия");
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm("Удалить сотрудника?")) {
            try {
                await axios.delete(`${API_URL}/${id}`, getAuthHeader());
                fetchEmployees();
            } catch (err) {
                alert("Ошибка удаления");
            }
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Управление сотрудниками</h2>
            <form onSubmit={handleSubmit} style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                <input placeholder="Имя" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required />
                <input placeholder="Фамилия" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required />
                <input placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                <input placeholder="Должность" value={form.position} onChange={e => setForm({...form, position: e.target.value})} required />
                <button type="submit">{editingId ? 'Сохранить' : 'Добавить'}</button>
            </form>

            <table width="100%" border={1} style={{ borderCollapse: 'collapse' }}>
                <thead>
                    <tr><th>Имя</th><th>Фамилия</th><th>Должность</th><th>Действия</th></tr>
                </thead>
                <tbody>
                    {employees.map(emp => (
                        <tr key={emp.id}>
                            <td>{emp.firstName}</td>
                            <td>{emp.lastName}</td>
                            <td>{emp.position}</td>
                            <td>
                                <button onClick={() => { setForm(emp); setEditingId(emp.id); }}>✏️</button>
                                <button onClick={() => handleDelete(emp.id)} style={{ color: 'red' }}>🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Employees;