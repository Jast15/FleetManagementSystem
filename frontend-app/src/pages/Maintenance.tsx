import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Vehicle {
    id: number;
    make: string;
    model: string;
    licensePlate: string;
    mileage: number; 
}

interface MaintenanceForm {
    type: string;
    description: string;
    date: string;
    mileageAtService: string;
    nextServiceMileage: string;
    nextServiceDate: string;
    status: string;
}

export default function Maintenance() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [selectedId, setSelectedId] = useState('');
    const [mileage, setMileage] = useState('');
    const [history, setHistory] = useState<any[]>([]);
    const [msg, setMsg] = useState('');
    
    const [form, setForm] = useState<MaintenanceForm>({
        type: '', description: '', date: '', 
        mileageAtService: '', nextServiceMileage: '', 
        nextServiceDate: '', status: 'Completed'
    });

    // 1. Загрузка списка автомобилей
    useEffect(() => {
        axios.get('http://localhost:8082/vehicles')
            .then(res => setVehicles(res.data))
            .catch(() => setMsg('Ошибка загрузки автопарка. Убедитесь, что Fleet Service запущен.'));
    }, []);

    // 2. Обновление истории при смене выбранного авто
    const handleSelect = (id: string) => {
        setSelectedId(id);
        if (id) {
             axios.get(`http://localhost:8084/maintenance/history/${id}`)
                .then(res => setHistory(res.data))
                .catch(() => setMsg('Ошибка загрузки истории ТО.'));
        } else {
            setHistory([]);
        }
    };

    // 3. Обновление пробега (Триггерит синхронизацию)
    const updateMileage = async () => {
        if (!selectedId || !mileage) return setMsg("Заполните все поля.");
        try {
            await axios.post(`http://localhost:8082/vehicles/${selectedId}/mileage?mileage=${mileage}`);
            setMsg("Пробег обновлен и залогирован в Maintenance Service.");
            // Обновляем список машин локально, чтобы увидеть новый пробег
            setVehicles(vehicles.map(v => 
                v.id === parseInt(selectedId) ? { ...v, mileage: parseFloat(mileage) } : v
            ));
            setMileage('');
        } catch (error) {
            setMsg("Ошибка при обновлении пробега.");
        }
    };

    // 4. Добавление записи ТО (Таблица 1.5)
    const addRecord = async () => {
        if (!selectedId || !form.type || !form.mileageAtService) return setMsg("Заполните ключевые поля записи ТО.");
        try {
            await axios.post('http://localhost:8084/maintenance/record', { ...form, vehicleId: parseInt(selectedId) });
            setMsg("Запись о ТО успешно добавлена.");
            // Перезагружаем историю после добавления
            handleSelect(selectedId);
        } catch (error) {
            setMsg("Ошибка при добавлении записи ТО.");
        }
    };

    return (
        <div className="container" style={{maxWidth: '900px'}}>
            <h2>Техническое обслуживание</h2>
            {msg && <p style={{color: msg.includes('Ошибка') ? 'red' : 'green', fontWeight: 'bold'}}>{msg}</p>}
            
            <div className="container" style={{background: '#eef'}}>
                <label>Выберите автомобиль:</label>
                <select onChange={(e) => handleSelect(e.target.value)} value={selectedId}>
                    <option value="">-- Выберите авто --</option>
                    {vehicles.map(v => (
                        <option key={v.id} value={v.id}>{v.make} {v.model} ({v.licensePlate}) | Пробег: {v.mileage || 'Н/Д'} км</option>
                    ))}
                </select>
            </div>

            {selectedId && (
                <>
                    {/* Обновление пробега */}
                    <div className="container" style={{border: '1px solid #ccc', padding: '15px', marginTop: '20px'}}>
                        <h3>1. Обновить одометр</h3>
                        <input type="number" placeholder="Новый пробег (км)" value={mileage} onChange={e => setMileage(e.target.value)} />
                        <button onClick={updateMileage}>Сохранить пробег и залогировать</button>
                    </div>

                    {/* Добавление записи ТО */}
                    <div className="container" style={{border: '1px solid #ccc', padding: '15px', marginTop: '10px'}}>
                        <h3>2. Добавить запись о ТО (Таблица 1.5)</h3>
                        <input placeholder="Тип ТО/ремонта" value={form.type} onChange={e => setForm({...form, type: e.target.value})} />
                        <input placeholder="Описание" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                        <input type="date" placeholder="Дата проведения" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
                        <input type="number" placeholder="Пробег при проведении" value={form.mileageAtService} onChange={e => setForm({...form, mileageAtService: e.target.value})} />
                        <input type="number" placeholder="Следующее ТО (по пробегу)" value={form.nextServiceMileage} onChange={e => setForm({...form, nextServiceMileage: e.target.value})} />
                        <input type="date" placeholder="Следующее ТО (по дате)" value={form.nextServiceDate} onChange={e => setForm({...form, nextServiceDate: e.target.value})} />
                        <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                             <option value="Completed">Завершено</option>
                             <option value="Planned">Планируется</option>
                        </select>
                        <button onClick={addRecord}>Добавить запись ТО</button>
                    </div>

                    {/* История обслуживания */}
                    <div className="container" style={{marginTop: '20px'}}>
                        <h3>3. История обслуживания ({history.length} записей)</h3>
                        <table border={1} style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9em'}}>
                            <thead>
                                <tr>
                                    <th>Тип</th>
                                    <th>Дата</th>
                                    <th>Пробег (км)</th>
                                    <th>След. ТО (км)</th>
                                    <th>След. ТО (дата)</th>
                                    <th>Статус</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map(h => (
                                    <tr key={h.id}>
                                        <td>{h.type}</td>
                                        <td>{h.date}</td>
                                        <td>{h.mileageAtService}</td>
                                        <td>{h.nextServiceMileage}</td>
                                        <td>{h.nextServiceDate}</td>
                                        <td>{h.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}