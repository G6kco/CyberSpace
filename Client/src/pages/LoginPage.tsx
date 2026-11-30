import { LockKeyhole } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { LogoMark, Logo } from '../components/ui/Logo'
import { useAuth } from '../features/auth/AuthContext'
import { roleLanding } from '../routes/navigation'

function GoogleMark() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" />
      <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  )
}

const features = [
  { title: 'Learning materials', text: 'Structured lessons with tracked progress and prerequisites' },
  { title: 'Assessments', text: 'Graded work inside isolated lab environments' },
  { title: 'Controlled access', text: 'Limited to approved academic activities' },
]

export function LoginPage() {
  const { user, loading, error, signIn } = useAuth()

  if (user) return <Navigate to={roleLanding[user.role]} replace />

  return (
    <div className="flex min-h-screen flex-col gap-12 bg-white px-4 py-8 sm:px-8 lg:px-16 lg:py-10">
      <header className="flex items-center justify-between gap-4">
        <Logo size={30} />
        <span className="text-sm text-secondary">College Security Lab</span>
      </header>

      <div className="flex flex-1 flex-wrap items-center gap-16">
        <main className="flex min-w-0 max-w-[540px] flex-[1_1_460px] flex-col gap-8">
          <span className="inline-flex h-8 items-center gap-2 self-start rounded-full bg-subtle px-3.5 text-[13px] font-semibold">
            <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
            Authorized college access only
          </span>
          <h1 className="text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[2.75rem]">
            Learn securely.<br />Assess with confidence.
          </h1>
          <p className="max-w-[420px] text-[15px] leading-relaxed text-secondary">
            A controlled learning and assessment workspace for authorized college cybersecurity training.
          </p>
          <div className="flex max-w-[380px] flex-col gap-4">
            {error && (
              <p className="rounded-xl bg-danger-light px-4 py-3 text-[13px] font-semibold text-danger" role="alert">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={signIn}
              disabled={loading}
              className="flex h-13 items-center justify-center gap-3 rounded-full bg-primary px-6 text-[15px] font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white"><GoogleMark /></span>
              Sign in with college Google account
            </button>
            <p className="text-[13px] leading-relaxed text-secondary">
              Access is limited to your college's Google Workspace domain. Your account must be registered by an administrator.
            </p>
          </div>
        </main>

        <div className="flex min-w-0 flex-[1_1_380px] flex-col items-center gap-2">
          <svg aria-hidden="true" width="340" height="340" viewBox="0 0 32 32" className="h-auto max-w-[min(100%,340px)]">
            <path d="M21.66 10.34A8 8 0 1 0 21.66 21.66" fill="none" stroke="#EDEDED" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M24.5 7.5A12 12 0 1 0 24.5 24.5" fill="none" stroke="#F4F4F4" strokeWidth="0.6" strokeLinecap="round" />
            <circle cx="16" cy="16" r="2.2" className="fill-accent" />
          </svg>
          <ul className="w-full max-w-[400px] border-t border-border">
            {features.map((item) => (
              <li key={item.title} className="flex flex-col gap-0.5 border-b border-border py-4">
                <span className="text-[15px] font-semibold">{item.title}</span>
                <span className="text-[13px] text-secondary">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="flex flex-wrap justify-between gap-2 border-t border-border pt-5 text-[13px] text-secondary">
        <span className="flex items-center gap-2"><LogoMark size={16} />Authorized college access only</span>
        <span>Assessment environments are isolated simulations</span>
      </footer>
    </div>
  )
}
