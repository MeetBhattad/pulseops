// Reusable badge components for severity and status values
export const SeverityBadge = ({ severity }) => (
  <span className={`badge badge-${severity ? severity.toLowerCase() : 'medium'}`}>
    {severity}
  </span>
);

export const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status ? status.toLowerCase() : 'open'}`}>
    {status}
  </span>
);
