import { Link } from 'react-router-dom';

const DEFAULT_STEPS = [
  { key: 'carrito', label: 'Carrito' },
  { key: 'envio', label: 'Envío' },
  { key: 'pago', label: 'Pago' },
];

export default function CheckoutSteps({ current, onStepClick, steps = DEFAULT_STEPS, firstStepHref = '/carrito' }) {
  const currentIndex = steps.findIndex((s) => s.key === current);

  return (
    <nav className="flex items-center gap-2 text-[11px] uppercase tracking-wide">
      {steps.map((step, i) => {
        const isCurrent = i === currentIndex;
        const isPast = i < currentIndex;
        const label = (
          <span className={isCurrent ? 'text-ink font-medium' : isPast ? 'text-ink' : 'text-muted'}>
            {step.label}
          </span>
        );

        let content = label;
        if (isPast && i === 0 && firstStepHref) {
          content = (
            <Link to={firstStepHref} className="link-underline">
              {label}
            </Link>
          );
        } else if (isPast && onStepClick) {
          content = (
            <button type="button" onClick={() => onStepClick(step.key)} className="link-underline">
              {label}
            </button>
          );
        }

        return (
          <span key={step.key} className="flex items-center gap-2">
            {i > 0 && <span className="text-muted">→</span>}
            {content}
          </span>
        );
      })}
    </nav>
  );
}