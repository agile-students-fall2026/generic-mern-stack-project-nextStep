import './App.css'
import { BrowserRouter as Router, Navigate, Routes, Route } from 'react-router-dom'
import Login from './Login'
import SignUp from './SignUp'
import Home from './Home'
import Menu from './Menu'
import ProfilePage from './ProfilePage'
import AccessibilityPage from './AccessibilityPage'
import SettingsPage from './SettingsPage'
import { AuthProvider } from './assets/AuthProvider'
import TaskPage from './TaskPage'
import RequestPage from './requestpage'
import RequestHistoryPage from './RequestHistoryPage'
import AdminPage from './AdminPage'
import Forgot from './Forgot'


function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path ="/forgotPassword" element ={<Forgot></Forgot>}/>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/request-history" element={<RequestHistoryPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/task/:taskId" element={<TaskPage />} />
          <Route path="/request" element={<RequestPage />} />
          <Route path ="/menu" element = {<Menu/>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
