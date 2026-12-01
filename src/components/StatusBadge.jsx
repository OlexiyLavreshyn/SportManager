const STATUS_STYLES = {
  DRAFT: 'bg-gray-800 text-gray-400 border border-gray-700',
  REGISTRATION_OPEN: 'bg-green-900/40 text-green-400 border border-green-800',
  REGISTRATION_CLOSED: 'bg-yellow-900/40 text-yellow-400 border border-yellow-800',
  BRACKET_GENERATED: 'bg-blue-900/40 text-blue-400 border border-blue-800',
  IN_PROGRESS: 'bg-orange-900/40 text-orange-400 border border-orange-800',
  COMPLETED: 'bg-purple-900/40 text-purple-400 border border-purple-800',
  CANCELLED: 'bg-red-900/40 text-red-400 border border-red-800',
  PENDING: 'bg-gray-800 text-gray-400 border border-gray-700',
  BYE: 'bg-gray-800 text-gray-500 border border-gray-700',
  USER: 'bg-blue-900/40 text-blue-400 border border-blue-800',
  ORGANIZER: 'bg-orange-900/40 text-orange-400 border border-orange-800',
}

const STATUS_LABELS = {
  REGISTRATION_OPEN: 'Open',
  REGISTRATION_CLOSED: 'Closed',
  BRACKET_GENERATED: 'Bracket Set',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  DRAFT: 'Draft',
  PENDING: 'Pending',
  BYE: 'Bye',
}

export default function StatusBadge({ status, size = 'sm' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.DRAFT
  const label = STATUS_LABELS[status] || status

  return (
    <span className={`status-badge ${style} ${size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : ''}`}>
      {label}
    </span>
  )
}
