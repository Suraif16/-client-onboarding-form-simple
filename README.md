# Client Onboarding Form

A professional Next.js client onboarding form built with React Hook Form, Zod validation, and modern accessibility standards.

[View Demo Video](https://youtu.be/nZwM07IGVxk)

## 🚀 Features

- ✅ **Next.js 14** with App Router and TypeScript
- ✅ **React Hook Form** integration with Zod validation
- ✅ **Comprehensive form validation** with inline error messages
- ✅ WCAG 2.1 AA accessibility compliance
- ✅ **Form persistence** - auto-saves draft data to localStorage
- ✅ **Professional error/success handling** with dedicated status pages
- ✅ **Query parameter pre-filling** (bonus feature)
- ✅ **Comprehensive unit tests** (bonus feature)
- ✅ **Responsive design** with Tailwind CSS
- ✅ **Keyboard navigation** support

## 📋 Setup Steps

### Prerequisites
- Node.js 18+ installed
- Git installed

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/client-onboarding-form-simple.git
   cd client-onboarding-form-simple
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_ONBOARD_URL=https://example.com/api/onboard
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) to view the application.

5. **Run tests**
   ```bash
   npm test
   ```

## 🔧 How React Hook Form + Zod Integration Works

The integration follows a clean, type-safe architecture:

### 1. **Schema Definition** (`src/lib/validation.ts`)
```typescript
export const onboardingSchema = z.object({
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Letters, spaces, apostrophes, and hyphens only'),
  // ... other fields
})

export type OnboardingFormData = z.infer<typeof onboardingSchema>
```

### 2. **Form Setup with zodResolver**
```typescript
const { register, handleSubmit, formState: { errors } } = useForm<OnboardingFormData>({
  resolver: zodResolver(onboardingSchema),
  defaultValues: { services: [], acceptTerms: false }
})
```

### 3. **Validation Flow**
- **Real-time validation** occurs on blur/change events
- **Zod schema** validates data structure and business rules
- **Error messages** are automatically mapped to form fields
- **Type safety** is maintained throughout the entire flow

### 4. **Error Display**
```typescript
<FormField error={errors.fullName?.message}>
  <input {...register('fullName')} />
</FormField>
```

## 🌐 Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_ONBOARD_URL` | API endpoint for form submission | Yes | `https://api.example.com/onboard` |

## 📝 Form Validation Rules

| Field | Type | Validation Rules |
|-------|------|------------------|
| **Full Name** | string | Required, 2-80 chars, letters/spaces/apostrophes/hyphens only |
| **Email** | string | Required, valid email format |
| **Company Name** | string | Required, 2-100 chars |
| **Services** | array | Required, select ≥1 from: UI/UX, Branding, Web Dev, Mobile App |
| **Budget (USD)** | number | Optional, integer between 100-1,000,000 |
| **Project Start Date** | date | Required, today or later |
| **Accept Terms** | boolean | Required, must be checked |

## 🎯 Bonus Features Implemented

### 1. **Query Parameter Pre-filling**
- Single service: `?service=UI%2FUX`
- Multiple services: `?services=UI%2FUX,Web%20Dev`
- Automatically populates form fields on page load

### 2. **Unit Tests for Zod Schema**
```bash
npm test  # Runs 19 comprehensive tests
```
- Validates all field requirements
- Tests edge cases and error conditions
- Ensures type safety and validation accuracy

### 3. **Form Persistence**
- Auto-saves form data to localStorage every 500ms
- Restores data on page reload
- Clears saved data after successful submission

## ♿ Accessibility Features

- **Semantic HTML** with proper form structure
- **ARIA labels** and roles for screen readers
- **Keyboard navigation** with visible focus states
- **Error announcements** for screen readers
- **High contrast mode** support
- **Focus management** with logical tab order

## 🏗️ Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout with metadata
│   ├── page.tsx                # Main form component
│   └── globals.css             # Global styles and component classes
├── components/
│   ├── FormField.tsx           # Reusable form field wrapper
│   ├── LoadingSpinner.tsx      # Loading indicator
│   ├── SuccessIcon.tsx         # Success state icon
│   └── ErrorIcon.tsx           # Error state icon
├── hooks/
│   └── useFormPersistence.ts   # Custom hook for localStorage auto-save
├── lib/
│   └── validation.ts           # Zod schema and TypeScript types
├── utils/
│   └── formatting.ts           # Currency and date utilities
├── constants/
│   └── services.ts             # Service options configuration
└── __tests__/
    └── validation.test.ts      # Comprehensive validation tests
```

## 🧪 Testing

The project includes comprehensive testing:

```bash
npm test        # Run all tests
npm run test:watch  # Run tests in watch mode
```

**Test Coverage:**
- ✅ Schema validation (all field types)
- ✅ Edge cases and boundary conditions
- ✅ Error message accuracy
- ✅ Optional field handling
- ✅ Business rule validation

## 🚀 Deployment

The application is ready for deployment to any Next.js compatible platform:

```bash
npm run build   # Build for production
npm start       # Start production server
```

## 📋 Assumptions Made

1. **Modern Browser Support** - ES2020+, native date picker support
2. **JavaScript Enabled** - Client-side validation and form persistence
3. **API Response Format** - Standard HTTP status codes (200/201 for success)
4. **Network Connectivity** - Required for form submission
5. **Business Rules** - Date validation based on local timezone
6. **File Structure** - Standard Next.js 14 App Router conventions

## 🎯 Technical Decisions

### **Why React Hook Form + Zod?**
- **Performance** - Minimal re-renders, uncontrolled components
- **Developer Experience** - Excellent TypeScript integration
- **Validation** - Schema-first approach with automatic type inference
- **Ecosystem** - Battle-tested, widely adopted libraries

### **Why Next.js App Router?**
- **Modern Architecture** - Latest Next.js features and conventions
- **Performance** - Automatic optimizations and code splitting
- **Developer Experience** - Built-in TypeScript and CSS support
- **Deployment** - Seamless deployment to Vercel and other platforms

### **Why Tailwind CSS?**
- **Productivity** - Utility-first approach for rapid development
- **Consistency** - Design system built into the styling
- **Responsiveness** - Mobile-first responsive design patterns
- **Maintainability** - Predictable, component-scoped styling

---
