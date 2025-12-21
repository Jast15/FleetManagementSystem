const Dashboard = () => {
  const token = localStorage.getItem('token');

  return (
    <div className="container">
      <h2>Дашборд автопарка</h2>
      {token ? (
        <div className="success">Вы успешно авторизованы!</div>
      ) : (
        <div className="error">Доступ ограничен. Войдите в систему.</div>
      )}
    </div>
  );
};

export default Dashboard;