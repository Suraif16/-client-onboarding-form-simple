import { ReactNode } from 'react'

interface FormFieldProps {
    children: ReactNode
    error?: string
    className?: string
}

export function FormField({ children, error, className = '' }: FormFieldProps) {
    return (
        <div className={`form-field ${className}`}>
            {children}
            {error && (
                <p className="form-error" role="alert" aria-live="polite">
                    {error}
                </p>
            )}
        </div>
    )
}