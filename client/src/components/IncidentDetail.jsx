import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchIncidentById,
  deleteIncident,
} from '../api/incidentService';

function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIncident = async () => {
      try {
        const result = await fetchIncidentById(id);
        setIncident(result.data ?? result.incident ?? result);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load this incident.');
      } finally {
        setLoading(false);
      }
    };

    loadIncident();
  }, [id]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this incident? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await deleteIncident(id);
      navigate('/incidents');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete this incident.');
    }
  };

  if (loading) return <main className="container">Loading incident...</main>;

  if (error && !incident) {
    return (
      <main className="container">
        <p className="form-error">{error}</p>
        <Link to="/incidents" className="btn btn-secondary">Back to incidents</Link>
      </main>
    );
  }

  if (!incident) return null;

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString() : 'Not available';

  const activity = [...(incident.activityLog ?? [])].reverse();

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <div className="page-navigation">
  <Link to="/incidents" className="back-link">← All incidents</Link>
  <Link to="/" className="back-link">Dashboard</Link>
</div>
          <h1>{incident.title}</h1>
          <p>Incident details and activity history</p>
        </div>

        <div className="form-actions">
          <Link to={`/incidents/${id}/edit`} className="btn btn-primary">
            Edit incident
          </Link>
          <button onClick={handleDelete} className="btn btn-danger">
            Delete
          </button>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <section className="detail-card">
        <div className="detail-badges">
          <span className={`status-badge status-${incident.status?.toLowerCase()}`}>
            {incident.status}
          </span>
          <span className={`severity-badge severity-${incident.severity?.toLowerCase()}`}>
            {incident.severity} severity
          </span>
        </div>

        <h2>Description</h2>
        <p className="detail-description">{incident.description}</p>

        <div className="detail-grid">
          <div>
            <span className="detail-label">Service</span>
            <strong>{incident.service}</strong>
          </div>
          <div>
            <span className="detail-label">Assigned to</span>
            <strong>{incident.assignedTo || 'Unassigned'}</strong>
          </div>
          <div>
            <span className="detail-label">Created</span>
            <strong>{formatDate(incident.createdAt)}</strong>
          </div>
          <div>
            <span className="detail-label">Last updated</span>
            <strong>{formatDate(incident.updatedAt)}</strong>
          </div>
          <div>
            <span className="detail-label">Incident ID</span>
            <strong className="id-text">{incident._id ?? incident.id}</strong>
          </div>
        </div>
      </section>

      <section className="detail-card activity-section">
        <h2>Activity history</h2>

        {activity.length === 0 ? (
          <p className="muted-text">No activity has been recorded yet.</p>
        ) : (
          <div className="activity-list">
            {activity.map((item, index) => (
              <div className="activity-item" key={item._id ?? index}>
                <div className="activity-dot" />
                <div>
                  <strong>{item.action || 'Incident updated'}</strong>
                  <p>{item.details}</p>
                  <span className="detail-label">
                    {formatDate(item.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default IncidentDetail;