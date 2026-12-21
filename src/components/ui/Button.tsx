import clsx from 'clsx'
import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'dark' | 'outline' | 'quiet'
type ButtonSize = 'md' | 'lg'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white',
  dark: 'bg-ink text-white',
  outline: 'bg-surface border border-line text-ink',
  quiet: 'bg-pill text-muted',
}

const sizeClass: Record<ButtonSize, string> = {
  md: 'px-[18px] py-[9px] text-[14px]',
  lg: 'px-[22px] py-[12px] text-[15px]',
}

export default function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center rounded-control font-bold whitespace-nowrap transition-opacity disabled:cursor-not-allowed disabled:opacity-50 not-disabled:hover:opacity-90',
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...props}
    />
  )
}
