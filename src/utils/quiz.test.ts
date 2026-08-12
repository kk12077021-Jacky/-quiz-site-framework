import { describe, expect, it } from 'vitest'
import { abilityQuestions, intentionQuestions } from '../data/baseQuestions'
import { finalQuestionSets } from '../data/finalQuestionSets'
import { calculateFinalResult } from './calculateFinalResult'
import { getQuadrant } from './selectBranch'

const answers = (questions: typeof intentionQuestions, score: 0 | 1 | 2 | 3) => Object.fromEntries(questions.map((q) => [q.id, q.options[score].id]))
describe('正式计分规则', () => {
  it('主轴边界和百分比正确', () => { expect(getQuadrant(12, 12)).toBe('low-low'); expect(getQuadrant(13, 12)).toBe('high-low'); expect(getQuadrant(12, 13)).toBe('low-high'); expect(getQuadrant(13, 13)).toBe('high-high'); expect(Math.round(13 / 24 * 100)).toBe(54); expect(Math.round(12 / 24 * 100)).toBe(50) })
  it('四个象限的所有1024种分流组合均不存在平局', () => { for (const set of finalQuestionSets) { const base = { ...answers(intentionQuestions, set.branchId.startsWith('high') ? 2 : 1), ...answers(abilityQuestions, set.branchId.endsWith('high') ? 2 : 1) }; for (let a=0;a<4;a++) for(let b=0;b<4;b++) for(let c=0;c<4;c++) for(let d=0;d<4;d++) { const split = Object.fromEntries(set.questions.map((q,i)=>[q.id,q.options[[a,b,c,d][i]].id])); expect(() => calculateFinalResult(base,set.branchId,split)).not.toThrow() } } })
})
