import { useEffect, useMemo, useState } from 'react'
import { baseQuestions } from './data/baseQuestions'
import { placeholderResults } from './data/placeholderResults'
import { emptyProgress, clearProgress, loadProgress, saveProgress } from './utils/storage'
import { answerQuestion, canAccessResults, finishQuiz, isFinalComplete, stageQuestions } from './utils/progress'
import { HomePage } from './pages/HomePage'
import { QuestionCard } from './components/QuestionCard'
import { TransitionPage } from './pages/TransitionPage'
import { ResultPage } from './pages/ResultPage'
import { ProfileListPage } from './pages/ProfileListPage'
import type { QuizProgress } from './types/quiz'

const resultImages: Record<string, string> = { 'zhao-yun': '/images/results/zhao-yun.png', 'cao-cao': '/images/results/cao-cao.png', 'dong-cunrui': '/images/results/dong-cunrui.png', 'paid-goujian': '/images/results/paid-goujian.png', 'sweeping-monk': '/images/results/sweeping-monk.png', 'migratory-bird': '/images/results/migratory-bird.png', 'cup-holder': '/images/results/cup-holder.png', 'table-itself': '/images/results/table-itself.png' }
const posterLabels: Record<string, string> = { 'zhao-yun': '当下纠偏型', 'cao-cao': '长期控局型', 'dong-cunrui': '临界爆破型', 'paid-goujian': '蛰伏翻盘型', 'sweeping-monk': '超然旁观型', 'migratory-bird': '环境迁徙型', 'cup-holder': '外部维稳型', 'table-itself': '内部适应型' }
const withResultImage = <T extends { id: string; tags: string[]; actionTendency: string }>(result: T) => ({ ...result, image: resultImages[result.id], tags: [...result.tags.slice(0, 2), posterLabels[result.id] ?? result.tags[2]], actionTendency: posterLabels[result.id] ?? result.actionTendency })

type Route = 'home' | 'quiz' | 'transition' | 'result' | 'profiles' | 'preview-cup-holder'
const hashPath = () => location.hash.slice(1).split('?')[0]
const routeFromHash = (): Route => (['home', 'quiz', 'transition', 'result', 'profiles', 'preview-cup-holder'].includes(hashPath()) ? hashPath() as Route : 'home')
const setRoute = (route: Route) => { location.hash = route }

function sharedResultState() {
  const [, query = ''] = location.hash.slice(1).split('?')
  const params = new URLSearchParams(query)
  const profileId = params.get('profile')
  const percentage = (key: string) => {
    const value = Number(params.get(key))
    return Number.isInteger(value) && value >= 0 && value <= 100 ? value : undefined
  }
  return { profileId, willingness: percentage('willingness'), ability: percentage('ability'), catalogueView: params.get('catalogue') === '1', returnQuery: params.get('returnQuery') }
}

