import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './components/contexts/AuthContext.jsx'
import SalasDesafio from './pages/SalasDesafio.jsx'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/salas" element={<SalasDesafio />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
