import { useId } from 'react';

export default function FormField({
  label,
  index,
  error,
  hint,
  as = 'input',
  className = '',
  children,
  ...inputProps
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const Control = as;

  return (
    <div className={className}>
      <label htmlFor={id} className="label-mono flex items-baseline gap-2">
        {index && <span className="text-signal">{index}</span>}
        <span>{label}</span>
        {inputProps.required && <span className="text-ink/40" aria-hidden="true">*</span>}
      </label>
      {children ?? (
        <Control
          id={id}
          className={`field ${as === 'textarea' ? 'min-h-32 resize-y leading-relaxed' : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
      )}
      {error ? (
        <p id={errorId} className="mt-1.5 font-mono text-[0.7rem] text-st-rejected">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 font-mono text-[0.7rem] text-ink-soft">{hint}</p>
      )}
    </div>
  );
}
