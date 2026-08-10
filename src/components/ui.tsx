import type { ReactNode } from 'react';

export function Card({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={`ui-card ${className}`} onClick={onClick}>
      {children}
    </Tag>
  );
}

export function Pill({
  label,
  selected,
  onClick,
  tone = 'lavender',
}: {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  tone?: 'lavender' | 'clay' | 'sage';
}) {
  return (
    <button
      type="button"
      className={`ui-pill ui-pill--${tone} ${selected ? 'is-selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {label}
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  return (
    <button type={type} className="ui-btn-primary" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button type="button" className="ui-btn-secondary" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <header className="ui-screen-header">
      <div className="ui-screen-header-row">
        {onBack && (
          <button className="ui-back-btn" onClick={onBack} aria-label="Go back">
            ←
          </button>
        )}
        <div className="ui-screen-header-text">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {right && <div className="ui-screen-header-right">{right}</div>}
      </div>
    </header>
  );
}

export function SliderRow({
  label,
  value,
  onChange,
  min = 1,
  max = 5,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="ui-slider-row">
      <div className="ui-slider-row-top">
        <span className="ui-slider-label">{label}</span>
        <span className="ui-slider-value">{value}</span>
      </div>
      <div className="ui-slider-track-wrap">
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="ui-slider"
          aria-label={label}
        />
      </div>
    </div>
  );
}
