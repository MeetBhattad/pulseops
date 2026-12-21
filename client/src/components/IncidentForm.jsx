import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createIncident } from '../api/incidentService';

const initialForm = {
  title: '',
  description: '',
  severity: 'Medium',
  service: '',
  assignedTo: '',
};

function IncidentForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const result = await createIncident(form);
      const incident = result.data ?? result.incident ?? result;
      const id = incident._id ?? incident.id;

      if (id) navigate(`/incidents/${id}`);
      else navigate('/incidents');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create incident. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Create Incident</h1>
          <p>Report and track a new service incident.</p>
        </div>
        <Link to="/incidents" className="btn btn-secondary">Back to incidents</Link>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <label>
          Incident title
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Payment service unavailable"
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
            placeholder="Describe the issue and its impact..."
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
            Service
            <input
              name="service"
              value={form.service}
              onChange={handleChange}
              placeholder="e.g. Payment API"
              required
            />
          </label>
        </div>

        <label>
          Assigned to
          <input
            name="assignedTo"
            value={form.assignedTo}
            onChange={handleChange}
            placeholder="Team member name (optional)"
          />
        </label>

        <div className="form-actions">
          <Link to="/incidents" className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Creating...' : 'Create incident'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default IncidentForm;