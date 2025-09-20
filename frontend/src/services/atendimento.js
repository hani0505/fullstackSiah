import { api } from "../api"

export async function iniciarAtendimento(pacienteId, medicoId) {
  const { data } = await api.post("/atendimento/iniciar", {
    pacienteId,
    medicoId
  });
  return data;
}

export async function finalizarAtendimento(pacienteId) {
  try {
    const token = JSON.parse(sessionStorage.getItem('currentUser'))?.token;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    
    // Agora envia para a rota com o pacienteId
    const { data } = await api.post(`/atendimento/finalizar/${pacienteId}`, {}, { headers });
    return data;
  } catch (err) {
    console.error("Erro no service finalizarAtendimento:", err);
    throw new Error(err.response?.data?.error || "Erro ao finalizar atendimento");
  }
}
export async function historico() {
  const { data } = await api.get('/atendimento/historico');
  return data;
}