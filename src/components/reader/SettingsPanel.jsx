'use client';

import Icon from '@/components/ui/Icon';

function Choice({ label, options, value, onChange, disabled }) {
  return (
    <div className={disabled ? 'opacity-40' : ''}>
      <p className="mb-1.5 text-xs font-semibold text-dim">{label}</p>
      <div className="grid grid-flow-col auto-cols-fr gap-1 rounded bg-ink p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={`h-10 rounded text-sm font-semibold transition-colors ${
              value === option.value ? 'bg-accent text-ink' : 'text-fg hover:bg-raised'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPanel({ open, prefs, onChange, onClose, fullscreenSupported, isFullscreen, onToggleFullscreen }) {
  const singleOnly = prefs.mode !== 'single';

  return (
    <div
      className={`fixed bottom-[7.5rem] right-3 z-40 w-[min(20rem,calc(100vw-1.5rem))] origin-bottom-right rounded-lg border border-line bg-panel p-4 shadow-2xl transition duration-200 ease-out ${
        open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
      }`}
      role="dialog"
      aria-label="Reader settings"
      aria-hidden={!open}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-lg font-semibold">Reader settings</p>
        <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded hover:bg-raised" aria-label="Close settings">
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="space-y-4">
        <Choice
          label="Reading mode"
          value={prefs.mode}
          onChange={(mode) => onChange({ mode })}
          options={[
            { value: 'vertical', label: 'Scroll' },
            { value: 'single', label: 'Single page' },
          ]}
        />
        <Choice
          label="Reading direction"
          value={prefs.direction}
          disabled={singleOnly}
          onChange={(direction) => onChange({ direction })}
          options={[
            { value: 'rtl', label: 'Right to left' },
            { value: 'ltr', label: 'Left to right' },
          ]}
        />
        <Choice
          label="Page fit"
          value={prefs.fit}
          disabled={singleOnly}
          onChange={(fit) => onChange({ fit })}
          options={[
            { value: 'screen', label: 'Fit screen' },
            { value: 'width', label: 'Fit width' },
          ]}
        />
        {fullscreenSupported && (
          <button type="button" onClick={onToggleFullscreen} className="btn btn-ghost w-full">
            <Icon name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'} size={18} />
            {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
        )}
      </div>
    </div>
  );
}
