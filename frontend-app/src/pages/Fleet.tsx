import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Интерфейс для данных автомобиля (id теперь не опционален для редактирования/удаления)
interface Vehicle {
  id?: number;
  make: string;
  model: string;
  licensePlate: string;
  vin: string;
  year: number;
  color: string;
  mileage: number; // Хранится как Double, но отображается как целое
  status: string;
  currentEmployeeId: number | null;
}

const initialFormState: Vehicle = {
  make: '',
  model: '',
  licensePlate: '',
  vin: '',
  year: 2020,
  color: '',
  mileage: 0,
  status: 'AVAILABLE',
  currentEmployeeId: null,
};

const Fleet = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [formData, setFormData] = useState<Vehicle>(initialFormState);
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('token');
  // NOTE: Заголовки авторизации обычно добавляются только для защищенных эндпоинтов.
  // В нашем примере все эндпоинты Fleet Service защищены.
  const headers = { Authorization: `Bearer ${token}` };

  // 1. Получение списка машин
  const fetchVehicles = async () => {
    try {
      const response = await axios.get('http://localhost:8082/vehicles', { headers });
      setVehicles(response.data);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      setMessage('Ошибка загрузки автопарка. Проверьте, запущен ли Fleet Service.');
    }
  };

  useEffect(() => {
    if (token) {
      fetchVehicles();
    } else {
      setMessage('Для просмотра автопарка необходима авторизация.');
    }
  }, [token]);

  // 2. Обновленная обработка отправки формы (Создание ИЛИ Редактирование)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingVehicleId) {
        // Редактирование (PUT)
        await axios.put(`http://localhost:8082/vehicles/${editingVehicleId}`, formData, { headers });
        setMessage('Машина успешно обновлена!');
        setEditingVehicleId(null); // Выход из режима редактирования
      } else {
        // Создание (POST)
        await axios.post('http://localhost:8082/vehicles', formData, { headers });
        setMessage('Машина успешно добавлена!');
      }
      setFormData(initialFormState); // Очистка формы
      fetchVehicles(); // Обновление списка
    } catch (error) {
      console.error('Error submitting vehicle data:', error);
      setMessage('Ошибка при сохранении машины. Проверьте данные (VIN должен быть уникальным).');
    }
  };

  // 3. Функции для действий
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: (type === 'number' || name === 'year' || name === 'mileage') ? Number(value) : value
    });
  };

  const handleEdit = (vehicle: Vehicle) => {
    // Заполняем форму данными выбранного автомобиля
    setEditingVehicleId(vehicle.id as number);
    setFormData({
        ...vehicle,
        // Убеждаемся, что currentEmployeeId — это число или null
        currentEmployeeId: vehicle.currentEmployeeId === undefined ? null : vehicle.currentEmployeeId,
    });
    setMessage(''); // Сбрасываем сообщение
  };

  const handleCancelEdit = () => {
    setEditingVehicleId(null);
    setFormData(initialFormState);
    setMessage('');
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;
    if (!window.confirm(`Вы уверены, что хотите удалить автомобиль с ID ${id}?`)) {
      return;
    }
    try {
      await axios.delete(`http://localhost:8082/vehicles/${id}`, { headers });
      setMessage(`Машина с ID ${id} успешно удалена.`);
      fetchVehicles(); // Обновление списка
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      setMessage('Ошибка удаления машины.');
    }
  };

  if (!token) {
    return (
      <div className="container">
        <h2 className="error">Доступ запрещен. Пожалуйста, войдите в систему.</h2>
      </div>
    );
  }

  // Простые стили для таблицы
  const tableHeaderStyle: React.CSSProperties = { border: '1px solid #ddd', padding: '8px', textAlign: 'left' };
  const tableCellStyle: React.CSSProperties = { border: '1px solid #ddd', padding: '8px' };
  const actionButtonStyle: React.CSSProperties = { margin: '0 5px', padding: '5px 10px', cursor: 'pointer' };


  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <h2>Управление Автопарком</h2>
      {message && <p className={message.includes('успешно') ? 'success' : 'error'}>{message}</p>}

      {/* ФОРМА ДОБАВЛЕНИЯ/РЕДАКТИРОВАНИЯ МАШИНЫ */}
      <h3>{editingVehicleId ? `Редактирование машины ID: ${editingVehicleId}` : 'Добавить новую машину'}</h3>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <input name="make" placeholder="Марка (Toyota)" value={formData.make} onChange={handleChange} required />
        <input name="model" placeholder="Модель (Camry)" value={formData.model} onChange={handleChange} required />
        <input name="licensePlate" placeholder="Госномер (A777AA77)" value={formData.licensePlate} onChange={handleChange} required />
        <input name="vin" placeholder="VIN-код" value={formData.vin} onChange={handleChange} required />
        <input name="year" type="number" placeholder="Год выпуска" value={formData.year} onChange={handleChange} required />
        <input name="color" placeholder="Цвет" value={formData.color} onChange={handleChange} required />
        {/* При вводе пробега используем точное значение из formData.mileage, чтобы не потерять точность при редактировании */}
        <input name="mileage" type="number" placeholder="Пробег" value={formData.mileage} onChange={handleChange} required />
        <select name="status" value={formData.status} onChange={handleChange}>
          <option value="AVAILABLE">AVAILABLE (Свободна)</option>
          <option value="RENTED">RENTED (В аренде)</option>
          <option value="MAINTENANCE">MAINTENANCE (В ремонте)</option>
        </select>
        
        {editingVehicleId ? (
            <div style={{ gridColumn: '1 / span 2', display: 'flex', justifyContent: 'space-between' }}>
                <button type="submit" style={{ flexGrow: 1, marginRight: '10px' }}>Сохранить Изменения</button>
                <button type="button" onClick={handleCancelEdit} style={{ flexGrow: 1, backgroundColor: '#f44336' }}>Отмена</button>
            </div>
        ) : (
            <button type="submit" style={{ gridColumn: '1 / span 2' }}>Добавить</button>
        )}
      </form>

      {/* ТАБЛИЦА АВТОМОБИЛЕЙ */}
      <h3 style={{ marginTop: '30px' }}>Текущий автопарк ({vehicles.length})</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f2f2f2' }}>
            <th style={tableHeaderStyle}>ID</th>
            <th style={tableHeaderStyle}>Марка/Модель</th>
            <th style={tableHeaderStyle}>Госномер</th>
            <th style={tableHeaderStyle}>Год</th>
            <th style={tableHeaderStyle}>Пробег</th>
            <th style={tableHeaderStyle}>Статус</th>
            <th style={tableHeaderStyle}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((v) => (
            <tr key={v.id}>
              <td style={tableCellStyle}>{v.id}</td>
              <td style={tableCellStyle}>{v.make} {v.model}</td>
              <td style={tableCellStyle}>{v.licensePlate}</td>
              <td style={tableCellStyle}>{v.year}</td>
              <td style={tableCellStyle}>
                {/* >>> ВАЖНО: Округляем пробег для отображения пользователю <<< */}
                {Math.round(v.mileage)} км
              </td>
              <td style={tableCellStyle}>{v.status}</td>
              <td style={tableCellStyle}>
                <button style={{ ...actionButtonStyle, backgroundColor: '#4CAF50', color: 'white' }} onClick={() => handleEdit(v)}>
                    Редактировать
                </button>
                <button style={{ ...actionButtonStyle, backgroundColor: '#f44336', color: 'white' }} onClick={() => handleDelete(v.id)}>
                    Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Fleet;