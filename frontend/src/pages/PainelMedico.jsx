import React, { useState, useEffect, useRef } from 'react';
import { useSistemaAtendimento } from '../context/HospitalContext';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Badge } from 'primereact/badge';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';

import {
  iniciarAtendimento as serviceIniciarAtendimento,
  finalizarAtendimento as serviceFinalizarAtendimento
} from '../services/atendimento'

const PainelMedico = () => {
  const toast = useRef(null);
const { pacientes, loading, atualizarStatusPaciente, carregarPacientes, currentUser, iniciarAtendimento } = useSistemaAtendimento();


  const [showEvolutionForm, setShowEvolutionForm] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [pacienteAtual, setPacienteAtual] = useState(null);
  const [evolutionData, setEvolutionData] = useState({
    queixaAtual: '',
    exameFisico: '',
    hipoteseDiagnostica: '',
    conduta: '',
    statusFinal: 'ATENDIDO',
  });
  const [processing, setProcessing] = useState(false);
  const [loadingConsulta, setLoadingConsulta] = useState(false);


  // Pacientes aguardando médico
  const pacientesAguardandoMedico = pacientes.filter(p => p.status === 'AGUARDANDO_MEDICO');

  useEffect(() => {
    carregarPacientes();
  }, [carregarPacientes]);

const iniciarConsulta = async (paciente) => {
  try {
    setLoadingConsulta(true);
    // Chama o backend para iniciar atendimento
    const atendimento = await iniciarAtendimento(paciente.id, currentUser.id);
    // Atualiza o paciente localmente com o atendimento
    setPacienteAtual({ ...paciente, atendimentoId: atendimento.id, status: 'EM_ATENDIMENTO' });
    setShowEvolutionForm(true);
  } catch (err) {
    toast.current.show({ severity: 'error', summary: 'Erro', detail: err.message });
  } finally {
    setLoadingConsulta(false);
  }
};

const finalizarConsulta = async () => {
  if (!pacienteAtual) return;
  setLoadingConsulta(true)
  try {
    // Passa o ID do paciente (não do atendimento)
    await serviceFinalizarAtendimento(pacienteAtual.id);
    toast.current.show({ severity: 'success', summary: 'Sucesso', detail: 'Consulta finalizada!' });
    setShowEvolutionForm(false);
    setShowPrintModal(true);
    carregarPacientes();
  } catch (err) {
    toast.current.show({ severity: 'error', summary: 'Erro', detail: err.message });
  } finally {
    setLoadingConsulta(false);
  }
};
  const cancelarConsulta = () => {
    setShowEvolutionForm(false);
    carregarPacientes();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <Toast ref={toast} />
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 p-4 bg-white rounded-xl shadow-md flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">Painel Médico</h1>
          <div className="text-right">
            <div className="text-sm text-gray-500">{new Date().toLocaleDateString('pt-BR')}</div>
            <div className="text-xs text-gray-400">{new Date().toLocaleTimeString('pt-BR')}</div>
          </div>
        </div>

        {loading ? (
          <div className="min-h-screen flex justify-center items-center">
            <i className="pi pi-spin pi-spinner text-4xl text-indigo-600"></i>
            <p className="text-gray-600 ml-3">Carregando pacientes...</p>
          </div>
        ) : showEvolutionForm && pacienteAtual ? (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Consulta em andamento */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-5 text-white flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Consulta em Andamento</h2>
                <p className="opacity-90">Paciente: {pacienteAtual.nome}</p>
              </div>
              <Button
                icon="pi pi-check"
                label="Finalizar Consulta"
                onClick={finalizarConsulta}
                className="bg-white text-indigo-700 border-0 font-semibold hover:bg-gray-100"
                loading={processing}
              />
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Informações do paciente */}
              <div className="lg:col-span-1 space-y-5">
                <Card className="shadow-md border-0">
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-3">
                      <i className="pi pi-user text-3xl text-indigo-600"></i>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">{pacienteAtual.nome}</h3>
                    <p className="text-gray-600">{pacienteAtual.idade} anos, {pacienteAtual.sexo}</p>
                    {pacienteAtual.prioridade === 'ALTA' && (
                      <Badge value="PRIORIDADE" severity="warning" className="mt-2"></Badge>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Queixa Principal</label>
                      <p className="font-semibold text-orange-600">{pacienteAtual.queixaPrincipal || pacienteAtual.motivoAtendimento || 'Não informado'}</p>
                    </div>
                    {pacienteAtual.prioridade && (
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Prioridade</label>
                        <p className="font-semibold">{pacienteAtual.prioridade}</p>
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Formulário de Evolução */}
              <div className="lg:col-span-2 space-y-5">
                <Card title="Evolução Clínica" className="shadow-md border-0">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Queixa Atual</label>
                      <InputTextarea
                        rows={3}
                        value={evolutionData.queixaAtual}
                        onChange={(e) => setEvolutionData({ ...evolutionData, queixaAtual: e.target.value })}
                        className="w-full"
                        placeholder="Descreva a queixa atual do paciente..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Exame Físico</label>
                      <InputTextarea
                        rows={3}
                        value={evolutionData.exameFisico}
                        onChange={(e) => setEvolutionData({ ...evolutionData, exameFisico: e.target.value })}
                        className="w-full"
                        placeholder="Descreva os achados do exame físico..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Hipótese Diagnóstica</label>
                      <InputTextarea
                        rows={2}
                        value={evolutionData.hipoteseDiagnostica}
                        onChange={(e) => setEvolutionData({ ...evolutionData, hipoteseDiagnostica: e.target.value })}
                        className="w-full"
                        placeholder="Descreva a hipótese diagnóstica..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Conduta</label>
                      <InputTextarea
                        rows={2}
                        value={evolutionData.conduta}
                        onChange={(e) => setEvolutionData({ ...evolutionData, conduta: e.target.value })}
                        className="w-full"
                        placeholder="Descreva a conduta adotada..."
                      />
                    </div>
                  </div>
                </Card>

                <div className="flex gap-3 justify-end">
                  <Button
                    label="Cancelar"
                    icon="pi pi-times"
                    outlined
                    onClick={cancelarConsulta}
                    className="border-gray-300 text-gray-700"
                    disabled={processing}
                  />
                  <Button
                    label="Finalizar Consulta"
                    icon="pi pi-check"
                    onClick={finalizarConsulta}
                    className="bg-green-600 border-0 text-white"
                    loading={processing}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Lista de pacientes aguardando médico */
          <div className="grid grid-cols-1 gap-6">
            <Card className="shadow-lg border-0 rounded-xl">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Pacientes para Atendimento</h2>
                <span className="bg-indigo-100 text-indigo-800 text-sm font-semibold px-3 py-1 rounded-full">
                  {pacientesAguardandoMedico.length} paciente(s) aguardando
                </span>
              </div>

              {pacientesAguardandoMedico.length === 0 ? (
                <div className="p-8 text-center">
                  <i className="pi pi-users text-4xl text-gray-300 mb-3"></i>
                  <p className="text-gray-500">Nenhum paciente aguardando atendimento</p>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {pacientesAguardandoMedico.map((paciente) => (
                    <div key={paciente.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">{paciente.nome}</h3>
                        <p className="text-sm text-gray-500">{paciente.idade} anos, {paciente.sexo}</p>
                        <p className="font-semibold text-orange-600">{paciente.queixaPrincipal || paciente.motivoAtendimento || 'Não informado'}</p>
                      </div>
                      <Button
                        icon="pi pi-play"
                        label="Iniciar Consulta"
                        onClick={() => iniciarConsulta(paciente)}
                        className="bg-indigo-600 border-0 text-white hover:bg-indigo-700"
                        loading={processing}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Modal de impressão */}
        <Dialog
          header="Resumo da Consulta"
          visible={showPrintModal}
          style={{ width: '600px' }}
          onHide={() => setShowPrintModal(false)}
          footer={
            <div className="flex justify-end gap-2">
              <Button label="Fechar" onClick={() => setShowPrintModal(false)} className="border-gray-300 text-gray-700" />
              <Button label="Imprimir" icon="pi pi-print" className="bg-indigo-600 border-0 text-white" onClick={() => window.print()} />
            </div>
          }
        >
          <div className="space-y-4 p-2">
            <h2 className="text-xl font-bold">{pacienteAtual?.nome}</h2>
            <p className="text-sm text-gray-600">{pacienteAtual?.idade} anos, {pacienteAtual?.sexo}</p>
            <div>
              <p><strong>Queixa Atual:</strong> {evolutionData.queixaAtual || 'Não informado'}</p>
              <p><strong>Exame Físico:</strong> {evolutionData.exameFisico || 'Não informado'}</p>
              <p><strong>Hipótese Diagnóstica:</strong> {evolutionData.hipoteseDiagnostica || 'Não informado'}</p>
              <p><strong>Conduta:</strong> {evolutionData.conduta || 'Não informado'}</p>
            </div>
          </div>
        </Dialog>

        {/* Estatísticas */}
        <Card title="Estatísticas do Dia" className="shadow-lg border-0 rounded-xl mt-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">
                {pacientes.filter(p => p.status === 'ATENDIDO').length}
              </div>
              <div className="text-sm text-blue-600">Atendidos Hoje</div>
            </div>

            <div className="p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-700">
                {pacientesAguardandoMedico.length}
              </div>
              <div className="text-sm text-orange-600">Aguardando</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PainelMedico;
