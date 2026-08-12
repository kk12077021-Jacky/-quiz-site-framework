import type { ResultProfile } from '../types/quiz'
import { copyText, getTestShareText } from '../utils/share'
import { useState } from 'react'

type ProfileListPageProps = {
  results: ResultProfile[]
  shareResult: ResultProfile
  onSelect: (profileId: string) => void
  onReturnToResult: () => void
}

export function ProfileListPage({ results, shareResult, onSelect, onReturnToResult }: ProfileListPageProps) {
  const [copied, setCopied] = useState(false)
  const shareTestLink = async () => {
    await copyText(getTestShareText(shareResult))
    setCopied(true)
  }
  return <main className="profile-list">
    <header className="profile-list__header">
      <p className="eyebrow">掀桌人格类型</p>
      <h1>八种掀桌人格</h1>
    </header>
    <div className="profile-list__items">
      {results.map((result) => <button key={result.id} className="profile-list__item" onClick={() => onSelect(result.id)}>
        <h2>{result.name}</h2>
        <p>“{result.quote}”</p>
      </button>)}
    </div>
    <div className="profile-list__actions">
      <button className="primary" onClick={onReturnToResult}>返回到我的结果</button>
      <button className="primary" onClick={() => void shareTestLink()}>{copied ? '测试链接已复制' : '分享测试链接'}</button>
    </div>
  </main>
}
