import React, { useRef, useMemo, useCallback, useState, useEffect } from "react";
import { useSistemaAtendimento } from "../context/HospitalContext";
import { Button } from "primereact/button";
import { TabMenu } from "primereact/tabmenu";
import { Avatar } from "primereact/avatar";
import { PrimeIcons } from "primereact/api";
import { Menu } from "primereact/menu";
import { Dialog } from "primereact/dialog";
import { Sidebar } from "primereact/sidebar";

import { cadastrarMedico } from "../services/medico";

const Navigation = () => {
  const { currentUser, telaAtiva, trocarTela, logout, verificarAcesso } = useSistemaAtendimento();
  const menuUser = useRef(null);
  const [showCadastroFuncionario, setShowCadastroFuncionario] = useState(false);
  const [openSignal, setOpenSignal] = useState(0);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Mapeamento de ícones e nomes das telas
  const telaConfig = useMemo(() => ({
    cadastro: { icon: PrimeIcons.PLUS, nome: "Cadastro" },
    triagem: { icon: PrimeIcons.EXCLAMATION_TRIANGLE, nome: "Triagem" },
    medico: { icon: PrimeIcons.USER, nome: "Painel Médico" },
    historico: { icon: PrimeIcons.CALENDAR, nome: "Histórico Médico" },
    publico: { icon: PrimeIcons.HOME, nome: "Painel Público" },
    fichas: { icon: PrimeIcons.TICKET, nome: "Emissão de Fichas" },
    senhas: { icon: PrimeIcons.TICKET, nome: "Gerador de Senhas" }
  }), []);

  // Obter configuração da tela
  const obterConfigTela = useCallback((tela) => {
    return telaConfig[tela] || { icon: PrimeIcons.FILE, nome: tela };
  }, [telaConfig]);

  // Obter telas disponíveis baseado no acesso do usuário
  const telasDisponiveis = useMemo(() => {
    if (!currentUser) return [];
    const todasTelas = ["cadastro", "triagem", "medico", "historico", "fichas", "publico", "senhas"];
    return todasTelas.filter(tela => verificarAcesso(tela));
  }, [currentUser, verificarAcesso]);

  // Handlers de eventos
  const handleTelaClick = useCallback((tela) => {
    trocarTela(tela);
    setShowMobileMenu(false); // Fechar menu mobile ao clicar
  }, [trocarTela]);

  // Menu do usuário
  const userMenuItems = [
    {
      label: "Meu Perfil",
      icon: PrimeIcons.USER,
      command: () => alert('Abrir perfil')
    },
    // Adiciona o item apenas se for admin
    ...(currentUser?.tipo === 'admin' ? [{
      label: "Cadastrar Funcionário",
      icon: PrimeIcons.USER_PLUS,
      command: () => {
        setShowCadastroFuncionario(true);
        setOpenSignal(s => s + 1);
      }
    }] : []),
    {
      label: "Configurações",
      icon: PrimeIcons.COG,
      command: () => alert('Abrir configurações')
    },
    {
      label: "Ajuda",
      icon: PrimeIcons.QUESTION,
      command: () => alert('Abrir ajuda')
    },
    { separator: true },
    {
      label: "Alterar Senha",
      icon: PrimeIcons.KEY,
      command: () => alert('Alterar senha')
    },
    { separator: true },
    {
      label: "Sair",
      icon: PrimeIcons.SIGN_OUT,
      command: logout,
      className: "text-red-600 font-semibold"
    }
  ];

  // Configuração dos itens do TabMenu
  const tabMenuItems = useMemo(() => {
    return telasDisponiveis.map(tela => {
      const config = obterConfigTela(tela);
      const isActive = telaAtiva === tela;
      return {
        label: config.nome,
        icon: config.icon,
        command: () => handleTelaClick(tela),
        className: '',
        template: (item, options) => {
          // Filtrar apenas propriedades válidas para elementos DOM
          const { labelClassName, iconClassName, active, ...validProps } = options;
          return (
            <div
              {...validProps}
              className={`flex items-center gap-1 px-2 py-1 mx-2 cursor-pointer transition-colors duration-150 rounded-none select-none 
                ${isActive ? 'text-blue-600 font-medium' : 'text-gray-800'} 
                hover:text-blue-500`}
              style={{ background: 'none', boxShadow: 'none', border: 'none' }}
            >
            <span className={`${config.icon} ${isActive ? 'text-blue-600' : 'text-gray-500'} text-base`} />
            <span className="hidden sm:inline">{config.nome}</span>
          </div>
          );
        }
      };
    });
  }, [telasDisponiveis, obterConfigTela, handleTelaClick, telaAtiva]);

  // Componente do perfil do usuário com menu dropdown minimalista e acessível
  const UserProfile = () => (
    <>
      <Button
        text
        onClick={(e) => menuUser.current.toggle(e)}
        className="flex items-center gap-2 !bg-transparent text-gray-700 hover:bg-blue-50 focus:bg-blue-100 focus:ring-2 focus:ring-blue-200 border border-blue-100 transition-colors duration-150 px-2 py-1 rounded-lg outline-none"
        aria-controls="user_menu"
        aria-haspopup="menu"
        aria-expanded="false"
        aria-label="Abrir menu do usuário"
        tabIndex={0}
      >
        <span className="pi pi-user text-blue-600 text-xl" />
        <span className="font-medium text-gray-800 text-sm hidden sm:inline">{currentUser.nome}</span>
      </Button>
      <Menu 
        model={userMenuItems} 
        popup 
        ref={menuUser} 
        className="mt-2 border-none shadow-md rounded-xl bg-white min-w-[140px] right-0"
        pt={{
          menu: { className: 'bg-white p-1 rounded-xl' },
          menuitem: { className: 'rounded-lg transition-colors duration-150' },
          action: ({ context }) =>
            context.item.label === 'Sair'
              ? 'flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 font-normal'
              : 'flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 font-normal',
          icon: { className: 'text-base mr-2' },
          label: { className: 'text-sm' }
        }}
        popupAlignment="right"
      />
      {/* Modal de Cadastro de Funcionário */}
      <Dialog 
        header="Cadastrar Funcionário" 
        visible={showCadastroFuncionario} 
        style={{ width: '90vw', maxWidth: 500 }} 
        onHide={() => setShowCadastroFuncionario(false)}
        className="rounded-xl"
      >
        <CadastroFuncionarioForm onClose={() => setShowCadastroFuncionario(false)} openSignal={openSignal} />
      </Dialog>
    </>
  );

  // Menu mobile
  const MobileMenu = () => (
    <Sidebar
      visible={showMobileMenu}
      position="left"
      onHide={() => setShowMobileMenu(false)}
      className="w-80"
      pt={{
        root: { className: 'bg-white' },
        header: { className: 'bg-blue-600 text-white' },
        headerContent: { className: 'text-lg font-semibold' },
        closeButton: { className: 'text-white hover:bg-blue-700' }
      }}
    >
      <div className="p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Menu de Navegação</h2>
        <div className="space-y-2">
          {telasDisponiveis.map((tela) => {
            const config = obterConfigTela(tela);
            const isActive = telaAtiva === tela;
            return (
              <button
                key={tela}
                onClick={() => handleTelaClick(tela)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-150 text-left ${
                  isActive 
                    ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-600' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className={`${config.icon} text-lg ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                <span className="font-medium">{config.nome}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Sidebar>
  );

  // Se não há usuário logado, não renderiza nada
  if (!currentUser) return null;

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200" role="navigation" aria-label="Navegação principal">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo e Menu Mobile */}
          <div className="flex items-center h-16">
            <button
              onClick={() => setShowMobileMenu(true)}
              className="lg:hidden mr-3 p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Abrir menu de navegação"
            >
              <span className="pi pi-bars text-gray-600 text-xl" />
            </button>
            <img src="/logo-menu.png" alt="Logo SIAH" className="h-12 lg:h-16 w-auto mr-1" />
          </div>

          {/* TabMenu de navegação - Desktop */}
          <div className="hidden lg:flex flex-1 justify-center">
            <TabMenu 
              model={tabMenuItems}
              className="border-none bg-transparent"
              pt={{
                root: { className: "bg-transparent border-none" },
                nav: { className: "bg-transparent border-none" },
                inkbar: { className: "bg-blue-500" },
                item: { className: "px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200" },
                itemAction: { className: "focus:ring-2 focus:ring-blue-300 rounded-lg" },
                itemIcon: { className: "mr-2" },
                itemLabel: { className: "font-medium" }
              }}
            />
          </div>

          {/* Perfil e menu do usuário */}
          <div className="flex items-center gap-3 ml-4 lg:ml-12">
            <UserProfile />
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      <MobileMenu />
    </nav>
  );
};

// Formulário de cadastro de funcionário
const CadastroFuncionarioForm = ({ onClose, openSignal }) => {
  const [form, setForm] = useState({
    nome: '',
    email: '',
    cargo: '',
    especialidade: '',
    senha: '',
    confirmacaoSenha: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const cargos = [
    { label: 'Administrador', value: 'admin' },
    { label: 'Médico', value: 'medico' },
    { label: 'Recepcionista', value: 'recepcionista' }
  ];
//  CARDIOLOGISTA
//  PEDIATRIA
//  ORTOPEDISTA
  const especialidades = [
    { label: 'Cardiologia', value: 'CARDIOLOGISTA' },
    { label: 'pediatria', value: 'PEDIATRIA' },
    
    { label: 'orotpedista', value: 'ORTOPEDISTA' }
    // pode expandir de acordo com seu enum no Prisma
  ];

  const validate = () => {
    const newErrors = {};
    if (!form.nome.trim()) newErrors.nome = 'Nome é obrigatório';
    if (!form.email.trim()) newErrors.email = 'E-mail é obrigatório';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) newErrors.email = 'E-mail inválido';

    if (!form.cargo) newErrors.cargo = 'Cargo é obrigatório';

    if (form.cargo === 'medico' && !form.especialidade) {
      newErrors.especialidade = 'Especialidade é obrigatória para médicos';
    }

    if (!form.senha) newErrors.senha = 'Senha é obrigatória';
    else if (form.senha.length < 6) newErrors.senha = 'Senha deve ter pelo menos 6 caracteres';

    if (form.senha !== form.confirmacaoSenha) {
      newErrors.confirmacaoSenha = 'As senhas não coincidem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      if (form.cargo === 'medico') {
        // chamada para rota de cadastro de médico
        await cadastrarMedico({
            nome: form.nome,
            email: form.email,
            especialidade: form.especialidade,
            senha: form.senha
      });
      }
      // se for outro cargo, você cria rotas separadas depois

      onClose();
    } catch (err) {
      console.error("Erro ao cadastrar:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label>Nome *</label>
        <input type="text" name="nome" value={form.nome} onChange={handleChange} />
        {errors.nome && <small className="text-red-500">{errors.nome}</small>}
      </div>

      <div>
        <label>Email *</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} />
        {errors.email && <small className="text-red-500">{errors.email}</small>}
      </div>

      <div>
        <label>Cargo *</label>
        <select name="cargo" value={form.cargo} onChange={handleChange}>
          <option value="">Selecione</option>
          {cargos.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        {errors.cargo && <small className="text-red-500">{errors.cargo}</small>}
      </div>

      {form.cargo === 'medico' && (
        <div>
          <label>Especialidade *</label>
          <select name="especialidade" value={form.especialidade} onChange={handleChange}>
            <option value="">Selecione a especialidade</option>
            {especialidades.map(e => (
              <option key={e.value} value={e.value}>{e.label}</option>
            ))}
          </select>
          {errors.especialidade && <small className="text-red-500">{errors.especialidade}</small>}
        </div>
      )}

      <div>
        <label>Senha *</label>
        <input type="password" name="senha" value={form.senha} onChange={handleChange} />
        {errors.senha && <small className="text-red-500">{errors.senha}</small>}
      </div>

      <div>
        <label>Confirmar Senha *</label>
        <input type="password" name="confirmacaoSenha" value={form.confirmacaoSenha} onChange={handleChange} />
        {errors.confirmacaoSenha && <small className="text-red-500">{errors.confirmacaoSenha}</small>}
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose}>Cancelar</button>
        <button type="submit" disabled={submitting}>
          {submitting ? "Cadastrando..." : "Cadastrar"}
        </button>
      </div>
    </form>
  );
};


export default Navigation;