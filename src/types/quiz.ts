export type Quadrant = 'high-high' | 'high-low' | 'low-high' | 'low-low'
export type BranchId = Quadrant
export type QuizStage = 'intention_intro' | 'intention' | 'ability_intro' | 'ability' | 'split_intro' | 'split' | 'completed'
export type Answers = Record<string, string>

export interface QuestionOption {
  id: string
  label: 'A' | 'B' | 'C' | 'D'
  text: string
  score?: 0 | 1 | 2 | 3
  target?: string
  weight?: 2 | 3 | 4 | 5
  dimensionEffects?: Record<string, number>
  subdimensionEffects?: Record<string, number>
  tags?: string[]
  scoringMetadata?: Record<string, unknown>
}
export interface Question {
  id: string
  version: string
  text: string
  section: 'intention' | 'ability' | 'split'
  order: number
  quadrant?: Quadrant
  isCore?: boolean
  description?: string
  options: QuestionOption[]
  weight?: number
  tags?: string[]
  scoringMetadata?: Record<string, unknown>
}
export interface FinalQuestionSet { branchId: BranchId; questions: Question[] }
export interface BranchDecision { branchId: BranchId; reasonCode: string; debugScores: Record<string, number> }
export interface QuizProgress {
  quizVersion: string
  stage: QuizStage
  baseAnswers: Answers
  selectedBranchId?: BranchId
  finalAnswers: Answers
  currentQuestionId?: string
  resultId?: string
  testResult?: TestResult
}
export interface ResultProfile {
  id: string
  name: string
  tags: string[]
  quote: string
  profile: string
  observations: string[]
  image?: string
  accent?: string
  actionTendency: string
  scores: {
    willingness: number
    ability: number
    tendencyLabelLeft: string
    tendencyValueLeft: number
    tendencyLabelRight: string
    tendencyValueRight: number
  }
}
export interface TestResult {
  intentionScore: number
  abilityScore: number
  intentionPercentage: number
  abilityPercentage: number
  intentionLevel: 'high' | 'low'
  abilityLevel: 'high' | 'low'
  quadrant: Quadrant
  finalProfileId: string
  splitScores: Record<string, number>
}
