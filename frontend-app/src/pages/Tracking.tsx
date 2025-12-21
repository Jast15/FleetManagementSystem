import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

// Фикс иконок Leaflet в React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// КОНСТАНТЫ СИМУЛЯЦИИ
const ASTRAKHAN_LAT = 46.3601;
const ASTRAKHAN_LNG = 48.0538;
const START_ZOOM = 13;
const MAX_STEP_DEGREE = 0.003; 
const UPDATE_INTERVAL_MS = 3000; 

let currentDirection = { 
    lat: (Math.random() - 0.5) * MAX_STEP_DEGREE,
    lng: (Math.random() - 0.5) * MAX_STEP_DEGREE 
};

export default function Tracking() {
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [selectedId, setSelectedId] = useState('');
    const [currentRentalId, setCurrentRentalId] = useState<number | null>(null); // ID текущей активной аренды
    const [isSimulating, setIsSimulating] = useState(false);
    
    // Состояние маршрута
    const [path, setPath] = useState<[number, number][]>([]);
    const [currentPos, setCurrentPos] = useState<[number, number] | null>(null);
    const [totalDist, setTotalDist] = useState(0); 
    const [routesHistory, setRoutesHistory] = useState<any[]>([]);

    const intervalRef = useRef<any>(null);

    // Загрузка машин
    useEffect(() => {
        loadVehicles();
        setCurrentPos([ASTRAKHAN_LAT, ASTRAKHAN_LNG]);
    }, []);

    const loadVehicles = () => {
        axios.get('http://localhost:8082/vehicles').then(res => setVehicles(res.data));
    }

    const loadHistory = (id: string) => {
        axios.get(`http://localhost:8083/location/rentals/history/${id}`).then(res => setRoutesHistory(res.data));
    }

    const handleSelect = (id: string) => {
        setSelectedId(id);
        setCurrentPos([ASTRAKHAN_LAT, ASTRAKHAN_LNG]);
        setPath([[ASTRAKHAN_LAT, ASTRAKHAN_LNG]]);
        setTotalDist(0);
        loadHistory(id);
    };

    const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        var R = 6371; 
        var dLat = (lat2 - lat1) * (Math.PI/180);
        var dLon = (lon2 - lon1) * (Math.PI/180); 
        var a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * (Math.PI/180)) * Math.cos(lat2 * (Math.PI/180)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
        return R * c;
    }

    const toggleSimulation = async () => {
        if (isSimulating) {
            // === ОСТАНОВКА (ЗАВЕРШЕНИЕ АРЕНДЫ) ===
            clearInterval(intervalRef.current);
            setIsSimulating(false);

            if (currentRentalId) {
                try {
                    // Отправляем запрос в Location Service завершить аренду
                    // Он сам рассчитает конечный пробег, обновит Fleet Service и освободит машину
                    await axios.post(`http://localhost:8083/location/rentals/finish/${currentRentalId}?distance=${totalDist}`, 
                        JSON.stringify(path), 
                        { headers: { 'Content-Type': 'application/json' } }
                    );

                    alert(`Аренда завершена! Пройдено: ${totalDist.toFixed(2)} км.`);
                    
                    loadHistory(selectedId); // Обновить историю
                    loadVehicles(); // Обновить статусы машин в списке
                    setCurrentRentalId(null);
                } catch (error) {
                    console.error("Ошибка при завершении аренды", error);
                    alert("Ошибка сохранения данных аренды");
                }
            }

        } else {
            // === СТАРТ (ОТКРЫТИЕ АРЕНДЫ) ===
            if (!selectedId) return alert("Выберите машину");

            try {
                // 1. Создаем аренду на бэкенде
                const res = await axios.post(`http://localhost:8083/location/rentals/start/${selectedId}`);
                const rentalData = res.data;
                
                setCurrentRentalId(rentalData.id);
                console.log("Аренда началась, ID:", rentalData.id);

                // 2. Запускаем визуализацию
                setIsSimulating(true);
                setPath([[currentPos![0], currentPos![1]]]);
                setTotalDist(0);
                
                intervalRef.current = setInterval(() => {
                    setCurrentPos((prevPos) => {
                        if (!prevPos) return [ASTRAKHAN_LAT, ASTRAKHAN_LNG];
                        
                        // Логика движения (прежняя)
                        const NOISE_FACTOR = 0.1;
                        currentDirection.lat += (Math.random() - 0.5) * NOISE_FACTOR * MAX_STEP_DEGREE;
                        currentDirection.lng += (Math.random() - 0.5) * NOISE_FACTOR * MAX_STEP_DEGREE;
                        currentDirection.lat = Math.max(-MAX_STEP_DEGREE, Math.min(MAX_STEP_DEGREE, currentDirection.lat));
                        currentDirection.lng = Math.max(-MAX_STEP_DEGREE, Math.min(MAX_STEP_DEGREE, currentDirection.lng));

                        const newLat = prevPos[0] + currentDirection.lat;
                        const newLng = prevPos[1] + currentDirection.lng;
                        const newPoint: [number, number] = [newLat, newLng];
                        const distStep = getDistanceFromLatLonInKm(prevPos[0], prevPos[1], newLat, newLng);
                        
                        setTotalDist(d => d + distStep);
                        setPath(prevPath => [...prevPath, newPoint]);
                        return newPoint;
                    });
                }, UPDATE_INTERVAL_MS);

            } catch (error) {
                console.error("Ошибка старта аренды", error);
                alert("Не удалось начать аренду. Возможно, машина занята.");
            }
        }
    };

    return (
        <div className="container" style={{display: 'flex', flexDirection: 'column', height: '90vh'}}>
            <h2>GPS Трекинг и Аренда (Астрахань)</h2>
            
            <div style={{marginBottom: '10px', display: 'flex', gap: '10px', alignItems: 'center'}}>
                <select onChange={e => handleSelect(e.target.value)} disabled={isSimulating}>
                    <option value="">-- Выберите авто --</option>
                    {vehicles.map(v => (
                        <option key={v.id} value={v.id} disabled={v.status !== 'AVAILABLE' && v.id.toString() !== selectedId}>
                            {v.make} {v.model} ({v.licensePlate}) - {v.status}
                        </option>
                    ))}
                </select>

                <button 
                    onClick={toggleSimulation} 
                    style={{backgroundColor: isSimulating ? 'red' : 'green', color: 'white'}}
                    disabled={!selectedId}
                >
                    {isSimulating ? "Завершить Аренду" : "Начать Аренду (Старт)"}
                </button>
                
                {isSimulating && <span><b>Аренда активна.</b> Пройдено: {totalDist.toFixed(3)} км</span>}

                <Link to="/rentals" style={{marginLeft: 'auto'}}>Перейти к таблице всех аренд</Link>
            </div>

            <div style={{display: 'flex', gap: '20px', flex: 1}}>
                {/* КАРТА */}
                <div style={{flex: 2, border: '2px solid #ccc'}}>
                    {currentPos ? (
                        <MapContainer center={currentPos} zoom={START_ZOOM} style={{ height: '100%', width: '100%' }} key={selectedId}>
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; OpenStreetMap contributors'
                            />
                            <Marker position={currentPos}>
                                <Popup>Автомобиль здесь</Popup>
                            </Marker>
                            <Polyline positions={path} color="blue" />
                        </MapContainer>
                    ) : (
                        <div style={{padding: '20px'}}>Выберите автомобиль для начала аренды</div>
                    )}
                </div>

                {/* ИСТОРИЯ */}
                <div style={{flex: 1, background: '#f5f5f5', padding: '10px', overflowY: 'auto'}}>
                    <h3>История аренды этого авто</h3>
                    <ul style={{listStyle: 'none', padding: 0}}>
                        {routesHistory.map(r => (
                            <li key={r.id} style={{background: 'white', margin: '5px 0', padding: '5px', border: '1px solid #ddd'}}>
                                <b>Аренда #{r.id}</b> ({r.status})<br/>
                                Выдача: {new Date(r.startTime).toLocaleString()}<br/>
                                {r.endTime && <>Возврат: {new Date(r.endTime).toLocaleString()}<br/></>}
                                Пробег: {Math.round(r.startMileage)}{' → '}{r.endMileage ? Math.round(r.endMileage) : "..."} км<br/>
                                Дистанция: <b>{r.distanceTraveled ? r.distanceTraveled.toFixed(2) : 0} км</b>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}