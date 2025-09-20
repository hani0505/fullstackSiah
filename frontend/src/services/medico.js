import { api } from "../api"; // seu axios já configurado


// router.post("/register", registerMedico);
// router.post("/login", loginMedico);
// "/auth"
// router.post("/login", loginMedico);

// Cadastrar médico
export async function cadastrarMedico(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}
export async function loginMedico(payload) {
  const { data } = await api.post("/auth/login", payload);
  return data; // deve retornar { nome, tipo, token, consultorio }
}

export async function obterMedicos() {
  const { data } = await api.get("/medicos");
  return data;
}
