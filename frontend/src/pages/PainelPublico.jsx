import React, { useState, useEffect } from "react";

const PainelPublico = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [senhasChamadas, setSenhasChamadas] = useState([
    { id: 1, prefixo: "P", numero: 12, tipo: "prioridade", horaChamada: new Date() },
    { id: 2, prefixo: "N", numero: 45, tipo: "normal", horaChamada: new Date(Date.now() - 5*60000) },
    { id: 3, prefixo: "P", numero: 8, tipo: "prioridade", horaChamada: new Date(Date.now() - 10*60000) }
  ]);

  const [chamadasAtivas, setChamadasAtivas] = useState([
    { id: 1, pacienteNome: "Maria Silva", tipo: "triagem", local: "Sala 01", horaChamada: new Date(Date.now() - 3*60000) },
    { id: 2, pacienteNome: "João Santos", tipo: "consulta", local: "Consultório 02", horaChamada: new Date(Date.now() - 7*60000) }
  ]);

  const [pacientesAguardandoTriagem, setPacientesAguardandoTriagem] = useState([
    { id: 1, nome: "Ana Costa", horaCadastro: new Date(Date.now() - 15*60000) },
    { id: 2, nome: "Carlos Oliveira", horaCadastro: new Date(Date.now() - 10*60000) },
    { id: 3, nome: "Fernanda Lima", horaCadastro: new Date(Date.now() - 5*60000) }
  ]);

  const [pacientesAguardandoMedico, setPacientesAguardandoMedico] = useState([
    { id: 1, nome: "Roberto Alves", corTriagem: "amarelo", horaFimTriagem: new Date(Date.now() - 20*60000) },
    { id: 2, nome: "Patrícia Nunes", corTriagem: "verde", horaFimTriagem: new Date(Date.now() - 12*60000) }
  ]);

  const [estatisticas, setEstatisticas] = useState({
    aguardandoTriagem: 3,
    aguardandoAvaliacao: 2,
    emergencia: 1,
    muitoUrgente: 2,
    urgente: 3,
    poucoUrgente: 4
  });

  // Atualizar hora a cada segundo
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simular atualizações periódicas
  useEffect(() => {
    const interval = setInterval(() => {
      // Simular novas chamadas (apenas para demonstração)
      if (Math.random() > 0.5 && chamadasAtivas.length > 0) {
        setChamadasAtivas(prev => prev.slice(1)); // Remove a primeira chamada
      }
      
      if (Math.random() > 0.7) {
        // Adicionar uma nova chamada
        const tipos = ['triagem', 'consulta'];
        const nomes = ['Paulo Mendes', 'Carla Dias', 'Ricardo Souza', 'Juliana Torres'];
        const locais = ['Sala 01', 'Sala 02', 'Consultório 01', 'Consultório 02'];
        
        const novaChamada = {
          id: Date.now(),
          pacienteNome: nomes[Math.floor(Math.random() * nomes.length)],
          tipo: tipos[Math.floor(Math.random() * tipos.length)],
          local: locais[Math.floor(Math.random() * locais.length)],
          horaChamada: new Date()
        };
        
        setChamadasAtivas(prev => [...prev, novaChamada]);
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [chamadasAtivas.length]);

  const obterCorTipo = (tipo) => {
    return tipo === 'prioridade' 
      ? { bg: 'bg-red-500', text: 'text-white', nome: 'PRIORIDADE' }
      : { bg: 'bg-green-500', text: 'text-white', nome: 'NORMAL' };
  };

  const formatarHora = (data) => {
    return data.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const obterTempoEspera = (horaEntrada) => {
    if (!horaEntrada) return "N/A";
    const entrada = new Date(horaEntrada);
    const agora = new Date();
    const diffMs = agora - entrada;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    
    if (diffHours > 0) {
      return `${diffHours}h ${mins}min`;
    }
    return `${mins}min`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-3xl font-bold text-gray-800">Painel Público</h1>
            <div className="text-right">
              <div className="text-gray-500 text-sm">{currentTime.toLocaleTimeString('pt-BR')}</div>
              <div className="text-gray-500 text-sm">{currentTime.toLocaleDateString('pt-BR')}</div>
            </div>
          </div>
          <div className="border-b border-gray-200 pt-2"></div>
        </div>

        {/* Senhas Chamadas */}
        <div className="bg-white rounded-xl shadow-md mb-6 overflow-hidden">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Recepção - Guichê 01</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {senhasChamadas.map((senha, index) => {
                const corInfo = obterCorTipo(senha.tipo);
                const isUltima = index === 0;
                
                return (
                  <div
                    key={senha.id}
                    className={`rounded-2xl text-center transition-all duration-300 transform flex flex-col items-center justify-center min-h-[180px] ${
                      isUltima
                        ? 'bg-white shadow-2xl scale-105 border-none animate-pulse'
                        : 'bg-gray-50 opacity-60 scale-95'
                    }`}
                  >
                    <div className="w-full flex flex-col items-center justify-center p-4">
                      <div
                        className={`rounded-full flex items-center justify-center font-bold ${isUltima ? 'text-4xl' : 'text-2xl'} ${corInfo.bg} ${corInfo.text} w-24 h-24`}
                      >
                        {senha.prefixo}{senha.numero.toString().padStart(3, '0')}
                      </div>
                      <div className={`font-semibold mt-3 ${corInfo.text}`}>{corInfo.nome}</div>
                      {!isUltima && (
                        <div className="mt-1 text-xs text-gray-500 font-medium">
                          {formatarHora(senha.horaChamada)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chamadas Ativas e Filas de Espera */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Chamadas Ativas */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Chamadas Ativas</h2>
            {chamadasAtivas.length > 0 ? (
              <div className="space-y-3">
                {chamadasAtivas.map((chamada) => (
                  <div key={chamada.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-semibold ${
                          chamada.tipo === 'triagem' 
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {chamada.tipo === 'triagem' ? 'Triagem' : 'Consulta'}
                      </span>
                      <span className="text-sm text-gray-500">
                        {obterTempoEspera(chamada.horaChamada)}
                      </span>
                    </div>
                    <div className="font-semibold text-gray-800 text-lg mb-1">
                      {chamada.pacienteNome}
                    </div>
                    <div className="text-gray-600 text-sm">
                      Dirija-se ao <span className="font-semibold">{chamada.local}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      Chamada às {formatarHora(chamada.horaChamada)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center min-h-[120px]">
                <p className="text-xl font-semibold text-gray-400 mb-1">Nenhuma chamada ativa</p>
                <p className="text-gray-400">Aguarde ser chamado</p>
              </div>
            )}
          </div>

          {/* Filas de Espera */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Filas de Espera</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-3">
                  Aguardando Triagem <span className="font-normal">({pacientesAguardandoTriagem.length})</span>
                </h3>
                {pacientesAguardandoTriagem.length > 0 ? (
                  <div className="space-y-2">
                    {pacientesAguardandoTriagem.map((paciente, index) => (
                      <div key={paciente.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                            #{index + 1}
                          </span>
                          <span className="text-gray-400 text-xs">
                            {obterTempoEspera(paciente.horaCadastro)}
                          </span>
                        </div>
                        <div className="text-gray-800 font-medium text-sm mt-1 truncate">
                          {paciente.nome}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center min-h-[80px]">
                    <span className="text-gray-400">Nenhum paciente aguardando triagem</span>
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-3">
                  Aguardando Médico <span className="font-normal">({pacientesAguardandoMedico.length})</span>
                </h3>
                {pacientesAguardandoMedico.length > 0 ? (
                  <div className="space-y-2">
                    {pacientesAguardandoMedico.map((paciente, index) => (
                      <div key={paciente.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                            #{index + 1}
                          </span>
                          <span className="text-gray-400 text-xs">
                            {obterTempoEspera(paciente.horaFimTriagem)}
                          </span>
                        </div>
                        <div className="text-gray-800 font-medium text-sm mt-1 truncate">
                          {paciente.nome}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center min-h-[80px]">
                    <span className="text-gray-400">Nenhum paciente aguardando médico</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Estatísticas */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Estatísticas</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
              <div className="text-2xl font-bold text-green-600 mb-1">{estatisticas.aguardandoTriagem}</div>
              <div className="text-gray-700 text-sm font-medium">Aguardando Triagem</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
              <div className="text-2xl font-bold text-green-600 mb-1">{estatisticas.aguardandoAvaliacao}</div>
              <div className="text-gray-700 text-sm font-medium">Aguardando Médico</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center border border-red-200">
              <div className="text-2xl font-bold text-red-600 mb-1">{estatisticas.emergencia}</div>
              <div className="text-gray-700 text-sm font-medium">Emergência</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center border border-red-200">
              <div className="text-2xl font-bold text-red-600 mb-1">{estatisticas.muitoUrgente}</div>
              <div className="text-gray-700 text-sm font-medium">Muito Urgente</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 text-center border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-600 mb-1">{estatisticas.urgente}</div>
              <div className="text-gray-700 text-sm font-medium">Urgente</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
              <div className="text-2xl font-bold text-green-600 mb-1">{estatisticas.poucoUrgente}</div>
              <div className="text-gray-700 text-sm font-medium">Pouco/Não Urgente</div>
            </div>
          </div>
        </div>

        {/* Informações Adicionais */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Informações</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-gray-700 font-medium mb-1">Tempo Médio de Espera</div>
              <div className="text-gray-500">15-30 minutos</div>
            </div>
            <div className="text-center">
              <div className="text-gray-700 font-medium mb-1">Total nas Filas</div>
              <div className="text-gray-500">{pacientesAguardandoTriagem.length + pacientesAguardandoMedico.length} pacientes</div>
            </div>
            <div className="text-center">
              <div className="text-gray-700 font-medium mb-1">Atendimento</div>
              <div className="text-gray-500">Segunda a Sexta: 8h às 18h</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PainelPublico;