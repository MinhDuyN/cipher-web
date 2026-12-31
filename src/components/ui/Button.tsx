import type { ComponentProps } from 'react';
import { buttonClasses, type ButtonVariant } from '@/components/ui/buttonClasses';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', type = 'button', className, ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
