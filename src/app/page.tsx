'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { onboardingSchema, OnboardingFormData } from '@/lib/validation'
import { SERVICE_OPTIONS, SERVICE_VALUES } from '@/constants/services'
import { formatCurrency, formatDate } from '@/utils/formatting'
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

    // Pre-fill from query params (bonus feature)
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search)
        const serviceParam = urlParams.get('service')

        if (serviceParam && SERVICE_VALUES.includes(serviceParam as any)) {
            setValue('services', [serviceParam])
        }

        // Handle multiple services if comma-separated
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

            // Transform data for API
            const requestData = {
                fullName: data.fullName,
                email: data.email,
                companyName: data.companyName,
                services: data.services,
                budgetUsd: data.budgetUsd || undefined,
                projectStartDate: data.projectStartDate,
                acceptTerms: data.acceptTerms
            }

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
        setSubmitStatus('idle')
        setSubmittedData(null)
        setErrorMessage('')
    }

    // Success page
    if (submitStatus === 'success' && submittedData) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8">
                    <div className="bg-white shadow-md rounded-lg p-8">
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                                <SuccessIcon />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Success!</h2>
                            <p className="text-gray-600 mb-6">Your onboarding form has been submitted successfully.</p>

                            <div className="bg-gray-50 rounded-lg p-4 text-left space-y-2 text-sm">
                                <h3 className="font-semibold text-gray-900 mb-3">Submission Summary:</h3>
                                <p><span className="font-medium">Name:</span> {submittedData.fullName}</p>
                                <p><span className="font-medium">Email:</span> {submittedData.email}</p>
                                <p><span className="font-medium">Company:</span> {submittedData.companyName}</p>
                                <p><span className="font-medium">Services:</span> {submittedData.services.join(', ')}</p>
                                {submittedData.budgetUsd && (
                                    <p><span className="font-medium">Budget:</span> {formatCurrency(submittedData.budgetUsd)}</p>
                                )}
                                <p><span className="font-medium">Start Date:</span> {formatDate(submittedData.projectStartDate)}</p>
                            </div>

                            <button
                                onClick={handleStartOver}
                                className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                            >
                                Submit Another Form
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Main form
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Client Onboarding
                    </h1>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Tell us about your project requirements
                    </p>
                </div>

                <div className="bg-white shadow-md rounded-lg p-8">
                    {submitStatus === 'error' && (
                        <div className="error-alert" role="alert">
                            <svg className="error-alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="error-alert-content">
                                <div className="error-alert-title">
                                    Submission Failed
                                </div>
                                <div className="error-alert-message">
                                    {errorMessage}
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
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
                                <div className="mt-2 space-y-2" role="group" aria-required="true">
                                    {SERVICE_OPTIONS.map((service) => (
                                        <div key={service.value} className="flex items-center">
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
                            <div className="flex items-center">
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

                        <div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center">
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