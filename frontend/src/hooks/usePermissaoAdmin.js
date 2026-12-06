import { useAuth } from "../components/contexts/AuthContext.jsx";

function usePermissaoAdmin() {
  const { usuario } = useAuth();

  let perfil = "";
  if (usuario) {
    perfil = usuario.perfil;
  }

  return {
    podeVisualizar: perfil === "ADMIN_PROFESSOR" || perfil === "MONITOR",
    podeGerenciar: perfil === "ADMIN_PROFESSOR",
  };
}

export default usePermissaoAdmin;