import type { ButtonHTMLAttributes, MouseEventHandler } from 'react';

export const BUTTON_VARIANTS = ['contained', 'outlined', 'text'] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style of the button. */
  variant: ButtonVariant;
  /** Optional text content. */
  label?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}
