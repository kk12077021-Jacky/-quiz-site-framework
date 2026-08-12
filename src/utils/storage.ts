import { siteConfig } from '../data/siteConfig'
import { finalQuestionSets } from '../data/finalQuestionSets'
import { baseQuestions } from '../data/baseQuestions'
import { isBranchId } from './selectBranch'
import type { QuizProgress } from '../types/quiz'

export const emptyProgress = (): QuizProgress => ({ quizVersion: siteConfig.quizVersion, stage: 'intention_intro', baseAnswers: {}, finalAnswers: {} })
export function isValidProgress(value: unknown): value is QuizProgress {
  if (!value || typeof value !== 'object') return false
  const item = value as QuizProgress
  if (item.quizVersion !== siteConfig.quizVersion || !['intention_intro', 'intention', 'ability_intro', 'ability', 'split_intro', 'split', 'completed'].includes(item.stage) || typeof item.baseAnswers !== 'object' || typeof item.finalAnswers !== 'object') return false
  if (item.selectedBranchId && !isBranchId(item.selectedBranchId)) return false
  if ((item.stage === 'split_intro' || item.stage === 'split' || item.stage === 'completed') && !item.selectedBranchId) return false
  if (item.stage === 'completed' && typeof item.resultId !== 'string') return false
  const allQuestions = [...baseQuestions, ...finalQuestionSets.flatMap((set) => set.questions)]
  const validAnswer = (answers: Record<string, string>, questions: typeof allQuestions) => Object.entries(answers).every(([id, option]) => {
    const question = questions.find((candidate) => candidate.id === id)
    return Boolean(question?.options.some((candidate) => candidate.id === option))
  })
  const selectedSet = item.selectedBranchId ? finalQuestionSets.find((set) => set.branchId === item.selectedBranchId)?.questions ?? [] : []
  return validAnswer(item.baseAnswers, baseQuestions) && validAnswer(item.finalAnswers, selectedSet)
}
export function loadProgress(): QuizProgress {
  try { const raw = localStorage.getItem(siteConfig.storageKey); const parsed: unknown = raw ? JSON.parse(raw) : null; return isValidProgress(parsed) ? parsed : emptyProgress() } catch { return emptyProgress() }
}
export function saveProgress(progress: QuizProgress): void { localStorage.setItem(siteConfig.storageKey, JSON.stringify(progress)) }
export function clearProgress(): void { localStorage.removeItem(siteConfig.storageKey) }
