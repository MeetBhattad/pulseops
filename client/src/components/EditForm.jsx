import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchIncidentById,
  updateIncident,
} from '../api/incidentService';

const emptyForm = {
  title: '',
  description: '',
  severity: 'Medium',
  status: 'Open',
  service: '',
  assignedTo: '',
};

function EditForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIncident = async () => {
      try {
        const result = await fetchIncidentById(id);
        const incident = result.data ?? result.incident ?? result;

        setForm({
          title: incident.title ?? '',
          description: incident.description ?? '',
          severity: incident.severity ?? 'Medium',
          status: incident.status ?? 'Open',
          service: incident.service ?? '',
          assignedTo: incident.assignedTo ?? '',
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load this incident.');
      } finally {
        setLoading(false);
      }
    };

    loadIncident();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await updateIncident(id, form);
      navigate(`/incidents/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update incident.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="container">Loading incident...</main>;

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Edit Incident</h1>
          <p>Update incident information and status.</p>
        </div>
        <Link to={`/incidents/${id}`} className="btn btn-secondary">Cancel</Link>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <label>
          Incident title
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            maxLength={2000}
            required
          />
        </label>

        <div className="form-row">
          <label>
            Severity
            <select name="severity" value={form.severity} onChange={handleChange}>
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </label>

          <label>
            Status
            <select name="status" value={form.status} onChange={handleChange}>
              <option>Open</option>
              <option>Investigating</option>
              <option>Identified</option>
              <option>Resolved</option>
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Service
            <input
              name="service"
              value={form.service}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Assigned to
            <input
              name="assignedTo"
              value={form.assignedTo}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="form-actions">
          <Link to={`/incidents/${id}`} className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default EditForm;