import { BrowserRouter, Routes, Route } from 'react-router'
import SalasDesafio from './pages/SalasDesafio.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salas" element={<SalasDesafio />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
