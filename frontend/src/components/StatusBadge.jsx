import React from 'react';

const STATUS_STYLES = {
  nominal: {
    bg: 'bg-[#EDF5F1] border-[#CBE2D7] text-[#235D4B]',
    dot: 'bg-[#235D4B]',
    label: 'Nominal',
  },
  watch: {
    bg: 'bg-[#FBF4E8] border-[#EAD6B5] text-[#9A631A]',
    dot: 'bg-[#B57C2E]',
    label: 'Watch',
  },
  warning: {
    bg: 'bg-[#FBF4E8] border-[#EAD6B5] text-[#9A631A]',
    dot: 'bg-[#B57C2E]',
    label: 'Warning',
  },
  critical: {
    bg: 'bg-[#FBEEED] border-[#E8C5C3] text-[#962D28]',
    dot: 'bg-[#962D28]',
    label: 'Critical',
  },
  advisory: {
    bg: 'bg-[#EEF3F7] border-[#CBD7E3] text-[#334E68]',
    dot: 'bg-[#334E68]',
    label: 'Advisory',
  },
  open: {
    bg: 'bg-[#FBEEED] border-[#E8C5C3] text-[#962D28]',
    dot: 'bg-[#962D28]',
    label: 'Open',
  },
  acknowledged: {
    bg: 'bg-[#FBF4E8] border-[#EAD6B5] text-[#9A631A]',
    dot: 'bg-[#B57C2E]',
    label: 'Acknowledged',
  },
  resolved: {
    bg: 'bg-[#EDF5F1] border-[#CBE2D7] text-[#235D4B]',
    dot: 'bg-[#235D4B]',
    label: 'Resolved',
  },
};

export default function StatusBadge({ status, customLabel }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.nominal;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style.bg}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {customLabel || style.label}
    </span>
  );
}
