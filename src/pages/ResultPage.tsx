import type { ResultProfile } from '../types/quiz'
import { copyText, getResultShareText, getTestShareText } from '../utils/share'
import { useState } from 'react'

function ScoreBar({ label, value }: { label: string; value: number }) {
  return <div className="score-row"><div className="score-label"><span>{label}</span><strong>{value}%</strong></div><div className="score-track" aria-label={`${label} ${value}%`}><span style={{ width: `${value}%` }} /></div></div>
}

type ResultPageProps = {
  result: ResultProfile
  onRestart: () => void
  onViewProfiles?: () => void
  onBackToProfiles?: () => void
  catalogueView?: boolean
}

export function ResultPage({ result, onRestart, onViewProfiles, onBackToProfiles, catalogueView = false }: ResultPageProps) {
  const { scores } = result
  const [copied, setCopied] = useState<'result' | 'test' | null>(null)
  const copy = async (kind: 'result' | 'test') => {
    await copyText(kind === 'result' ? getResultShareText(result) : getTestShareText(result))
    setCopied(kind)
  }
  return <main className="result">
    <header className="result-header"><p className="eyebrow">掀桌人格档案</p><p className="archive-note">内部掀桌文件 · 请勿转发给直属领导</p><h1>{result.name}</h1><div className="result-tags" aria-label="人格类型标签">{result.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></header>
    <section className="quote-card" aria-label="传播判词"><p>“{result.quote}”</p></section>
    {result.image && <figure className={`result-illustration ${result.accent ?? ''}`}><img src={result.image} alt="" /></figure>}
    {!catalogueView && <section className="result-card score-card"><h2>测试数据</h2><ScoreBar label="掀桌意愿" value={scores.willingness} /><ScoreBar label="掀桌能力" value={scores.ability} /><div className="tendency-row"><div className="score-label"><span>行动倾向</span><strong>{scores.tendencyLabelLeft}</strong></div><div className="tendency-track" aria-label={`行动倾向：${scores.tendencyLabelLeft}`}><span style={{ width: '100%' }} /></div></div></section>}
    <section className="result-card"><h2>人格小传</h2><p>{result.profile}</p></section>
    <section className="result-card observations"><h2>人事部不愿公开的观察记录</h2>{result.observations.map((observation, index) => <p key={index}>{observation}</p>)}</section>
    {catalogueView
      ? <div className="result-actions result-actions--catalogue"><button className="primary" onClick={onBackToProfiles}>返回八种掀桌人格列表</button><button className="primary" onClick={onRestart}>重新测试</button></div>
      : <><div className="result-actions"><button className="primary" onClick={() => void copy('result')}>{copied === 'result' ? '测试结果已复制' : '分享测试结果'}</button><button className="primary" onClick={() => void copy('test')}>{copied === 'test' ? '测试链接已复制' : '分享测试链接'}</button></div><div className="result-actions"><button className="primary" onClick={onViewProfiles}>查看八种掀桌人格类型</button><button className="primary" onClick={onRestart}>重新测试</button></div></>}
  </main>
}
