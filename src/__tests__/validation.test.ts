import { onboardingSchema } from '../lib/validation'

describe('Onboarding Schema Validation', () => {
    const validData = {
        fullName: 'John Doe',
        email: 'john@example.com',
        companyName: 'Acme Corp',
        services: ['UI/UX', 'Web Dev'],
        budgetUsd: 50000,
        projectStartDate: '2025-12-01',
        acceptTerms: true
    }

    test('should validate correct data', () => {
        const result = onboardingSchema.safeParse(validData)
        expect(result.success).toBe(true)
    })

    test('should reject invalid full name - too short', () => {
        const invalidData = { ...validData, fullName: 'A' }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('at least 2 characters')
        }
    })

    test('should reject invalid full name with special characters', () => {
        const invalidData = { ...validData, fullName: 'John@Doe123' }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('letters, spaces, apostrophes, and hyphens')
        }
    })

    test('should accept valid full name with apostrophes and hyphens', () => {
        const validNames = [
            "Mary O'Connor",
            "Jean-Paul Smith",
            "Anna-Marie D'Angelo"
        ]

        validNames.forEach(name => {
            const testData = { ...validData, fullName: name }
            const result = onboardingSchema.safeParse(testData)
            expect(result.success).toBe(true)
        })
    })

    test('should reject invalid email', () => {
        const invalidData = { ...validData, email: 'invalid-email' }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('valid email')
        }
    })

    test('should reject empty services array', () => {
        const invalidData = { ...validData, services: [] }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('at least one service')
        }
    })

    test('should reject invalid service options', () => {
        const invalidData = { ...validData, services: ['Invalid Service'] }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('Invalid service selection')
        }
    })

    test('should reject budget below minimum', () => {
        const invalidData = { ...validData, budgetUsd: 50 }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('at least $100')
        }
    })

    test('should reject budget above maximum', () => {
        const invalidData = { ...validData, budgetUsd: 2000000 }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('not exceed $1,000,000')
        }
    })

    test('should reject non-integer budget', () => {
        const invalidData = { ...validData, budgetUsd: 50000.5 }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            // The current validation might give different error messages
            // Check for either "whole number" or "integer" or "Invalid input"
            const errorMessage = result.error.issues[0].message
            expect(
                errorMessage.includes('whole number') ||
                errorMessage.includes('integer') ||
                errorMessage.includes('Invalid')
            ).toBe(true)
        }
    })

    test('should reject past date', () => {
        const invalidData = { ...validData, projectStartDate: '2020-01-01' }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('today or later')
        }
    })

    test('should accept today as project start date', () => {
        const today = new Date().toISOString().split('T')[0]
        const todayData = { ...validData, projectStartDate: today }
        const result = onboardingSchema.safeParse(todayData)
        expect(result.success).toBe(true)
    })

    test('should reject unchecked terms', () => {
        const invalidData = { ...validData, acceptTerms: false }
        const result = onboardingSchema.safeParse(invalidData)
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.error.issues[0].message).toContain('accept the terms')
        }
    })

    test('should allow optional budget to be undefined', () => {
        // Create data without budgetUsd property (TypeScript-safe way)
        const { budgetUsd, ...dataWithoutBudget } = validData
        const result = onboardingSchema.safeParse(dataWithoutBudget)
        expect(result.success).toBe(true)
    })

    test('should accept undefined budget', () => {
        const dataWithUndefinedBudget = { ...validData, budgetUsd: undefined }
        const result = onboardingSchema.safeParse(dataWithUndefinedBudget)
        expect(result.success).toBe(true)
    })

    test('should validate company name length constraints', () => {
        const shortName = { ...validData, companyName: 'A' }
        const longName = { ...validData, companyName: 'A'.repeat(101) }

        expect(onboardingSchema.safeParse(shortName).success).toBe(false)
        expect(onboardingSchema.safeParse(longName).success).toBe(false)

        const validCompanyName = { ...validData, companyName: 'Valid Company Name' }
        expect(onboardingSchema.safeParse(validCompanyName).success).toBe(true)
    })

    test('should handle edge cases for full name validation', () => {
        const edgeCases = [
            '', // empty
            'A'.repeat(81), // too long
            'John123', // contains numbers
            'John@Company', // contains special chars
        ]

        edgeCases.forEach(name => {
            const testData = { ...validData, fullName: name }
            const result = onboardingSchema.safeParse(testData)
            expect(result.success).toBe(false)
        })
    })

    test('should validate all required fields are present', () => {
        const requiredFields = ['fullName', 'email', 'companyName', 'services', 'projectStartDate', 'acceptTerms']

        requiredFields.forEach(field => {
            const { [field]: removedField, ...incompleteData } = validData as any
            const result = onboardingSchema.safeParse(incompleteData)
            expect(result.success).toBe(false)
        })
    })

    test('should accept valid data with all edge cases', () => {
        const edgeCaseData = {
            fullName: "Mary-Jane O'Connor-Smith", // hyphens and apostrophes
            email: 'test.email+tag@example.co.uk', // complex email
            companyName: 'A'.repeat(100), // max length
            services: ['UI/UX', 'Branding', 'Web Dev', 'Mobile App'], // all services
            budgetUsd: 1000000, // max budget
            projectStartDate: new Date().toISOString().split('T')[0], // today
            acceptTerms: true
        }

        const result = onboardingSchema.safeParse(edgeCaseData)
        expect(result.success).toBe(true)
    })
})