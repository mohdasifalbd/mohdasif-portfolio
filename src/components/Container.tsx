import React from 'react'

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType
  size?: 'default' | 'narrow' | 'wide' | 'full'
  children: React.ReactNode
  className?: string
}

export function Container({
  as: Component = 'div',
  size = 'default',
  children,
  className = '',
  ...rest
}: ContainerProps) {
  const sizeClasses = {
    default: 'container-default',
    narrow: 'container-narrow',
    wide: 'container-wide',
    full: 'container-full',
  }

  return (
    <Component className={`site-container ${sizeClasses[size]} ${className}`.trim()} {...rest}>
      {children}
    </Component>
  )
}
