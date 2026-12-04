import { createContext, useContext, useEffect, useState } from 'react';
import {
  buscarMe,
  fazerLogin,
  limparSessao,
  } from '../../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('usuario');
    return salvo ? JSON.parse(salvo) : null;
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro ] = useState('');

  console.log('usuario no contexto', usuario);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setCarregando(false);
      return;
    }

    buscarMe()
      .then((dados) => {
        setUsuario(dados);
        localStorage.setItem('usuario', JSON.stringify(dados));
      })
      .catch(() => {
        limparSessao();
        localStorage.removeItem('usuario');
        setUsuario(null);
      })
      .finally(() => {
         setCarregando(false);
      });
  }, []);

  async function login(email, senha) {
    const resposta = await fazerLogin(email, senha);
    const dados = await buscarMe();
    setUsuario(dados);
    localStorage.setItem('usuario', JSON.stringify(dados));
     return resposta;
  }

  function logout() {
    limparSessao();
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  const valor = {
    usuario,
    setUsuario,
    carregando,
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
