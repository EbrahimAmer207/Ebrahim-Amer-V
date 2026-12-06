import React from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'minimal';

export function getButtonClassName(variant: ButtonVariant = 'primary', className = ''): string {
  return `${styles.button} ${styles[variant]} ${className}`.trim();
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
  magnetic?: boolean;
}

export function Button({
  variant = 'primary',
  children,
  magnetic: _magnetic,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  void _magnetic;
  return (
    <button type={type} className={getButtonClassName(variant, className)} {...props}>
      <span className={styles.label}>{children}</span>
    </button>
  );
}
