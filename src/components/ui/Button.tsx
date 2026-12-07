import type { ComponentProps } from 'react'

const VARIANTS = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'border border-line bg-surface hover:bg-hover',
  ghost: 'hover:bg-hover',
  danger: 'bg-danger text-surface hover:opacity-85',
}

type ButtonProps = ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap disabled:opacity-50 md:min-h-9 md:px-3 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}

/** A square button showing only an icon; `label` is what screen readers and tooltips say. */
export function IconButton({
  label,
  className = '',
  ...props
}: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-hover hover:text-ink md:size-8 ${className}`}
      {...props}
    />
  )
}
