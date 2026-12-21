import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchIncidents } from '../api/incidentService';
import './components.css';

import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../api/authService';

const Dashboard = ({ stats }) => {

  const navigate = useNavigate();

const handleLogout = () => {
  logoutUser();
  navigate('/login', { replace: true });
};
  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [errorRecent, setErrorRecent] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadRecent = async () => {
      try {
        const result = await fetchIncidents({ page: 1, limit: 5 });
        const incidents = result.data ?? [];

        if (!cancelled) setRecent(incidents.slice(0, 5));
      } catch {
        if (!cancelled) setErrorRecent('Unable to load recent incidents.');
      } finally {
        if (!cancelled) setLoadingRecent(false);
      }
    };

    loadRecent();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) {
    return (
      <main className="dashboard-shell">
        <div className="dashboard-loading">Loading dashboard...</div>
      </main>
    );
  }

  const metrics = [
    {
      label: 'Total incidents',
      value: stats.total ?? 0,
      note: 'Across all services',
      link: '/incidents',
    },
    {
      label: 'Open incidents',
      value: stats.open ?? 0,
      note: 'Awaiting investigation',
      link: '/incidents?status=Open',
    },
    {
      label: 'Investigating',
      value: stats.investigating ?? 0,
      note: 'Currently being worked on',
      link: '/incidents?status=Investigating',
    },
    {
      label: 'Resolved',
      value: stats.resolved ?? 0,
      note: 'Successfully closed',
      link: '/incidents?status=Resolved',
      style: 'resolved',
    },
  ];

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <main className="dashboard-shell">
      <header className="dashboard-topbar">
  <Link to="/" className="brand">
    <span className="brand-mark">P</span>
    <span>PulseOps</span>
  </Link>

  <nav className="dashboard-nav">
    <Link to="/" className="active">Overview</Link>
    <Link to="/incidents">Incidents</Link>
  </nav>

  <div className="dashboard-actions">
    <Link to="/incidents/new" className="btn btn-primary">
      + New incident
    </Link>

    <button onClick={handleLogout} className="btn btn-secondary">
      Sign out
    </button>
  </div>
</header>

      <section className="dashboard-heading">
        <div>
          <h1 className="dashboard-title">Overview</h1>
          <p className="dashboard-subtitle">
            Monitor incidents and service health across your workspace.
          </p>
        </div>

        <div className="dashboard-actions">
          <Link to="/incidents" className="btn btn-secondary">
            View all incidents
          </Link>
        </div>
      </section>

      <section className="metrics-grid">
        {metrics.map((metric) => (
          <Link
            to={metric.link}
            className={`metric-card ${metric.style ?? ''}`}
            key={metric.label}
          >
            <div className="metric-label">{metric.label}</div>
            <div className="metric-value">{metric.value}</div>
            <div className="metric-note">{metric.note}</div>
          </Link>
        ))}
      </section>

      <div className="section-heading">
        <h2>Recent incidents</h2>
        <Link to="/incidents" className="section-link">
          View all incidents →
        </Link>
      </div>

      <section className="incident-panel">
        {loadingRecent ? (
          <div className="dashboard-loading">Loading recent incidents...</div>
        ) : errorRecent ? (
          <div className="dashboard-error">{errorRecent}</div>
        ) : recent.length === 0 ? (
          <div className="dashboard-empty">
            <p>No incidents have been reported yet.</p>
            <Link to="/incidents/new" className="section-link">
              Create your first incident →
            </Link>
          </div>
        ) : (
          <>
            <table className="incident-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Assignee</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {recent.map((incident) => {
                  const id = incident._id ?? incident.id;

                  return (
                    <tr key={id}>
                      <td>
                        <Link
                          to={`/incidents/${id}`}
                          className="incident-title-link"
                        >
                          {incident.title}
                        </Link>
                        <div className="incident-service">
                          {incident.service}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`severity-badge severity-${incident.severity?.toLowerCase()}`}
                        >
                          {incident.severity}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge status-${incident.status?.toLowerCase()}`}
                        >
                          {incident.status}
                        </span>
                      </td>

                      <td className="table-assignee">
                        {incident.assignedTo || 'Unassigned'}
                      </td>

                      <td className="table-date">
                        {formatDate(incident.createdAt)}
                      </td>

                      <td>
                        <Link
                          to={`/incidents/${id}`}
                          className="table-view-link"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="dashboard-footer">
              <span>Showing {recent.length} recent incidents</span>
              <Link to="/incidents" className="section-link">
                Open incident list →
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Dashboard;