import React from 'react';
import { CheckCircle, XCircle, Clock, Star, MessageSquare, Minus } from 'lucide-react';

const statusConfig = {
  applied: { label: 'Applied', className: 'status-applied', icon: Clock },
  shortlisted: { label: 'Shortlisted', className: 'status-shortlisted', icon: Star },
  interview: { label: 'Interview', className: 'status-interview', icon: MessageSquare },
  selected: { label: 'Selected ✓', className: 'status-selected', icon: CheckCircle },
  rejected: { label: 'Rejected', className: 'status-rejected', icon: XCircle },
  withdrawn: { label: 'Withdrawn', className: 'status-withdrawn', icon: Minus },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.applied;
  const Icon = config.icon;
  return (
    <span className={config.className}>
      <Icon size={11} />
      {config.label}
    </span>
  );
}