export default function App() {
  const [progress, setProgress] = useState<QuizProgress>(loadProgress)
  const [route, setRouteState] = useState<Route>(routeFromHash)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => { saveProgress(progress) }, [progress])
  useEffect(() => { const listener = () => setRouteState(routeFromHash()); addEventListener('hashchange', listener); return () => removeEventListener('hashchange', listener) }, [])
  const shared = sharedResultState()
  const sharedResult = useMemo(() => placeholderResults.find((item) => item.id === shared.profileId), [shared.profileId])
  const safeRoute: Route = route === 'result' && !canAccessResults(progress) && !sharedResult ? 'home' : route
  const questions = stageQuestions(progress)
  const firstIncomplete = questions.findIndex((question) => !(question.id in (baseQuestions.some((item) => item.id === question.id) ? progress.baseAnswers : progress.finalAnswers)))
  const requestedIndex = progress.currentQuestionId ? questions.findIndex((item) => item.id === progress.currentQuestionId) : -1
  const currentIndex = requestedIndex >= 0 ? requestedIndex : Math.max(0, firstIncomplete === -1 ? questions.length - 1 : firstIncomplete)
  const question = questions[currentIndex]
  const stageOffset = progress.stage === 'ability' ? 8 : progress.stage === 'split' ? 16 : 0
  const displayQuestionNumber = stageOffset + currentIndex + 1
  const canGoBack = currentIndex > 0 || progress.stage === 'ability' || progress.stage === 'split'
  const goBack = () => {
    if (currentIndex > 0) {
      setProgress({ ...progress, currentQuestionId: questions[currentIndex - 1].id })
      return
    }
    if (progress.stage === 'ability') {
      const previous = baseQuestions.filter((item) => item.section === 'intention').at(-1)
      if (previous) setProgress({ ...progress, stage: 'intention', currentQuestionId: previous.id })
      return
    }
    if (progress.stage === 'split') {
      const previous = baseQuestions.filter((item) => item.section === 'ability').at(-1)
      if (previous) setProgress({ ...progress, stage: 'ability', currentQuestionId: previous.id })
    }
  }
  const answer = async (optionId: string) => {
    if (busy || !question) return
    setBusy(true); const { progress: answered, branchChanged } = answerQuestion(progress, question.id, optionId); const next = { ...answered, currentQuestionId: undefined }; setProgress(next)
    if (branchChanged) setNotice('你修改了前面的回答，后续题目已根据新的回答重新匹配。')
    if (next.stage === 'intention' && questions.every((q) => next.baseAnswers[q.id])) setProgress({ ...next, stage: 'ability_intro' })
    if (next.stage === 'ability' && questions.every((q) => next.baseAnswers[q.id])) setProgress({ ...next, stage: 'split_intro' })
    if (isFinalComplete(next)) { setRoute('transition'); await new Promise((resolve) => setTimeout(resolve, 550)); setProgress(finishQuiz(next)); setRoute('result') }
    setBusy(false)
  }
  const selected = question && (baseQuestions.some((item) => item.id === question.id) ? progress.baseAnswers[question.id] : progress.finalAnswers[question.id])
  const result = useMemo(() => placeholderResults.find((item) => item.id === progress.resultId), [progress.resultId])
  const cupHolderPreview = placeholderResults.find((item) => item.id === 'cup-holder')
  const profileOrder = ['zhao-yun', 'cao-cao', 'dong-cunrui', 'paid-goujian', 'sweeping-monk', 'migratory-bird', 'cup-holder', 'table-itself']
  const orderedProfiles = profileOrder.map((id) => placeholderResults.find((item) => item.id === id)).filter((item): item is NonNullable<typeof item> => Boolean(item))
  const intros = { intention_intro: ['第一阶段｜掀桌意愿', '下面的问题只询问你内心是否想掀桌，不考虑你最后会不会真的行动。\n\n暂时不用考虑存款、证据、退路或现实条件。请选择最接近真实内心os的选项。', 'intention'], ability_intro: ['第二阶段｜掀桌能力', '下面的问题不再询问你内心是否想反抗。\n\n请假设你已经确认事情不合理，也确实想维护自己的边界。请结合你目前的现实情况，选择最接近你日常真实表现的选项，而不是你认为最成熟、最正确的处理方式。', 'ability'], split_intro: ['第三阶段｜掀桌方式', '接下来的问题不再判断你想不想掀桌，也不再判断你掀不掀得动。\n\n它们只想看看：真到了需要处理的时候，你通常更习惯从哪一边下手。\n\n这里没有标准答案。请选择最接近你平时真实倾向的选项，不要替理想中的自己答题，也不用替人事部填写正确答案。', 'split'] } as const
  if (safeRoute === 'home') return <HomePage hasProgress={Object.keys(progress.baseAnswers).length > 0} onStart={() => { setProgress(emptyProgress()); setNotice(''); setRoute('quiz') }} onContinue={() => setRoute('quiz')} onReset={() => { clearProgress(); setProgress(emptyProgress()); setNotice(''); setRoute('quiz') }} />
  if (safeRoute === 'profiles') {
    const listResult = sharedResult ?? result
    if (!listResult) return <main className="profile-list"><button className="text-button" onClick={() => setRoute('home')}>返回首页</button></main>
    const returnQuery = location.hash.split('?')[1] ?? ''
    return <ProfileListPage results={orderedProfiles} shareResult={listResult} onSelect={(profileId) => { location.hash = `result?profile=${encodeURIComponent(profileId)}&catalogue=1&returnQuery=${encodeURIComponent(returnQuery)}` }} onReturnToResult={() => { location.hash = sharedResult ? `result?${returnQuery}` : 'result' }} />
  }
  if (safeRoute === 'preview-cup-holder' && cupHolderPreview) { const preview = withResultImage(cupHolderPreview); const previewResult = { ...preview, scores: { ...preview.scores, willingness: 75, ability: 38, tendencyLabelLeft: preview.actionTendency } }; return <ResultPage result={previewResult} onRestart={() => setRoute('home')} onViewProfiles={() => { location.hash = `profiles?profile=${previewResult.id}&willingness=75&ability=38` }} /> }
  // 分享结果链接必须优先于本地答题进度，避免接收者先进入默认答题提示页。
  if (safeRoute === 'result' && sharedResult) { const displayResult = withResultImage(sharedResult); const sharedDisplayResult = { ...displayResult, scores: { ...displayResult.scores, willingness: shared.willingness ?? 0, ability: shared.ability ?? 0, tendencyLabelLeft: displayResult.actionTendency, tendencyValueLeft: 100, tendencyLabelRight: '', tendencyValueRight: 0 } }; return <ResultPage result={sharedDisplayResult} catalogueView={shared.catalogueView} onBackToProfiles={() => { location.hash = shared.returnQuery ? `profiles?${shared.returnQuery}` : 'profiles' }} onViewProfiles={() => { location.hash = `profiles?profile=${sharedDisplayResult.id}&willingness=${sharedDisplayResult.scores.willingness}&ability=${sharedDisplayResult.scores.ability}` }} onRestart={() => setRoute('home')} /> }
  if (progress.stage in intros) { const intro = intros[progress.stage as keyof typeof intros]; return <main className="home stage-intro"><p className="eyebrow">答题提示</p><h1 className="stage-intro__title">{intro[0]}</h1><p className="stage-intro__description" style={{ whiteSpace: 'pre-line' }}>{intro[1]}</p><button className="primary" onClick={() => setProgress({ ...progress, stage: intro[2] })}>继续答题</button></main> }
  if (safeRoute === 'transition') return <TransitionPage />
  if (safeRoute === 'result' && result && progress.testResult) { const displayResult = withResultImage(result); const completedDisplayResult = { ...displayResult, scores: { ...displayResult.scores, willingness: progress.testResult.intentionPercentage, ability: progress.testResult.abilityPercentage, tendencyLabelLeft: displayResult.actionTendency, tendencyValueLeft: 100, tendencyLabelRight: '', tendencyValueRight: 0 } }; return <ResultPage result={completedDisplayResult} onViewProfiles={() => { location.hash = `profiles?profile=${completedDisplayResult.id}&willingness=${completedDisplayResult.scores.willingness}&ability=${completedDisplayResult.scores.ability}` }} onRestart={() => { clearProgress(); setProgress(emptyProgress()); setRoute('home') }} /> }
  return <main className="quiz"><header><button className="text-button" onClick={() => setRoute('home')}>退出</button><div className="progress"><span style={{ width: `${(displayQuestionNumber / 20) * 100}%` }} /></div></header>{notice && <p className="notice">{notice}</p>}<QuestionCard question={question} questionNumber={displayQuestionNumber} selected={selected} busy={busy} onSelect={answer} />{canGoBack && <button className="secondary" onClick={goBack}>上一题</button>}<p className="sr-only">当前答题阶段：{progress.stage}</p></main>
}
