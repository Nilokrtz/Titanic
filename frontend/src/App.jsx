import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './components/contexts/AuthContext.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import Titulo from './pages/Titulo.jsx'
import { AudioProvider } from './contexts/AudioContext.jsx'
import Hub from './pages/Hub.jsx'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import SelecaoClasse from './pages/SelecaoClasse.jsx'
import Configuracoes from './pages/Configuracoes.jsx'
import AdminUsuarios from './pages/AdminUsuarios.jsx'
import AdminPerfis from './pages/AdminPerfis.jsx'
import AdminCassino from './pages/AdminCassino.jsx'
import AdminSalas from './pages/AdminSalas.jsx'
import AdminQuestoes from './pages/AdminQuestoes.jsx'
import AdminTentativas from './pages/AdminTentativas.jsx'
import SalasDesafio from './pages/SalasDesafio.jsx'
import AdminPersonagens from './pages/AdminPersonagens.jsx'
import AdminDisciplinas from './pages/AdminDisciplinas.jsx'
import Cassino from './pages/Cassino.jsx'
import Ranking from './pages/Ranking.jsx'
import Conquistas from './pages/Conquistas.jsx'
import EasterEgg from './pages/EasterEgg.jsx'
import Vitoria from './pages/Vitoria'
import Derrota from './pages/Derrota'
import Loja from './pages/Loja.jsx'
import Inventario from './pages/Inventario.jsx'
import AdminItens from './pages/AdminItens.jsx'
import AdminRanks from './pages/AdminRanks.jsx'
import AdminEspecializacoes from './pages/AdminEspecializacoes.jsx';
import AdminConquistas from './pages/AdminConquistas.jsx';

function App() {
  return (
    <AudioProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Titulo />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route
            path="/selecao-classe"
            element={
              <ProtectedRoute>
                <SelecaoClasse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/cassino"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminCassino />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/loja"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Loja />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventario"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Inventario />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/itens"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminItens />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ranks"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminRanks />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/perfis"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminPerfis />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminUsuarios />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/salas"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminSalas />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/questoes"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminQuestoes />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tentativas"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminTentativas />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/configuracoes"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Configuracoes />
                </AppLayout>
              </ProtectedRoute>
            }
          />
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
          <Route
            path="/salas/:id"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <SalasDesafio />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/cassino"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Cassino />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ranking"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Ranking />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/conquistas"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Conquistas />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/easter-egg"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EasterEgg />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/vitoria"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Vitoria />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/derrota"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Derrota />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/personagens"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminPersonagens />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/disciplinas"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminDisciplinas />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/especializacoes"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminEspecializacoes />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/conquistas"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AdminConquistas />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AudioProvider>
  )
}

export default App