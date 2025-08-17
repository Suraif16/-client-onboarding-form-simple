import { useEffect } from 'react'
import { UseFormWatch, UseFormSetValue } from 'react-hook-form'
import { OnboardingFormData } from '@/lib/validation'

const STORAGE_KEY = 'onboarding-form-draft'

export function useFormPersistence(
    watch: UseFormWatch<OnboardingFormData>,
    setValue: UseFormSetValue<OnboardingFormData>
) {
    const watchedValues = watch()

    // Save form data to localStorage on every change
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(watchedValues))
            } catch (error) {
                console.warn('Failed to save form data:', error)
            }
        }, 500) // Debounce saves

        return () => clearTimeout(timeoutId)
    }, [watchedValues])

    // Load saved form data on component mount
    useEffect(() => {
        try {
            const savedData = localStorage.getItem(STORAGE_KEY)
            if (savedData) {
                const parsedData = JSON.parse(savedData)

                // Only restore if there's meaningful data
                const hasData = Object.values(parsedData).some(value =>
                    value !== '' && value !== false && (!Array.isArray(value) || value.length > 0)
                )

                if (hasData) {
                    Object.entries(parsedData).forEach(([key, value]) => {
                        if (value !== '' && value !== false && (!Array.isArray(value) || value.length > 0)) {
                            setValue(key as keyof OnboardingFormData, value as any)
                        }
                    })
                }
            }
        } catch (error) {
            console.warn('Failed to load saved form data:', error)
        }
    }, [setValue])

    // Clear saved data after successful submission
    const clearSavedData = () => {
        try {
            localStorage.removeItem(STORAGE_KEY)
        } catch (error) {
            console.warn('Failed to clear saved form data:', error)
        }
    }

    return { clearSavedData }
}