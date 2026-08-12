import { baseQuestions } from '../data/baseQuestions'
import { finalQuestionSets } from '../data/finalQuestionSets'
import { placeholderResults } from '../data/placeholderResults'
import { isBranchId } from './selectBranch'
import type { Question } from '../types/quiz'

interface QuizDataInput { base?: Question[]; finalSets?: typeof finalQuestionSets; results?: typeof placeholderResults }
export function validateQuizData(input: QuizDataInput = {}): void {
  const base = input.base ?? baseQuestions
  const finalSets = input.finalSets ?? finalQuestionSets
  const results = input.results ?? placeholderResults
  if (base.length !== 16) throw new Error('主轴题数量必须为 16。')
  if (finalSets.length !== 4) throw new Error('终局题组数量必须为 4。')
  const questions: Question[] = [...base]
  for (const set of finalSets) {
    if (!isBranchId(set.branchId) || set.questions.length !== 4) throw new Error('终局题组数据无效。')
    questions.push(...set.questions)
  }
  const ids = new Set<string>()
  for (const question of questions) {
    if (ids.has(question.id)) throw new Error(`题目 ID 重复：${question.id}`)
    ids.add(question.id)
    if (question.options.length < 2) throw new Error(`题目选项不足：${question.id}`)
    if (new Set(question.options.map((item) => item.id)).size !== question.options.length) throw new Error(`选项 ID 重复：${question.id}`)
  }
  if (results.length !== 8 || new Set(results.map((item) => item.id)).size !== 8) throw new Error('结果数据无效。')
}
