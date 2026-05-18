import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/auth-context'
import InstructorProvider from './context/instructor-context/index'
import StudentProvider from './context/student-context'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <InstructorProvider>
        <StudentProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </StudentProvider>
      </InstructorProvider>
    </AuthProvider>
  </StrictMode>,
)
