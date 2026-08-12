import { abilityQuestions, baseQuestions, intentionQuestions } from '../data/baseQuestions'
import { finalQuestionSets } from '../data/finalQuestionSets'
import { calculateFinalResult } from './calculateFinalResult'
import { selectBranch } from './selectBranch'
import type { QuizProgress } from '../types/quiz'
export const isBaseComplete = (p: QuizProgress) => baseQuestions.every(q => Boolean(p.baseAnswers[q.id]))
export const getFinalQuestions = (p: QuizProgress) => finalQuestionSets.find(s => s.branchId === p.selectedBranchId)?.questions ?? []
export const isFinalComplete = (p: QuizProgress) => getFinalQuestions(p).length === 4 && getFinalQuestions(p).every(q => Boolean(p.finalAnswers[q.id]))
export function answerQuestion(p: QuizProgress, id: string, optionId: string) { const base = baseQuestions.some(q => q.id === id); const next = base ? { ...p, baseAnswers: { ...p.baseAnswers, [id]: optionId }, resultId: undefined } : { ...p, finalAnswers: { ...p.finalAnswers, [id]: optionId }, resultId: undefined }; if (base && isBaseComplete(next)) { const branchId = selectBranch(next.baseAnswers).branchId; const changed = p.selectedBranchId !== undefined && p.selectedBranchId !== branchId; return { progress: { ...next, selectedBranchId: branchId, finalAnswers: changed ? {} : next.finalAnswers, stage: 'split_intro' as const }, branchChanged: changed } } return { progress: next, branchChanged: false } }
export function finishQuiz(p: QuizProgress): QuizProgress { if (!p.selectedBranchId || !isBaseComplete(p) || !isFinalComplete(p)) throw new Error('答题进度不完整。'); const testResult = calculateFinalResult(p.baseAnswers, p.selectedBranchId, p.finalAnswers); return { ...p, stage: 'completed', resultId: testResult.finalProfileId, testResult } }
export const canAccessFinal = (p: QuizProgress) => isBaseComplete(p) && Boolean(p.selectedBranchId)
export const canAccessResults = (p: QuizProgress) => p.stage === 'completed' && Boolean(p.resultId)
export const stageQuestions = (p: QuizProgress) => p.stage === 'intention' ? intentionQuestions : p.stage === 'ability' ? abilityQuestions : getFinalQuestions(p)
