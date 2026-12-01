import { useEffect, useState } from 'react'
import {ComplexNavbar} from './Components/Navbar'
import {OrbitHero} from './Components/OrbitHero'
import {Crousel} from './Components/crousel'
import { ComplaintStats } from './Components/ComplainStats'
import { ComplaintForm } from './Components/ComplaintForm'
import { TrackApplication } from './Components/TrackApplication'
import AuthPage from './Components/AuthPage'

import './index.css'
function App() {
  const [showForm, setshowForm] = useState(false)
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [user, setUser] = useState(null)
  const [profiles, setProfiles] = useState({})

  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path)
    }
    setCurrentPath(path)
    window.scrollTo(0, 0)
  }

  const handleAuthSubmit = ({ mode, email, name }) => {
    const normalizedEmail = email.trim().toLowerCase()

    if (mode === 'signup') {
      setProfiles((current) => ({
        ...current,
        [normalizedEmail]: name.trim(),
      }))
      return
    }

    const nameFromEmail = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ')
    setUser({ name: profiles[normalizedEmail] || nameFromEmail })
    navigate('/')
  }

  const handleSignOut = () => {
    setUser(null)
    navigate('/')
  }

  return (
    <>
      {currentPath !== '/auth' && (
        <ComplexNavbar
          user={user}
          onLoginClick={() => navigate('/auth')}
          onSignOut={handleSignOut}
        />
      )}

      {currentPath === '/auth' ? (
        <AuthPage onSubmit={handleAuthSubmit} />
      ) : currentPath === '/track' ? (
        <TrackApplication onBack={() => navigate('/')} />
      ) : (
        <>
          <div className="block">
            <OrbitHero
              onPrimaryClick={() => navigate('/track')}
              onSecondaryClick={() => setshowForm(true)}
            />
          </div>
          <ComplaintForm open={showForm} onClose={() => setshowForm(false)} />

          <div className="block">
            <Crousel />
          </div>

          <div className="block">
            <ComplaintStats />
          </div>

          <div className="block min-h-screen bg-gray-100 flex items-center justify-center">
            <h1 className="text-4xl font-bold text-blue-600">
              Welcome to Civizen
            </h1>
          </div>
        </>
      )}
    </>
  );
}

export default App;
