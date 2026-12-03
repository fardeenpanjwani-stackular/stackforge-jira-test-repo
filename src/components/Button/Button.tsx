import type { ButtonProps, ButtonVariant } from './Button.types.js';

const BASE_CLASSES =
  'inline-flex items-center justify-center rounded px-4 py-2 text-sm font-medium uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  contained: 'bg-blue-600 text-white shadow-md hover:bg-blue-700',
  outlined:
    'bg-transparent border border-blue-600 text-blue-600 shadow-none hover:bg-blue-50',
  text: 'bg-transparent border-0 text-blue-600 shadow-none hover:bg-blue-50',
};

const DISABLED_CLASSES = 'opacity-50 cursor-not-allowed pointer-events-none';

export function Button({
  variant,
  label,
  className,
  disabled,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    disabled ? DISABLED_CLASSES : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      {...rest}
      className={classes}
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
    >
      {label ?? children}
    </button>
  );
}
