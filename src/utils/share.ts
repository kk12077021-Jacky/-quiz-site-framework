import type { ResultProfile } from '../types/quiz'

function getAppUrl(hash: string): string {
  const url = new URL(window.location.href)
  url.hash = hash
  return url.toString()
}

export function getResultShareUrl(result: ResultProfile): string {
  const params = new URLSearchParams({
    profile: result.id,
    willingness: String(result.scores.willingness),
    ability: String(result.scores.ability),
  })
  return getAppUrl(`result?${params.toString()}`)
}

export function getTestShareUrl(): string {
  return getAppUrl('home')
}

export function getResultShareText(result: ResultProfile): string {
  return `我测出了「${result.name}」\n${result.quote}\n查看我的测试结果：${getResultShareUrl(result)}`
}

export function getTestShareText(result: ResultProfile): string {
  return `我测出了「${result.name}」\n${result.quote}\n来测测你的职场掀桌子指数：${getTestShareUrl()}`
}

export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}
