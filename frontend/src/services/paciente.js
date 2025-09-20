import { api } from "../api";

// Criar paciente -> POST /paciente
export async function createPacient(payload) {
  const { data } = await api.post("/paciente", payload);
  return data;
}

// Listar todos pacientes -> GET /paciente
export async function getAllPacients() {
  const { data } = await api.get("/paciente");
  return data;
}

// Obter pacientes aguardando triagem -> GET /paciente/aguardando-triagem
export async function obterPacientesAguardandoTriagem() {
  const { data } = await api.get("/paciente/aguardando-triagem");
  return data;
}

// Obter pacientes aguardando avaliação médica
export async function obterPacientesAguardandoAvaliacaoMedica() {
  const { data } = await api.get("/paciente", { params: { status: 'AGUARDANDO_MEDICO' } });
  return data;
}

// Atualizar status -> PATCH /paciente/:id
export async function updatePacientStatus(id, payload) {
  const { data } = await api.patch(`/paciente/${id}`, payload);
  return data;
}

// Salvar dados da triagem (status + prioridade)
export async function saveTriageData(id, triagemData) {
  const payload = {
    status: "AGUARDANDO_MEDICO",
    prioridade: triagemData.prioridade
  };
  const { data } = await api.patch(`/paciente/${id}`, payload);
  return data;
}

// Alternativa: salvar dados completos da triagem
export async function saveTriageDataCompleta(id, triagemData) {
  const { data: paciente } = await api.get(`/paciente/${id}`);
  const pacienteAtualizado = {
    ...paciente,
    triagem: triagemData,
    status: 'AGUARDANDO_MEDICO'
  };
  const { data } = await api.put(`/paciente/${id}`, pacienteAtualizado);
  return data;
}
