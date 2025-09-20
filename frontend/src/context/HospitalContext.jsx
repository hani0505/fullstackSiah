import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";

import { 
  createPacient, 
  getAllPacients, 
  updatePacientStatus, 
  saveTriageData,
} from '../services/paciente';

import { 
  iniciarAtendimento as serviceIniciarAtendimento, 
  finalizarAtendimento as serviceFinalizarAtendimento 
} from '../services/atendimento';

const SistemaAtendimentoContext = createContext();

export const useSistemaAtendimento = () => {
  const context = useContext(SistemaAtendimentoContext);
  if (!context) {
    throw new Error("useSistemaAtendimento deve ser usado dentro de um SistemaAtendimentoProvider");
  }
  return context;
};

export const SistemaAtendimentoProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [telaAtiva, setTelaAtiva] = useState("cadastro");
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- Autenticação ---
  const login = useCallback((userData) => {
    console.log("login() recebendo:", userData); // log para debug
    if (!userData) {
      console.error("login() recebeu userData undefined");
      return;
    }
    setCurrentUser(userData);
    sessionStorage.setItem("currentUser", JSON.stringify(userData));
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem("currentUser");
    setTelaAtiva("cadastro");
  }, []);

  const trocarTela = useCallback((tela) => setTelaAtiva(tela), []);

  const verificarAcesso = useCallback((tela) => {
    if (!currentUser) return false;
    const acessos = {
      recepcionista: ["cadastro", "publico", "senhas"],
      enfermeiro: ["triagem", "publico"],
      medico: ["medico", "historico", "publico"],
      admin: ["cadastro", "triagem", "medico", "historico", "publico", "senhas"],
    };
    return acessos[currentUser.tipo]?.includes(tela) || false;
  }, [currentUser]);

  // --- Pacientes ---
  const carregarPacientes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllPacients();
      setPacientes(data);
      return data;
    } catch (err) {
      setError("Erro ao carregar pacientes: " + (err.response?.data?.message || err.message));
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const cadastrarPaciente = useCallback(async (dadosPaciente) => {
    try {
      setLoading(true);
      setError(null);
      const novoPaciente = await createPacient(dadosPaciente);
      setPacientes(prev => [...prev, novoPaciente]);
      return novoPaciente;
    } catch (err) {
      setError("Erro ao cadastrar paciente: " + (err.response?.data?.message || err.message));
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const atualizarStatusPaciente = useCallback(async (id, status) => {
    try {
      setLoading(true);
      setError(null);
      const pacienteAtualizado = await updatePacientStatus(id, { status });
      setPacientes(prev => prev.map(p => p.id === id ? pacienteAtualizado : p));
      return pacienteAtualizado;
    } catch (err) {
      setError("Erro ao atualizar status do paciente: " + (err.response?.data?.message || err.message));
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const salvarTriagemPaciente = useCallback(async (id, dadosTriagem) => {
    try {
      setLoading(true);
      setError(null);
      const pacienteAtualizado = await saveTriageData(id, dadosTriagem);
      setPacientes(prev => prev.map(p => p.id === id ? pacienteAtualizado : p));
      return pacienteAtualizado;
    } catch (err) {
      setError("Erro ao salvar dados da triagem: " + (err.response?.data?.message || err.message));
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // --- Atendimento ---
  const iniciarAtendimento = useCallback(async (pacienteId) => {
    console.log("Médico logado no contexto:", currentUser);
    console.log("Tentando iniciar atendimento:", { pacienteId, medicoId: currentUser?.id });

    if (!currentUser) throw new Error("Médico não autenticado");
    try {
      setLoading(true);
      const atendimento = await serviceIniciarAtendimento(pacienteId, currentUser.id);
      setPacientes(prev => prev.map(p => 
        p.id === pacienteId ? { ...p, status: 'EM_ATENDIMENTO', atendimentoId: atendimento.id } : p
      ));
      return atendimento;
    } catch (err) {
      console.error("Erro no iniciarAtendimento:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

const finalizarAtendimento = useCallback(async (pacienteId) => {
  const paciente = pacientes.find(p => p.id === pacienteId);
  if (!paciente?.atendimentoId) {
    console.warn("Paciente não tem atendimento ativo");
    throw new Error("Atendimento não encontrado para este paciente");
  }

  try {
    setLoading(true);
    const finalizado = await serviceFinalizarAtendimento(paciente.atendimentoId);
    setPacientes(prev => prev.map(p => p.id === pacienteId ? { ...p, status: 'ATENDIDO', atendimentoId: null } : p));
    return finalizado;
  } catch (err) {
    console.error("Erro no context finalizarAtendimento:", err.message);
    throw err;
  } finally {
    setLoading(false);
  }
}, [pacientes]);
const carregarPacientesAguardandoTriagem = useCallback(async () => {
  try {
    setLoading(true);
    setError(null);
    // filtrar apenas pacientes com status AGUARDANDO_TRIAGEM
    const allPacientes = await getAllPacients();
    const aguardando = allPacientes.filter(p => p.status === 'AGUARDANDO_TRIAGEM');
    setPacientes(prev => {
      // atualizar lista completa, mas mantendo apenas pacientes aguardando na view se necessário
      return allPacientes;
    });
    return aguardando;
  } catch (err) {
    setError("Erro ao carregar fila de triagem: " + (err.response?.data?.message || err.message));
    console.error(err);
    throw err;
  } finally {
    setLoading(false);
  }
}, []);



  const obterPacientePorId = useCallback((id) => pacientes.find(p => p.id === id), [pacientes]);

  // --- Efeitos ---
  useEffect(() => {
    const sessionUser = sessionStorage.getItem("currentUser");
    if (sessionUser) setCurrentUser(JSON.parse(sessionUser));
  }, []);

  useEffect(() => {
    if (currentUser) carregarPacientes();
    else setPacientes([]);
  }, [currentUser, carregarPacientes]);

  // --- Context value ---
  const value = useMemo(() => ({
    currentUser,
    telaAtiva,
    pacientes,
    loading,
    error,
    login,
    logout,
    trocarTela,
    verificarAcesso,
    carregarPacientes,
    cadastrarPaciente,
    atualizarStatusPaciente,
    salvarTriagemPaciente,
    iniciarAtendimento,
    finalizarAtendimento,
    obterPacientePorId,
    carregarPacientesAguardandoTriagem,
    limparErro: () => setError(null),
  }), [
    currentUser,
    telaAtiva,
    pacientes,
    loading,
    error,
    login,
    logout,
    trocarTela,
    verificarAcesso,
    carregarPacientes,
    cadastrarPaciente,
    atualizarStatusPaciente,
    salvarTriagemPaciente,
    iniciarAtendimento,
    finalizarAtendimento,
    obterPacientePorId,
    carregarPacientesAguardandoTriagem
  ]);

  return (
    <SistemaAtendimentoContext.Provider value={value}>
      {children}
    </SistemaAtendimentoContext.Provider>
  );
};
