
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchIncidents } from '../api/incidentService';
import './components.css';

const IncidentList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState(searchParams.get('severity') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIncidents = async () => {
      setLoading(true);
      setError('');

      try {
        const result = await fetchIncidents({
          search,
          severity,
          status,
          page,
          limit: 10,
        });

        setIncidents(result.data ?? []);
        setTotal(result.total ?? 0);
      } catch (err) {
        console.error(err);
        setError('Failed to load incidents. Check whether the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    loadIncidents();
  }, [search, severity, status, page]);

  const resetFilters = () => {
    setSearch('');
    setSeverity('');
    setStatus('');
    setPage(1);
    setSearchParams({});
  };

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
    setSearchParams(value ? { status: value } : {});
  };

  const changeSeverity = (value) => {
    setSeverity(value);
    setPage(1);
    setSearchParams(value ? { severity: value } : {});
  };

  if (loading) {
    return <div className="loading">Loading incidents...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <main className="container incident-page">
      <header className="section-header">
        <div>
          <h1>Incidents</h1>
          <p>Manage and track all reported incidents.</p>
        </div>

        <Link to="/incidents/new" className="btn btn-primary">
          + Create Incident
        </Link>
      </header>

      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search incidents..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          value={severity}
          onChange={(e) => changeSeverity(e.target.value)}
        >
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={status}
          onChange={(e) => changeStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Identified">Identified</option>
          <option value="Resolved">Resolved</option>
        </select>

        <button onClick={resetFilters} className="btn btn-secondary">
          Reset
        </button>
      </div>

      {incidents.length === 0 ? (
        <div className="empty-state">No incidents found.</div>
      ) : (
        <div className="incident-grid">
          {incidents.map((incident) => {
            const id = incident._id || incident.id;

            return (
              <Link
                to={`/incidents/${id}`}
                key={id}
                className="card incident-card"
              >
                <div className="incident-card-top">
                  <h3>{incident.title}</h3>
                  <span className={`badge badge-${incident.severity?.toLowerCase()}`}>
                    {incident.severity}
                  </span>
                </div>

                <span className={`status-badge status-${incident.status?.toLowerCase()}`}>
                  {incident.status}
                </span>

                <p>Service: {incident.service}</p>
                <p>Assignee: {incident.assignedTo || 'Unassigned'}</p>

                <small>
                  {incident.createdAt
                    ? new Date(incident.createdAt).toLocaleDateString()
                    : ''}
                </small>

                <span className="view-link">View details →</span>
              </Link>
            );
          })}
        </div>
      )}

      <div className="pagination">
        <span>Showing {incidents.length} of {total} incidents</span>

        <div>
          <button
            className="btn btn-secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>

          <span> Page {page} </span>

          <button
            className="btn btn-secondary"
            disabled={incidents.length < 10 || page * 10 >= total}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
};

export default IncidentList;
