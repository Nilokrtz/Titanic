import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './components/contexts/AuthContext.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import Titulo from './pages/Titulo.jsx'
import Hub from './pages/Hub.jsx'
import Login from './pages/Login.jsx'
import SalasDesafio from './pages/SalasDesafio.jsx'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Titulo />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/hub"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Hub />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/salas"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <SalasDesafio />
                </AppLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
