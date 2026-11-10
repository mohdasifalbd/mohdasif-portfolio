import React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'blue' | 'cyan' | 'success' | 'warning' | 'muted' | 'outline'
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'blue', children, className = '', ...rest }: BadgeProps) {
  return (
    <span className={`ui-badge badge-${variant} ${className}`.trim()} {...rest}>
      {children}
    </span>
  )
}
