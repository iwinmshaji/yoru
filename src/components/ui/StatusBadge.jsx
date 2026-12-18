const TONES = {
  Ongoing: 'border-teal/50 text-teal',
  Completed: 'border-accent/50 text-accent',
  Hiatus: 'border-dim/50 text-dim',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[status]}`}>
      {status}
    </span>
  );
}
