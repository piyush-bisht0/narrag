import { useState } from 'react'
import { Search, Brain, Clock, BarChart3, Zap } from 'lucide-react'
import ArticleAnalyzer from './components/ArticleAnalyzer'
import NarrativeExplorer from './components/NarrativeExplorer'
import TimeTravelView from './components/TimeTravelView'
import MemoryDashboard from './components/MemoryDashboard'
import './App.css'

function App() {
  const [activeView, setActiveView] = useState('analyzer')

  const views = [
    { id: 'analyzer', label: 'Article Analyzer', icon: Search },
    { id: 'explorer', label: 'Narrative Explorer', icon: Brain },
    { id: 'timetravel', label: 'Time Travel', icon: Clock },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  ]

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="nav">
        <div className="container nav-content">
          <div className="nav-brand">
            <Zap size={20} />
            <span>Narrative Memory</span>
          </div>

          <div className="nav-links">
            {views.map(view => (
              <button
                key={view.id}
                className={`nav-link ${activeView === view.id ? 'active' : ''}`}
                onClick={() => setActiveView(view.id)}
              >
                <view.icon size={16} />
                <span>{view.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="page">
        <div className="container">
          {activeView === 'analyzer' && <ArticleAnalyzer />}
          {activeView === 'explorer' && <NarrativeExplorer />}
          {activeView === 'timetravel' && <TimeTravelView />}
          {activeView === 'dashboard' && <MemoryDashboard />}
        </div>
      </main>
    </div>
  )
}

export default App
