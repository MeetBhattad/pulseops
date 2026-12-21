
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchIncidents } from '../api/incidentService';
import './components.css';

const Dashboard = ({ stats }) => {
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const result = await fetchIncidents({ page: 1, limit: 5 });
        setRecent(result.data ?? []);
      } catch (err) {
        console.error(err);
        setError('Unable to load recent incidents.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const cards = [
    { label: 'Total Incidents', value: stats?.total ?? 0, icon: '📊', to: '/incidents' },
    { label: 'Open', value: stats?.open ?? 0, icon: '🟦', to: '/incidents?status=Open' },
    { label: 'Investigating', value: stats?.investigating ?? 0, icon: '🟨', to: '/incidents?status=Investigating' },
    { label: 'Resolved', value: stats?.resolved ?? 0, icon: '🟩', to: '/incidents?status=Resolved' },
    { label: 'Critical', value: stats?.critical ?? 0, icon: '⚠️', to: '/incidents?severity=Critical' },
    { label: 'High', value: stats?.high ?? 0, icon: '🔴', to: '/incidents?severity=High' },
  ];

  return (
    <main className="dashboard container">
      <header className="dashboard-header">
        <div>
          <h1>PulseOps</h1>
          <p>Incident Management Overview</p>
        </div>

        <div className="dashboard-actions">
          <Link to="/incidents" className="btn btn-secondary">
            View All Incidents
          </Link>
          <Link to="/incidents/new" className="btn btn-primary">
            + Create Incident
          </Link>
        </div>
      </header>

      <section className="stats-grid">
        {cards.map((card) => (
          <Link to={card.to} key={card.label} className="card stat-card">
            <div className="stat-top">
              <span className="stat-icon">{card.icon}</span>
              <span className="stat-arrow">↗</span>
            </div>
            <div className="value">{card.value}</div>
            <div className="label">{card.label}</div>
          </Link>
        ))}
      </section>

      <section className="recent-section">
        <div className="section-header">
          <h2>Recent Incidents</h2>
          <Link to="/incidents">View all →</Link>
        </div>

        {loading ? (
          <p className="loading">Loading incidents...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : recent.length === 0 ? (
          <div className="empty-state">No incidents have been created yet.</div>
        ) : (
          <div className="recent-list">
            {recent.map((incident) => {
              const id = incident._id || incident.id;

              return (
                <Link
                  to={`/incidents/${id}`}
                  key={id}
                  className="recent-item"
                >
                  <div>
                    <h3>{incident.title}</h3>
                    <p>{incident.service} · {incident.assignedTo || 'Unassigned'}</p>
                  </div>

                  <div className="recent-badges">
                    <span className={`badge badge-${incident.severity?.toLowerCase()}`}>
                      {incident.severity}
                    </span>
                    <span className={`status-badge status-${incident.status?.toLowerCase()}`}>
                      {incident.status}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default Dashboard;
