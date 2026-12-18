import Icon from './Icon';

export default function EmptyState({ icon = 'book', title, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line px-6 py-14 text-center">
      <Icon name={icon} size={32} className="text-dim" />
      <p className="font-display text-xl font-semibold">{title}</p>
      {children && <div className="max-w-sm text-sm text-dim">{children}</div>}
    </div>
  );
}
