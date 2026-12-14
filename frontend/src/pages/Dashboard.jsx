
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('dashboard/stats/');

      setStats(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load dashboard statistics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Leads',
      value: stats?.total_leads ?? 0,
      description: 'All enquiries',
      color: 'blue'
    },
    {
      title: 'New Leads',
      value: stats?.new_leads ?? 0,
      description: 'New enquiries',
      color: 'purple'
    },
    {
      title: 'Contacted Leads',
      value: stats?.contacted_leads ?? 0,
      description: 'Customers contacted',
      color: 'orange'
    },
    {
      title: 'Interested Leads',
      value: stats?.interested_leads ?? 0,
      description: 'Interested customers',
      color: 'green'
    },
    {
      title: 'Converted Leads',
      value: stats?.converted_leads ?? 0,
      description: 'Converted to students',
      color: 'teal'
    },
    {
      title: 'Total Students',
      value: stats?.total_students ?? 0,
      description: 'Registered students',
      color: 'indigo'
    },
    {
      title: 'Conversion Rate',
      value: `${stats?.conversion_rate ?? 0}%`,
      description: 'Lead conversion percentage',
      color: 'pink'
    }
  ];

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h1>CRM Dashboard</h1>
          <p>Overview of your CRM activities.</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={fetchStats}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <div className="welcome-section">
        <h2>Welcome, {user?.username}!</h2>
        <p>
          Role: {user?.role?.toUpperCase()}
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="dashboard-section-title">
        <h2>
          {user?.role === 'admin'
            ? 'Admin Overview'
            : 'My Overview'}
        </h2>
        <p>
          {user?.role === 'admin'
            ? 'Statistics of all CRM records.'
            : 'Statistics of your assigned records.'}
        </p>
      </div>

      {loading && !stats ? (
        <p className="dashboard-loading">
          Loading dashboard statistics...
        </p>
      ) : (
        <div className="stats-grid">
          {cards.map((card) => (
            <div
              className={`stats-card ${card.color}`}
              key={card.title}
            >
              <p className="stats-title">
                {card.title}
              </p>

              <h2 className="stats-value">
                {card.value}
              </h2>

              <p className="stats-description">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="dashboard-section-title">
        <h2>Quick Access</h2>
        <p>Manage your CRM records.</p>
      </div>

      <div className="dashboard-cards">
        <Link to="/leads" className="dashboard-card">
          <h3>Lead Management</h3>
          <p>Manage customer enquiries and leads.</p>
        </Link>

        <Link to="/students" className="dashboard-card">
          <h3>Student Registration</h3>
          <p>Manage registered students.</p>
        </Link>
      </div>

    </div>
  );
}

export default Dashboard;
