import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Используем простой интерфейс, так как логика фильтрации может быть на бэкенде, но пока возьмем всё
interface Rental {
    id: number;
    vehicleId: number;
    startTime: string;
    endTime: string;
    startMileage: number;
    endMileage: number;
    distanceTraveled: number;
    status: string;
}

const Rentals = () => {
    // В реальном проекте тут должен быть endpoint get all rentals, но пока
    // мы можем загружать историю по конкретной машине или доработать бэкенд для getAllRentals.
    // ДЛЯ ПРИМЕРА: Сделаем простой выбор машины для просмотра истории
    
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [selectedVehicleId, setSelectedVehicleId] = useState('');
    const [rentals, setRentals] = useState<Rental[]>([]);

    useEffect(() => {
        axios.get('http://localhost:8082/vehicles').then(res => setVehicles(res.data));
    }, []);

    const fetchHistory = (id: string) => {
        setSelectedVehicleId(id);
        axios.get(`http://localhost:8083/location/rentals/history/${id}`).then(res => setRentals(res.data));
    };

    return (
        <div className="container">
            <h2>Журнал Аренды</h2>
            <div style={{marginBottom: '20px'}}>
                <label>Выберите автомобиль для просмотра журнала: </label>
                <select onChange={e => fetchHistory(e.target.value)}>
                    <option value="">-- Список авто --</option>
                    {vehicles.map(v => (
                        <option key={v.id} value={v.id}>{v.make} {v.model} ({v.licensePlate})</option>
                    ))}
                </select>
            </div>

            {selectedVehicleId && (
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                    <thead>
                        <tr style={{background: '#eee', textAlign: 'left'}}>
                            <th style={{padding: '10px'}}>ID</th>
                            <th style={{padding: '10px'}}>Статус</th>
                            <th style={{padding: '10px'}}>Начало</th>
                            <th style={{padding: '10px'}}>Конец</th>
                            <th style={{padding: '10px'}}>Пробег (Начало)</th>
                            <th style={{padding: '10px'}}>Пробег (Конец)</th>
                            <th style={{padding: '10px'}}>Дистанция</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rentals.map(r => (
                            <tr key={r.id} style={{borderBottom: '1px solid #ddd'}}>
                                <td style={{padding: '10px'}}>{r.id}</td>
                                <td style={{padding: '10px', color: r.status === 'ACTIVE' ? 'green' : 'black', fontWeight: 'bold'}}>{r.status}</td>
                                <td style={{padding: '10px'}}>{new Date(r.startTime).toLocaleString()}</td>
                                <td style={{padding: '10px'}}>{r.endTime ? new Date(r.endTime).toLocaleString() : '-'}</td>
                                <td style={{padding: '10px'}}>{Math.round(r.startMileage)} км</td>
                                <td style={{padding: '10px'}}>{r.endMileage ? Math.round(r.endMileage) + ' км' : '-'}</td>
                                <td style={{padding: '10px'}}>{r.distanceTraveled ? r.distanceTraveled.toFixed(2) + ' км' : '-'}</td>
                            </tr>
                        ))}
                        {rentals.length === 0 && <tr><td colSpan={7} style={{padding:'20px', textAlign:'center'}}>Записей нет</td></tr>}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default Rentals;