import { ArrowRight, Check } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/ui/Feedback'
import { ProgressRing, SegmentedProgress } from '../../components/ui/ProgressBar'
import { SearchInput } from '../../components/ui/SearchInput'
import { useAuth } from '../../features/auth/AuthContext'
import { platformRepository } from '../../services/repositories'
import type { Difficulty, LearningMaterial, MaterialCategory } from '../../types/domain'

type Completion = 'All' | 'In progress' | 'Not started' | 'Completed'
type SortKey = 'progress' | 'title'

const doneCount = (material: LearningMaterial) => material.lessons.filter((lesson) => lesson.completed).length
const progressOf = (material: LearningMaterial) => Math.round(doneCount(material) / material.lessons.length * 100)
const stateOf = (material: LearningMaterial): Exclude<Completion, 'All'> => {
  const progress = progressOf(material)
  return progress === 100 ? 'Completed' : progress === 0 ? 'Not started' : 'In progress'
}
const stateRank = { 'In progress': 0, 'Not started': 1, Completed: 2 } as const

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest}m`
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

function greeting(date = new Date()) {
  const hour = date.getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

function LessonIcon({ state }: { state: 'done' | 'next' | 'todo' }) {
  if (state === 'done') return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0"><circle cx="12" cy="12" r="10" fill="#1A1A1A" /><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  if (state === 'next') return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0"><circle cx="12" cy="12" r="9" fill="none" className="stroke-accent" strokeWidth="2.5" /><circle cx="12" cy="12" r="3.5" className="fill-accent" /></svg>
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0"><circle cx="12" cy="12" r="9" fill="none" stroke="#D0D0D0" strokeWidth="2" /></svg>
}

function ContinueCard({ material }: { material: LearningMaterial }) {
  const nextIndex = material.lessons.findIndex((lesson) => !lesson.completed)
  const remaining = material.lessons.filter((lesson) => !lesson.completed).reduce((sum, lesson) => sum + lesson.duration, 0)
  return (
    <section aria-label="Continue learning" className="flex flex-wrap items-center gap-8 rounded-xl border border-border p-6 sm:px-9 sm:py-8">
      <ProgressRing value={progressOf(material)} />
      <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-2">
        <span className="text-[13px] text-secondary">Continue where you left off</span>
        <h2 className="section-heading">{material.title}</h2>
        <p className="text-[15px] leading-relaxed text-secondary">{material.description}</p>
        <span className="text-[13px] text-secondary">{material.category} · {material.difficulty} · {formatMinutes(material.duration)} · {material.lessons.length} lessons</span>
      </div>
      <ol className="flex min-w-0 flex-[1_1_280px] flex-col gap-1 border-border text-sm max-md:border-t max-md:pt-4 md:border-l md:pl-8">
        {material.lessons.map((lesson, index) => {
          const state = lesson.completed ? 'done' : index === nextIndex ? 'next' : 'todo'
          return (
            <li key={lesson.id} className={`flex min-h-9.5 items-center gap-3 ${state === 'next' ? '-mx-3.5 rounded-full bg-accent-light px-3.5 font-semibold text-strong' : 'text-secondary'}`}>
              <LessonIcon state={state} />
              <span className={state === 'done' ? 'line-through decoration-[#BDBDBD]' : ''}>Lesson {index + 1} · {lesson.title}</span>
            </li>
          )
        })}
      </ol>
      <div className="flex flex-none flex-col items-start gap-3">
        <Link to={`/student/learning/${material.id}`} className="inline-flex h-13 items-center gap-2.5 rounded-full bg-primary px-7 text-[15px] font-semibold text-white hover:bg-primary-dark">
          Resume lesson {nextIndex + 1}
          <ArrowRight className="h-4 w-4" />
        </Link>
        <span className="text-[13px] text-secondary">About {formatMinutes(remaining)} left</span>
      </div>
    </section>
  )
}

function CourseCard({ material }: { material: LearningMaterial }) {
  const progress = progressOf(material)
  const done = progress === 100
  const next = material.lessons.find((lesson) => !lesson.completed)
  const summary = done
    ? 'All lessons done'
    : progress === 0
      ? `Not started · first: ${next?.title}`
      : `${doneCount(material)} of ${material.lessons.length} lessons done · next: ${next?.title}`
  return (
    <Link to={`/student/learning/${material.id}`} className="group flex flex-col gap-5 rounded-xl border border-border p-7 transition-colors hover:border-border-strong hover:bg-faint">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] text-secondary">{material.category} · {material.difficulty}</span>
        {done
          ? <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-success-light px-3 text-[13px] font-semibold text-success"><Check className="h-3 w-3" strokeWidth={3} />Done</span>
          : <span className="text-[32px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{progress}<span className="text-base text-secondary">%</span></span>}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-semibold tracking-[-0.01em]">{material.title}</h3>
        <p className="text-sm leading-relaxed text-secondary">{material.description}</p>
      </div>
      <div className="flex flex-col gap-2">
        <SegmentedProgress steps={material.lessons.map((lesson) => lesson.completed)} label={`${material.title} progress`} />
        <span className="text-[13px] text-secondary">{summary}</span>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-track pt-4">
        <span className="text-[13px] text-secondary">{formatMinutes(material.duration)} · {material.lessons.length} lessons</span>
        <span className={`flex items-center gap-2 text-[13px] font-semibold transition-[gap] group-hover:gap-3 ${done ? 'text-secondary' : 'text-strong'}`}>
          {done ? 'Review' : progress === 0 ? 'Start' : 'Continue'}
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  )
}

export function LearningPage() {
  const { user } = useAuth()
  const [materials, setMaterials] = useState<LearningMaterial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<MaterialCategory | 'All'>('All')
  const [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All')
  const [completion, setCompletion] = useState<Completion>('All')
  const [sort, setSort] = useState<SortKey>('progress')
  const load = () => { setLoading(true); setError(''); platformRepository.listLearningMaterials().then(setMaterials).catch(() => setError('The mock learning repository did not respond.')).finally(() => setLoading(false)) }
  useEffect(() => { load(); const refresh = () => load(); document.addEventListener('cyberspace:learning-updated', refresh); return () => document.removeEventListener('cyberspace:learning-updated', refresh) }, [])

  const filtered = useMemo(() => {
    const term = search.toLowerCase()
    const list = materials.filter((material) =>
      (!term || `${material.title} ${material.description} ${material.category}`.toLowerCase().includes(term)) &&
      (category === 'All' || material.category === category) &&
      (difficulty === 'All' || material.difficulty === difficulty) &&
      (completion === 'All' || completion === stateOf(material)))
    return list.sort(sort === 'title'
      ? (a, b) => a.title.localeCompare(b.title)
      : (a, b) => stateRank[stateOf(a)] - stateRank[stateOf(b)] || progressOf(b) - progressOf(a))
  }, [materials, search, category, difficulty, completion, sort])

  const counts = useMemo(() => {
    const result: Record<Completion, number> = { All: materials.length, 'In progress': 0, 'Not started': 0, Completed: 0 }
    materials.forEach((material) => { result[stateOf(material)] += 1 })
    return result
  }, [materials])
  const latest = materials.find((material) => stateOf(material) === 'In progress')
  const categories = Array.from(new Set(materials.map((item) => item.category)))
  const firstName = user?.name.split(' ')[0]
  const clearFilters = () => { setSearch(''); setCategory('All'); setDifficulty('All'); setCompletion('All') }

  return <div className="flex flex-col gap-12">
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="eyebrow">{greeting()}{firstName ? `, ${firstName}` : ''}</span>
          <h1 className="page-heading">Learning materials</h1>
        </div>
        {!loading && !error && (
          <dl className="flex gap-7 tabular-nums">
            {(['In progress', 'Completed'] as const).map((label) => (
              <div key={label} className="flex flex-col-reverse gap-0.5 border-r border-border pr-7"><dt className="text-[13px] text-secondary">{label}</dt><dd className="text-[28px] leading-none font-semibold tracking-[-0.02em]">{counts[label]}</dd></div>
            ))}
            <div className="flex flex-col-reverse gap-0.5"><dt className="text-[13px] text-secondary">Courses</dt><dd className="text-[28px] leading-none font-semibold tracking-[-0.02em]">{counts.All}</dd></div>
          </dl>
        )}
      </div>
      <p className="max-w-2xl text-base text-secondary">Follow structured material, track lesson progress, and confirm prerequisites before your next assessment.</p>
    </div>

    {latest && <ContinueCard material={latest} />}

    <section aria-label="All courses" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="section-heading">All courses</h2>
        <label className="flex items-center gap-1.5 text-[13px] text-secondary">Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="h-9 cursor-pointer border-0 bg-transparent text-sm font-semibold text-strong">
            <option value="progress">Progress</option>
            <option value="title">Title</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div role="group" aria-label="Status" className="segmented">
            {(['All', 'In progress', 'Not started', 'Completed'] as const).map((item) => (
              <button key={item} type="button" aria-pressed={completion === item} onClick={() => setCompletion(item)} className="segmented-item group">
                {item} <span className="font-normal text-secondary group-aria-pressed:text-white/60">{counts[item]}</span>
              </button>
            ))}
          </div>
          <label className="flex h-11 items-center gap-1 rounded-full border border-border pr-2 pl-4 text-[13px] text-secondary">Level:
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className="h-10 cursor-pointer border-0 bg-transparent text-[13px] font-semibold text-strong">
              <option>All</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <label className="flex h-11 items-center gap-1 rounded-full border border-border pr-2 pl-4 text-[13px] text-secondary">Topic:
            <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="h-10 max-w-48 cursor-pointer border-0 bg-transparent text-[13px] font-semibold text-strong">
              <option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <SearchInput className="w-full sm:w-70" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses" />
      </div>
      {loading ? <LoadingSkeleton rows={4} />
        : error ? <ErrorState message={error} onRetry={load} />
        : filtered.length === 0 ? <EmptyState title="No courses match" description="Try clearing a filter or the search." action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />
        : <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-5">{filtered.map((material) => <CourseCard key={material.id} material={material} />)}</div>}
    </section>
  </div>
}
