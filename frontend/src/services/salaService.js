import { apiRequest } from "./api.js";

export async function buscarSala(id) {
  return apiRequest("/salas/" + id);
}
