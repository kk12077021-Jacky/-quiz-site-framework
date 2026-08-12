import type { Question } from '../types/quiz'

interface Props { question: Question; questionNumber: number; selected?: string; busy: boolean; onSelect: (id: string) => void }
export function QuestionCard({ question, questionNumber, selected, busy, onSelect }: Props) {
  return <section className="question-card" aria-live="polite">
    <p className="eyebrow">第 {questionNumber} 题 / 共 20 题</p>
    <h1 className="question-title">{question.text}</h1>
    {question.description && <p className="hint">{question.description}</p>}
    <div className="options">{question.options.map((option) => <button key={option.id} className={selected === option.id ? 'option selected' : 'option'} disabled={busy} onClick={() => onSelect(option.id)}>{option.label}. {option.text}</button>)}</div>
  </section>
}
