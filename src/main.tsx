import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'
import { validateQuizData } from './utils/validateQuizData'

validateQuizData()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
