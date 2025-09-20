import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Tag } from "primereact/tag";
import { Dialog } from "primereact/dialog";
import { useSistemaAtendimento } from '../context/HospitalContext';
import { ProgressSpinner } from 'primereact/progressspinner';




function TelaTriagem() {
  // Estados para controle de modais
  const [showFila, setShowFila] = useState(false);
  const [showTriageForm, setShowTriageForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showEtiquetaModal, setShowEtiquetaModal] = useState(false);
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState(null);

  // Contexto
  const { 
    carregarPacientesAguardandoTriagem, 
    salvarTriagemPaciente,
    loading,
    error
  } = useSistemaAtendimento();

  // Estados para pacientes
  const [pacientesAguardandoTriagem, setPacientesAguardandoTriagem] = useState([]);

  // Opções para os dropdowns
  const opcoesCorTriagem = [
    { label: 'Vermelho (Emergência)', value: 'vermelho' },
    { label: 'Laranja (Muito Urgente)', value: 'laranja' },
    { label: 'Amarelo (Urgente)', value: 'amarelo' },
    { label: 'Verde (Pouco Urgente)', value: 'verde' },
    { label: 'Azul (Não Urgente)', value: 'azul' }
  ];

 
  useEffect(() => {
    const carregarFila = async () => {
      try {
        const pacientesAtualizados = await carregarPacientesAguardandoTriagem();
        setPacientesAguardandoTriagem(pacientesAtualizados);
      } catch (err) {
        console.error("Erro ao carregar fila:", err);
      }
    };

    carregarFila();
  }, [carregarPacientesAguardandoTriagem]);

  const atualizarFila = async () => {
    try {
      const pacientesAtualizados = await carregarPacientesAguardandoTriagem();
      setPacientesAguardandoTriagem(pacientesAtualizados);
      setUltimaAtualizacao(new Date());
    } catch (err) {
      console.error("Erro ao atualizar fila:", err);
    }
  };

  // Dados para formulário
  const [triageData, setTriageData] = useState({
    corTriagem: 'verde',
    queixaPrincipal: '',
    observacoesTriagem: '',
    status: 'AGUARDANDO_MEDICO'
  });

  // Função para iniciar a triagem de um paciente
  const iniciarTriagemPaciente = (paciente) => {
    setPacienteSelecionado(paciente);
    setShowTriageForm(true);
    
    // Preencher dados iniciais do formulário
    setTriageData({
      corTriagem: 'verde',
      queixaPrincipal: paciente.motivo || paciente.queixaPrincipal || '',
      observacoesTriagem: '',
      status: 'AGUARDANDO_MEDICO'
    });
  };

const getPriorityName = (cor) => {
  const names = {
    'vermelho': 'EMERGÊNCIA',
    'laranja': 'MUITO_URGENTE', 
    'amarelo': 'URGENTE',
    'verde': 'POUCO_URGENTE',
    'azul': 'NÃO_URGENTE'
  };
  return names[cor] || 'NÃO_URGENTE';
};

  // Função para finalizar a triagem
async function finalizarTriagem(paciente) {
  try {
    console.log('Dados da triagem:', triageData);
    
    await salvarTriagemPaciente(paciente.id, {
      corTriagem: triageData.corTriagem,
      queixaPrincipal: triageData.queixaPrincipal,
      observacoesTriagem: triageData.observacoesTriagem,
      prioridade: getPriorityName(triageData.corTriagem)
    });
    
    setShowTriageForm(false);
    setShowSuccessModal(true);
    await atualizarFila();
    
  } catch (error) {
    console.error("Erro ao finalizar triagem:", error);
    alert("Erro ao salvar triagem: " + error.message);
  }
}

  // Funções para manipular formulário
  const handleInputChange = (field, value) => {
    setTriageData(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ProgressSpinner style={{width: '50px', height: '50px'}} strokeWidth="4" />
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  // ... (o restante do return mantém igual, mas com as correções no formulário) ...

  // ... resto do return (mantenha igual) ...
return (
  <div className="min-h-screen bg-gray-50 p-2 sm:p-4 pt-2">
    <div className="max-w-7xl mx-auto">
      {/* Header com indicador de atualização */}
      <div className="mb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Triagem de Pacientes</h1>
          <div className="text-gray-500 text-sm">
            {new Date().toLocaleDateString('pt-BR')} {new Date().toLocaleTimeString('pt-BR')}
            {ultimaAtualizacao && (
              <span className="ml-2 text-xs text-green-600">
                ✓ Atualizado {new Date(ultimaAtualizacao).toLocaleTimeString('pt-BR')}
              </span>
            )}
          </div>
        </div>
        <Button
          icon="pi pi-refresh"
          tooltip="Atualizar lista agora"
          onClick={atualizarFila}
          className="p-button-outlined p-button-sm"
        />
      </div>

      {showTriageForm && pacienteSelecionado ? (
        // MODO TRIAGEM - FORMULÁRIO COMPLETO
        <div className="w-full">
          <Card className="shadow-md">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                  Triagem: {pacienteSelecionado.nome}
                </h2>
              
                <div className="mt-3 p-2 bg-gray-50 rounded-md">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Motivo da visita:</span> {pacienteSelecionado.motivo || pacienteSelecionado.queixaPrincipal || 'Não informado'}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  icon="pi pi-list"
                  outlined
                  onClick={() => setShowFila(true)}
                  className="bg-gray-100 text-gray-700 border-0"
                />
                <Button
                  label="Finalizar Triagem"
                  severity="success"
                  onClick={() => finalizarTriagem(pacienteSelecionado)}
                  className="bg-green-600 text-white border-0"
                />
              </div>
            </div>

            {/* FORMULÁRIO DE TRIAGEM COMPLETO */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Classificação de Prioridade *
                </label>
                <Dropdown
                  value={triageData.corTriagem}
                  options={opcoesCorTriagem}
                  onChange={(e) => handleInputChange('corTriagem', e.value)}
                  optionLabel="label"
                  placeholder="Selecione a classificação"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Queixa Principal *
                </label>
                <InputTextarea
                  rows={3}
                  
                  className="w-full"
                  placeholder="Descreva a queixa principal do paciente..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações da Triagem
                </label>
                <InputTextarea
                  rows={4}
                 
                  className="w-full"
                  placeholder="Observações adicionais sobre o estado do paciente..."
                />
              </div>
            </div>
          </Card>
        </div>
      ) : (
        // MODO FILA (lista de pacientes)
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="xl:col-span-2">
            <Card className="shadow-md">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Fila de Triagem</h2>
                  <p className="text-gray-600 text-sm">
                    {pacientesAguardandoTriagem.length} paciente(s) aguardando triagem
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    label="Atualizar"
                    outlined
                    icon="pi pi-refresh"
                    onClick={atualizarFila}
                    className="bg-gray-100 text-gray-700 border-0"
                  />
                </div>
              </div>
              {pacientesAguardandoTriagem.length > 0 ? (
                <div className="space-y-3">
                  {pacientesAguardandoTriagem.map((paciente, index) => (
                    <div
                      key={paciente.id}
                      className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => iniciarTriagemPaciente(paciente)}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-500 text-white text-lg sm:text-xl font-bold rounded-full w-12 h-12 flex items-center justify-center">
                            #{index + 1}
                          </div>
                          <div>
                            <div className="font-semibold text-sm sm:text-base text-gray-800">
                              {paciente.nome}
                            </div>
                            
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                          <Tag
                            value="Aguardando Triagem"
                            severity="warning"
                            className="text-xs"
                          />
                          <Button
                            label="Iniciar Triagem"
                            size="small"
                            onClick={() => iniciarTriagemPaciente(paciente)}
                            className="bg-blue-600 text-white border-0"
                          />
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-600">
                        Motivo: {paciente.motivo || paciente.queixaPrincipal || 'Não informado'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">Fila Vazia</h3>
                  <p className="text-gray-500 text-center">
                    Nenhum paciente aguardando triagem no momento.
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

        {/* Modal de Fila */}
        <Dialog
          visible={showFila}
          onHide={() => setShowFila(false)}
          header="Fila de Pacientes Aguardando Triagem"
          style={{ width: '90vw', maxWidth: 600 }}
        >
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {pacientesAguardandoTriagem.map((paciente, index) => (
              <div
                key={paciente.id}
                className="bg-gray-50 rounded-lg p-3 border border-gray-200 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-blue-500 text-white text-lg font-bold rounded-full w-12 h-12 flex items-center justify-center">
                    #{index + 1}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{paciente.nome}</div>
                   
                  </div>
                </div>
                <Button
                  label="Iniciar Triagem"
                  size="small"
                  onClick={() => {
                    iniciarTriagemPaciente(paciente);
                    setShowFila(false);
                  }}
                  className="bg-blue-600 text-white border-0"
                />
              </div>
            ))}
          </div>
        </Dialog>

        {/* Modal de Sucesso */}
        <Dialog
          visible={showSuccessModal}
          onHide={() => setShowSuccessModal(false)}
          header="Triagem Finalizada"
          style={{ width: '90vw', maxWidth: 400 }}
        >
          <div className="p-6">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {pacienteSelecionado?.nome}
              </h3>
              <p className="text-gray-600 mb-3">
                PRIORIDADE: <span className="font-medium text-green-600">{getPriorityName(triageData.corTriagem)}</span>
              </p>
              <p className="text-sm text-gray-500">
                Paciente direcionado para atendimento médico.
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowEtiquetaModal(true);
                  setShowSuccessModal(false);
                }}
                className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
              >
                Imprimir Etiqueta
              </button>
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setPacienteSelecionado(null);
                }}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </Dialog>

        {/* Modal de Etiqueta */}
        <Dialog
          visible={showEtiquetaModal}
          onHide={() => setShowEtiquetaModal(false)}
          header="Etiqueta da Pulseira"
          style={{ width: '90vw', maxWidth: 400 }}
          footer={
            <div className="flex justify-end gap-2">
              <Button
                label="Imprimir"
                icon="pi pi-print"
                className="bg-blue-600 text-white border-0"
              />
              <Button
                label="Fechar"
                outlined
                onClick={() => {
                  setShowEtiquetaModal(false);
                  setPacienteSelecionado(null);
                }}
                className="bg-gray-100 text-gray-700 border-0"
              />
            </div>
          }
        >
          <div className="bg-white p-4 border border-gray-300 rounded-lg">
            <div className="font-bold text-lg mb-2">{pacienteSelecionado?.nome}</div>
          
            <div className="text-sm mb-1">
              <b>Classificação:</b> {getPriorityName(triageData.corTriagem)}
            </div>
        
            <div className="text-xs text-gray-500 mt-2">
              {new Date().toLocaleString('pt-BR')}
            </div>
          </div>
        </Dialog>
      </div>
    </div>
  );
}

export default TelaTriagem;