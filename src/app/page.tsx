'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { onboardingSchema, OnboardingFormData } from '@/lib/validation'
import { SERVICE_OPTIONS, SERVICE_VALUES } from '@/constants/services'
import { formatCurrency, formatDate } from '@/utils/formatting'
import { useFormPersistence } from '@/hooks/useFormPersistence'
import { FormField } from '@/components/FormField'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { SuccessIcon } from '@/components/SuccessIcon'
import { ErrorIcon } from '@/components/ErrorIcon'

export default function OnboardingForm() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
    const [errorMessage, setErrorMessage] = useState('')
    const [submittedData, setSubmittedData] = useState<OnboardingFormData | null>(null)

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset
    } = useForm<OnboardingFormData>({
        resolver: zodResolver(onboardingSchema),
        defaultValues: {
            services: [],
            acceptTerms: false
        }
    })

    const { clearSavedData } = useFormPersistence(watch, setValue)

    // Pre-fill from query params (bonus feature)
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search)
        const serviceParam = urlParams.get('service')

        if (serviceParam && SERVICE_VALUES.includes(serviceParam as any)) {
            setValue('services', [serviceParam])
        }

        const servicesParam = urlParams.get('services')
        if (servicesParam) {
            const services = servicesParam.split(',').filter(s => SERVICE_VALUES.includes(s as any))
            if (services.length > 0) {
                setValue('services', services)
            }
        }
    }, [setValue])

    const onSubmit = async (data: OnboardingFormData) => {
        setIsSubmitting(true)
        setSubmitStatus('idle')
        setErrorMessage('')

        try {
            const apiUrl = process.env.NEXT_PUBLIC_ONBOARD_URL
            if (!apiUrl) {
                throw new Error('API endpoint not configured')
            }

            const requestData = {
                fullName: data.fullName,
                email: data.email,
                companyName: data.companyName,
                services: data.services,
                budgetUsd: data.budgetUsd || undefined,
                projectStartDate: data.projectStartDate,
                acceptTerms: data.acceptTerms
            }

            // TEMPORARY: Mock successful response for demo

            // console.log('Would send to API:', requestData)
            // await new Promise(resolve => setTimeout(resolve, 1500))
            //
            // setSubmitStatus('success')
            // setSubmittedData(data)
            // clearSavedData()
            // return


            // Real API call: Comment this out and uncomment above for a mock for sucessful response

            const response = await fetch(apiUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestData),
            })

            if (response.ok) {
              setSubmitStatus('success')
              setSubmittedData(data)
              clearSavedData()
            } else {
              const errorText = await response.text()
              throw new Error(`Server error: ${response.status} ${errorText}`)
            }


        } catch (error) {
            setSubmitStatus('error')
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const getTodayDate = () => {
        const today = new Date()
        return today.toISOString().split('T')[0]
    }

    const handleStartOver = () => {
        reset()
        clearSavedData()
        setSubmitStatus('idle')
        setSubmittedData(null)
        setErrorMessage('')
    }

    // Success page
    if (submitStatus === 'success' && submittedData) {
        return (
            <div className="page-container">
                <div className="form-container">
                    <div className="status-card success-card">
                        <div className="status-icon success-icon">
                            <SuccessIcon />
                        </div>
                        <h2 className="status-title">Success!</h2>
                        <p className="status-message">Your onboarding form has been submitted successfully.</p>

                        <div className="summary-card">
                            <h3 className="summary-title">Submission Summary:</h3>
                            <div className="summary-item">
                                <span className="summary-label">Name:</span> {submittedData.fullName}
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Email:</span> {submittedData.email}
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Company:</span> {submittedData.companyName}
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Services:</span> {submittedData.services.join(', ')}
                            </div>
                            {submittedData.budgetUsd && (
                                <div className="summary-item">
                                    <span className="summary-label">Budget:</span> {formatCurrency(submittedData.budgetUsd)}
                                </div>
                            )}
                            <div className="summary-item">
                                <span className="summary-label">Start Date:</span> {formatDate(submittedData.projectStartDate)}
                            </div>
                        </div>

                        <button onClick={handleStartOver} className="action-button success-button">
                            Submit Another Form
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // Error page
    if (submitStatus === 'error') {
        return (
            <div className="page-container">
                <div className="form-container">
                    <div className="status-card error-card">
                        <div className="status-icon error-icon">
                            <ErrorIcon />
                        </div>
                        <h2 className="status-title">Submission Failed</h2>
                        <p className="status-message">{errorMessage}</p>

                        <button onClick={() => setSubmitStatus('idle')} className="action-button error-button">
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // Main form
    return (
        <div className="page-container">
            <div className="form-container">
                <div className="form-header">
                    <h1 className="form-title">Client Onboarding</h1>
                    <p className="form-subtitle">Tell us about your project requirements</p>
                </div>

                <div className="form-card">
                    <form onSubmit={handleSubmit(onSubmit)} className="form-content" noValidate>
                        <FormField error={errors.fullName?.message}>
                            <label htmlFor="fullName" className="form-label">
                                Full Name *
                            </label>
                            <input
                                {...register('fullName')}
                                type="text"
                                id="fullName"
                                className="form-input"
                                placeholder="Enter your full name"
                                disabled={isSubmitting}
                                autoComplete="name"
                            />
                        </FormField>

                        <FormField error={errors.email?.message}>
                            <label htmlFor="email" className="form-label">
                                Email Address *
                            </label>
                            <input
                                {...register('email')}
                                type="email"
                                id="email"
                                className="form-input"
                                placeholder="Enter your email address"
                                disabled={isSubmitting}
                                autoComplete="email"
                            />
                        </FormField>

                        <FormField error={errors.companyName?.message}>
                            <label htmlFor="companyName" className="form-label">
                                Company Name *
                            </label>
                            <input
                                {...register('companyName')}
                                type="text"
                                id="companyName"
                                className="form-input"
                                placeholder="Enter your company name"
                                disabled={isSubmitting}
                                autoComplete="organization"
                            />
                        </FormField>

                        <FormField error={errors.services?.message}>
                            <fieldset>
                                <legend className="form-label">Services Interested In *</legend>
                                <div className="checkbox-group">
                                    {SERVICE_OPTIONS.map((service) => (
                                        <div key={service.value} className="checkbox-item">
                                            <input
                                                {...register('services')}
                                                type="checkbox"
                                                id={`service-${service.value}`}
                                                value={service.value}
                                                className="form-checkbox"
                                                disabled={isSubmitting}
                                            />
                                            <label htmlFor={`service-${service.value}`} className="form-checkbox-label">
                                                {service.label}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </fieldset>
                        </FormField>

                        <FormField error={errors.budgetUsd?.message}>
                            <label htmlFor="budgetUsd" className="form-label">
                                Budget (USD)
                            </label>
                            <input
                                {...register('budgetUsd', {
                                    setValueAs: (value) => value === '' ? undefined : parseInt(value, 10)
                                })}
                                type="number"
                                id="budgetUsd"
                                min="100"
                                max="1000000"
                                step="1"
                                className="form-input"
                                placeholder="Enter your budget (optional)"
                                disabled={isSubmitting}
                            />
                        </FormField>

                        <FormField error={errors.projectStartDate?.message}>
                            <label htmlFor="projectStartDate" className="form-label">
                                Project Start Date *
                            </label>
                            <input
                                {...register('projectStartDate')}
                                type="date"
                                id="projectStartDate"
                                min={getTodayDate()}
                                className="form-input"
                                disabled={isSubmitting}
                            />
                        </FormField>

                        <FormField error={errors.acceptTerms?.message}>
                            <div className="checkbox-item">
                                <input
                                    {...register('acceptTerms')}
                                    type="checkbox"
                                    id="acceptTerms"
                                    className="form-checkbox"
                                    disabled={isSubmitting}
                                />
                                <label htmlFor="acceptTerms" className="form-checkbox-label">
                                    I accept the terms and conditions *
                                </label>
                            </div>
                        </FormField>

                        <div className="submit-section">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="submit-button"
                            >
                                {isSubmitting ? (
                                    <div className="button-content">
                                        <LoadingSpinner />
                                        Submitting...
                                    </div>
                                ) : (
                                    'Submit'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}