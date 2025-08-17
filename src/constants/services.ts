export const SERVICE_OPTIONS = [
    { value: 'UI/UX', label: 'UI/UX Design' },
    { value: 'Branding', label: 'Branding' },
    { value: 'Web Dev', label: 'Web Development' },
    { value: 'Mobile App', label: 'Mobile App Development' }
] as const

export const SERVICE_VALUES = SERVICE_OPTIONS.map(option => option.value)

