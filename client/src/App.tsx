import './App.css'
import AudioPlayer from './components/AudioPlayer/AudioPlayer'
import Menu from './pages/Menu'
import SignIn from './pages/SignIn'
import { useAppSelector } from './redux/hooks'
import NotificationCard from './components/NotificationCard/Notification'
import MainContent from './pages/MainContent'

function App() {
  const user = useAppSelector((state) => state.user.user)

  return (
    <>
      {/* Show sign in if user expiration token is in date with a 1 day extra buffer */}
      {user.uid && user.stsTokenManager.expirationTime + 86400000 > Date.now() ? <div className="app-grid">
        <div className='main-content'>
          <MainContent />
        </div>
        <div className='audio-player'>
          <AudioPlayer />
        </div>
        <div className='menu'>
          <Menu />
        </div>
      </div> : // Show sign in page if no user is currently signed in
        <SignIn />
      }
      {/* NOTIFICATIONS */}
      <NotificationCard />
    </>
  )
}

export default App
