import { createContext, useContext, useState } from 'react';
import { fazerLogin, limparSessao } from '../../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [erro, setErro ] = useState('');

  async function login(email, senha) {
    const resposta = await fazerLogin(email, senha);
     return resposta;
  }

  function logout() {
    limparSessao();
    setUsuario(null);
  }

  const valor = {
    usuario,
    setUsuario,
     login,
    logout,
  };

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
