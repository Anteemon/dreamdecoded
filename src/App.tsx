import { useState, useEffect } from 'react'
import './App.css'
import DreamResult from './components/DreamResult'
import Journal from './components/Journal'

interface SavedDream {
  id: string
  text: string
  date: string
  tags: string[] // NEW: Store the AI tags
}

const LENSES = ['Psychological', 'Symbolic', 'Jungian', 'Cultural'] as const

function App() {
  const [dream, setDream] = useState('')
  const [lens, setLens] = useState<string>('Psychological') // NEW: Lens state
  const [view, setView] = useState<'input' | 'result' | 'journal'>('input')
  const [isLoading, setIsLoading] = useState(false)
  const [savedDreams, setSavedDreams] = useState<SavedDream[]>([])
  const [hasSavedCurrent, setHasSavedCurrent] = useState(false)
  
  const [aiResult, setAiResult] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const stored = localStorage.getItem('dreamdecoded_dreams')
    if (stored) {
      try {
        setSavedDreams(JSON.parse(stored))
      } catch (e) {
        console.error("Failed to parse dreams", e)
      }
    }
  }, [])

  const exploreDream = async () => {
    if (!dream.trim()) return
    setHasSavedCurrent(false)
    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch('https://dreamdecoded-api.brianocopper.workers.dev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream, lens }) // NEW: Send lens to backend
      })

      if (!response.ok) {
        throw new Error('Failed to decode dream')
      }

      const data = await response.json()
      setAiResult(data)
      setView('result')
    } catch (err) {
      console.error(err)
      setError('Something went wrong while decoding your dream. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const useExample = () => {
    setDream(
      'I was walking through a quiet forest at night. I could see a beautiful moon, but I felt like someone was following me.'
    )
    setError('')
  }

  const resetView = () => {
    setView('input')
    setDream('')
    setIsLoading(false)
    setAiResult(null)
    setError('')
  }

  const saveCurrentDream = () => {
    const newDream: SavedDream = {
      id: Date.now().toString(),
      text: dream,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      tags: aiResult?.suggested_tags || [] //NEW: Save the tags from AI
    }
    const updated = [newDream, ...savedDreams]
    setSavedDreams(updated)
    localStorage.setItem('dreamdecoded_dreams', JSON.stringify(updated))
    setHasSavedCurrent(true)
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={resetView}>
          <span className="brand-mark">✳</span>
          <span>dream<span className="brand-light">decoded</span></span>
        </a>

        <nav className="nav-links">
          <a href="#how-it-works" onClick={() => setView('input')}>How it works</a>
          <a href="#journal" onClick={(e) => { e.preventDefault(); setView('journal'); }}>My journal ({savedDreams.length})</a>
        </nav>

        <span className="beta-label">BETA ACCESS</span>
      </header>

      {view === 'input' && (
        <section className="hero-section">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR DREAMS HAVE A STORY
          </div>

          <h1>
            What if your dreams
            <br />
            were trying to <em>tell you</em>
            <br />
            something?
          </h1>

          <p className="hero-copy">
            Explore the emotions, symbols and patterns behind your dreams.
            A little more self-understanding starts while you sleep.
          </p>

          <div className="dream-card">
            <div className="card-heading">
              <div>
                <span className="card-kicker">YOUR PERSONAL DREAM SPACE</span>
                <h2>Tell us what you dreamed.</h2>
              </div>
              <span className="moon-icon">☾</span>
            </div>

            <textarea
              value={dream}
              onChange={(event) => setDream(event.target.value)}
              placeholder="I was somewhere unfamiliar... I remember feeling..."
              rows={6}
              maxLength={5000}
              aria-label="Describe your dream"
              disabled={isLoading}
            />

            <div className="input-footer">
              <span>{dream.length} / 5,000 characters</span>
              <button className="example-button" onClick={useExample} disabled={isLoading}>
                Try an example ↗
              </button>
            </div>

            {/* NEW: Lens Selector UI */}
            <div className="lens-container">
              <span className="lens-label">Choose an interpretation lens:</span>
              <div className="lens-selector">
                {LENSES.map((l) => (
                  <button
                    key={l}
                    className={`lens-btn ${lens === l ? 'active' : ''}`}
                    onClick={() => setLens(l)}
                    disabled={isLoading}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <button className="explore-button" onClick={exploreDream} disabled={!dream.trim() || isLoading}>
              {isLoading ? (
                <>
                  <span>Decoding your dream...</span>
                  <span className="spinner"></span>
                </>
              ) : (
                <>
                  <span>Explore my dream</span>
                  <span>→</span>
                </>
              )}
            </button>

            {error && <p className="error-message" style={{color: '#ff6b6b', marginTop: '15px', fontSize: '14px'}}>{error}</p>}

            <p className="privacy-note">
              <span>◇</span> Your dreams are personal. Your privacy should be too.
            </p>
          </div>

          <div className="hero-footnote">
            <span>✧</span> No dream is too strange. Start wherever you are.
          </div>
        </section>
      )}

      {view === 'result' && aiResult && (
        <DreamResult 
          dreamText={dream} 
          aiResult={aiResult}
          lens={lens}
          onReset={resetView} 
          onSave={saveCurrentDream}
          hasSaved={hasSavedCurrent}
          onViewJournal={() => setView('journal')}
        />
      )}

      {view === 'journal' && (
        <Journal dreams={savedDreams} onBack={() => setView('input')} />
      )}

      <section className="features-section" id="how-it-works">
        <div className="section-intro">
          <span className="card-kicker">BEYOND THE DREAM DICTIONARY</span>
          <h2>Look a little <em>deeper.</em></h2>
          <p>Your dreams are personal. Understanding them should be personal too.</p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-icon">◉</span>
            <h3>Understand the emotions</h3>
            <p>Explore the feelings that stayed with you after waking up.</p>
          </article>

          <article className="feature-card">
            <span className="feature-icon">✧</span>
            <h3>Explore the symbolism</h3>
            <p>Consider possible meanings behind the people, places and symbols in your dreams.</p>
          </article>

          <article className="feature-card" id="journal">
            <span className="feature-icon">☾</span>
            <h3>Discover your patterns</h3>
            <p>Build a personal dream journal and notice recurring themes over time.</p>
          </article>
        </div>
      </section>

      <footer className="footer">
        <a className="brand" href="#" onClick={resetView}>
          <span className="brand-mark">✳</span>
          <span>dream<span className="brand-light">decoded</span></span>
        </a>
        <span>Understand your dreams. Understand yourself.</span>
        <span className="footer-beta">A work in progress · Beta</span>
      </footer>
    </main>
  )
}

export default App