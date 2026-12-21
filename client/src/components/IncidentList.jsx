import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchIncidents } from '../api/incidentService';
import './components.css';

const IncidentList = () => {
  const [searchParams] = useSearchParams();

  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState(searchParams.get('severity') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const limit = 10;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  useEffect(() => {
    setSeverity(searchParams.get('severity') || '');
    setStatus(searchParams.get('status') || '');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;

    const loadIncidents = async () => {
      setLoading(true);
      setError('');

      try {
        const result = await fetchIncidents({
          search,
          severity,
          status,
          page,
          limit,
        });

        if (!cancelled) {
          setIncidents(result.data ?? []);
          setTotal(result.total ?? 0);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            'Unable to load incidents. Please try again.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadIncidents();

    return () => {
      cancelled = true;
    };
  }, [search, severity, status, page]);

  const resetFilters = () => {
    setSearch('');
    setSeverity('');
    setStatus('');
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <main className="container incidents-page">
      <header className="page-header incidents-page-header">
        <div>
  <div className="page-navigation">
    <Link to="/" className="back-link">← Dashboard</Link>
  </div>
  <h1>Incidents</h1>
  <p>Manage and track all reported incidents.</p>
</div>

        <Link to="/incidents/new" className="btn btn-primary">
          + Create incident
        </Link>
      </header>

      <section className="incident-filters">
        <div className="incident-search-wrap">
          <input
            className="filter-control incident-search"
            type="search"
            placeholder="Search by title, description or service..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="filter-control"
          value={severity}
          onChange={(e) => {
            setSeverity(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by severity"
        >
          <option value="">All severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          className="filter-control"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Identified">Identified</option>
          <option value="Resolved">Resolved</option>
        </select>

        <button
          type="button"
          className="btn btn-secondary reset-button"
          onClick={resetFilters}
        >
          Reset
        </button>
      </section>

      <div className="incidents-results-heading">
        <span>
          {loading
            ? 'Loading incidents...'
            : `${total} incident${total === 1 ? '' : 's'} found`}
        </span>

        {(search || severity || status) && (
          <button className="clear-filters" onClick={resetFilters}>
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="incidents-state">Loading incidents...</div>
      ) : error ? (
        <div className="incidents-state incidents-error">
          <p>{error}</p>
          <button
            className="btn btn-secondary"
            onClick={() => setPage((current) => current)}
          >
            Try again
          </button>
        </div>
      ) : incidents.length === 0 ? (
        <div className="incidents-empty">
          <div className="empty-icon">—</div>
          <h3>No incidents found</h3>
          <p>
            {search || severity || status
              ? 'Try changing your search or filters.'
              : 'There are no incidents to display yet.'}
          </p>
          {search || severity || status ? (
            <button className="btn btn-secondary" onClick={resetFilters}>
              Clear filters
            </button>
          ) : (
            <Link to="/incidents/new" className="btn btn-primary">
              Create an incident
            </Link>
          )}
        </div>
      ) : (
        <>
          <section className="incident-list-grid">
            {incidents.map((incident) => {
              const id = incident._id ?? incident.id;

              return (
                <article className="incident-card" key={id}>
                  <div className="incident-card-top">
                    <span
                      className={`severity-badge severity-${incident.severity?.toLowerCase()}`}
                    >
                      {incident.severity}
                    </span>

                    <span
                      className={`status-badge status-${incident.status?.toLowerCase()}`}
                    >
                      {incident.status}
                    </span>
                  </div>

                  <h2 className="incident-card-title">
                    <Link to={`/incidents/${id}`}>
                      {incident.title}
                    </Link>
                  </h2>

                  <p className="incident-card-service">
                    {incident.service}
                  </p>

                  <div className="incident-card-divider" />

                  <div className="incident-card-bottom">
                    <div className="incident-card-meta">
                      <span>
                        Assignee
                      </span>
                      <strong>
                        {incident.assignedTo || 'Unassigned'}
                      </strong>
                    </div>

                    <div className="incident-card-meta">
                      <span>Created</span>
                      <strong>{formatDate(incident.createdAt)}</strong>
                    </div>
                  </div>

                  <Link
                    to={`/incidents/${id}`}
                    className="incident-card-link"
                  >
                    View details <span aria-hidden="true">→</span>
                  </Link>
                </article>
              );
            })}
          </section>

          <footer className="incidents-pagination">
            <span>
              Page {page} of {totalPages}
            </span>

            <div className="pagination-controls">
              <button
                className="btn btn-secondary"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>

              <button
                className="btn btn-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          </footer>
        </>
      )}
    </main>
  );
};

export default IncidentList;