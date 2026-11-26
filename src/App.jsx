import React, { useEffect, useMemo, useState } from 'react';

import { Search, Plus, Bell, ChevronDown, ArrowUpRight, Check, Clock3, Circle, MoreHorizontal, CalendarDays, Sparkles, Banana, Filter, RefreshCw, AlertCircle } from 'lucide-react';

import Sidebar from './components/Sidebar.jsx';

import TaskModal from './components/TaskModal.jsx';

import { currentUser, login, logout, register, confirmRegistration, isAuthConfigured } from './lib/auth.js';

import { tasksApi } from './lib/api.js';



const demoTasks = [

   { id: '1', title: 'Revisar planejamento do produto', description: 'Alinhar entregas e prioridades da semana', priority: 'Alta', status: 'Em andamento', dueDate: '2026-11-27' },

   { id: '2', title: 'Preparar apresentação do projeto', description: 'Organizar os principais resultados', priority: 'Média', status: 'Pendente', dueDate: '2026-11-28' },

   { id: '3', title: 'Atualizar documentação da API', description: 'Revisar endpoints e exemplos de uso', priority: 'Baixa', status: 'Concluída', dueDate: '2026-11-25' },

   { id: '4', title: 'Validar fluxo de autenticação', description: 'Testar login e autorização com Cognito', priority: 'Alta', status: 'Pendente', dueDate: '2026-11-29' }

];



function AuthScreen({ onAuthenticated }) {

   const [mode, setMode] = useState('login');

   const [email, setEmail] = useState('');

   const [password, setPassword] = useState('');

   const [code, setCode] = useState('');

   const [needsCode, setNeedsCode] = useState(false);

   const [error, setError] = useState('');

   const [busy, setBusy] = useState(false);

   const configured = isAuthConfigured();



   async function submit(e) {

      e.preventDefault(); setError(''); setBusy(true);

      try {

         if (!configured) throw new Error('O Cognito ainda não está configurado. Você pode visualizar o dashboard em modo demonstração.');

         if (needsCode) { await confirmRegistration(email, code); setNeedsCode(false); setMode('login'); }

         else if (mode === 'register') {

            const result = await register(email, password);

            if (result.nextStep?.signUpStep === 'CONFIRM_SIGN_UP') setNeedsCode(true);

            else onAuthenticated(await currentUser());

         } else { await login(email, password); onAuthenticated(await currentUser()); }

      } catch (err) { setError(err.message || 'Não foi possível autenticar.'); }

      finally { setBusy(false); }

   }



   return <main className="auth-screen"><div className="auth-left"><div className="brand auth-brand"><span className="brand-mark"><Banana size={24}/></span><span>banana<span className="brand-light">tasks</span><small>ORGANIZE COM LEVEZA</small></span></div><div className="auth-copy"><span className="eyebrow">MENOS CORRERIA, MAIS CONQUISTAS</span><h1>Seu dia mais leve começa <em>aqui.</em></h1><p>Um espaço simples e inteligente para transformar planos em progresso.</p><div className="auth-benefits"><span><Check size={16}/> Clareza para priorizar</span><span><Check size={16}/> Foco no que importa</span><span><Check size={16}/> Progresso visível</span></div></div><div className="auth-footer">© 2026 Banana Tasks · Feito para organizar melhor.</div></div><div className="auth-art"><div className="sun-shape"></div><div className="banana-illustration">🍌</div><div className="floating-note note-one"><Sparkles size={15}/> Um passo de cada vez</div><div className="floating-note note-two"><Check size={15}/> Tarefa concluída!</div><div className="art-caption">Pequenos passos.<br/><strong>Grandes entregas.</strong></div></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><span className="eyebrow">{needsCode ? 'CONFIRMAÇÃO DE CADASTRO' : mode === 'login' ? 'BEM-VINDO DE VOLTA' : 'COMECE AGORA'}</span><h2>{needsCode ? 'Confirme seu e-mail' : mode === 'login' ? 'Acesse sua conta' : 'Crie sua conta'}</h2><p>{needsCode ? 'Digite o código enviado para seu e-mail.' : 'Entre para continuar organizando suas tarefas.'}</p>{!needsCode && <><label>E-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" required/></label><label>Senha<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres" minLength="8" required/></label></>}{needsCode && <label>Código de confirmação<input value={code} onChange={e => setCode(e.target.value)} placeholder="000000" required/></label>}{error && <div className="error-box"><AlertCircle size={16}/>{error}</div>}<button className="button-primary auth-submit" disabled={busy}>{busy ? 'Aguarde...' : needsCode ? 'Confirmar cadastro' : mode === 'login' ? 'Entrar na plataforma' : 'Criar minha conta'}</button>{!needsCode && <div className="auth-switch">{mode === 'login' ? 'Ainda não tem uma conta?' : 'Já possui uma conta?'} <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Cadastre-se' : 'Fazer login'}</button></div>}<div className="demo-hint">Modo de demonstração disponível pelo botão abaixo.</div><button type="button" className="demo-button" onClick={() => onAuthenticated({ username: 'demo', isDemo: true })}>Entrar em demonstração</button></form></div></main>;

}



function formatDate(value) {

   if (!value) return 'Sem prazo';

   const date = new Date(`${value}T12:00:00`);

   return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

}



export default function App() {

   const [user, setUser] = useState(undefined);

   const [active, setActive] = useState('overview');

   const [tasks, setTasks] = useState([]);

   const [modal, setModal] = useState(null);

   const [search, setSearch] = useState('');

   const [filter, setFilter] = useState('Todas');

   const [notice, setNotice] = useState('');

   const [apiMode, setApiMode] = useState('loading');



   useEffect(() => {
    currentUser()
      .then((authenticatedUser) => setUser(authenticatedUser || null))
      .catch(() => setUser(null));
  }, []);

   useEffect(() => {
    if (!user) return;

    if (user.isDemo) {
      setTasks(demoTasks);
      setApiMode('demo');
      return;
    }

    let cancelled = false;
    setTasks([]);
    setApiMode('loading');
    setNotice('');

    tasksApi.list()
      .then((data) => {
        if (cancelled) return;
        const rows = Array.isArray(data)
          ? data
          : data?.items || data?.tasks || data?.Items || [];
        setTasks(rows.map(normalizeTask));
        setApiMode('connected');
      })
      .catch((err) => {
        if (cancelled) return;
        setApiMode('error');
        setNotice(`Não foi possível carregar as tarefas da API: ${err.message}`);
      });

    return () => { cancelled = true; };
  }, [user]);



   function normalizeTask(task) {

      return { ...task, id: task.id || task.taskId || crypto.randomUUID(), title: task.title || task.titulo || 'Tarefa sem título', description: task.description || task.descricao || '', priority: task.priority || task.prioridade || 'Média', status: task.status || 'Pendente', dueDate: task.dueDate || task.due_date || task.prazo || '' };

   }



   const filtered = useMemo(() => tasks.filter(t => (filter === 'Todas' || t.status === filter) && `${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase())), [tasks, filter, search]);

   const completed = tasks.filter(t => t.status === 'Concluída').length;

   const inProgress = tasks.filter(t => t.status === 'Em andamento').length;

   const pending = tasks.filter(t => t.status === 'Pendente').length;

   const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;



   async function reloadTasks() {
      const response = await tasksApi.list();
      const rows = Array.isArray(response)
         ? response
         : response?.items || response?.tasks || response?.Items || [];
      setTasks(rows.map(normalizeTask));
   }

   async function saveTask(data) {
      const isEdit = Boolean(modal?.id);

      try {
         if (user.isDemo) {
            if (isEdit) {
               setTasks(old => old.map(task =>
                  task.id === modal.id ? { ...task, ...data } : task
               ));
            } else {
               setTasks(old => [{ ...data, id: crypto.randomUUID() }, ...old]);
            }
         } else {
            if (apiMode !== 'connected') {
               throw new Error('A API não está conectada. A tarefa não foi salva.');
            }
            if (isEdit) await tasksApi.update(modal.id, data);
            else await tasksApi.create(data);
            await reloadTasks();
         }

         setModal(null);
         setNotice(isEdit ? 'Tarefa atualizada.' : 'Tarefa criada.');
      } catch (err) {
         setNotice(`Não foi possível salvar: ${err.message}`);
      }
   }

   async function toggleTask(task) {
      const next = task.status === 'Concluída' ? 'Pendente' : 'Concluída';

      try {
         if (user.isDemo) {
            setTasks(old => old.map(item =>
               item.id === task.id ? { ...item, status: next } : item
            ));
         } else {
            if (apiMode !== 'connected') throw new Error('A API não está conectada.');
            await tasksApi.update(task.id, { ...task, status: next });
            await reloadTasks();
         }
      } catch (err) {
         setNotice(`Erro ao atualizar: ${err.message}`);
      }
   }

   async function deleteTask(task) {
      if (!window.confirm(`Excluir "${task.title}"?`)) return;

      try {
         if (user.isDemo) {
            setTasks(old => old.filter(item => item.id !== task.id));
         } else {
            if (apiMode !== 'connected') throw new Error('A API não está conectada.');
            await tasksApi.remove(task.id);
            await reloadTasks();
         }
         setNotice('Tarefa excluída.');
      } catch (err) {
         setNotice(`Erro ao excluir: ${err.message}`);
      }
   }


   async function handleLogout() {
    try { if (!user.isDemo) await logout(); } catch {}
    setUser(null);
    setTasks([]);
    setApiMode('loading');
  }

   if (user === undefined) return <div className="loading-screen"><div className="brand-mark"><Banana/></div><span>Preparando seu espaço...</span></div>;

   if (!user) return <AuthScreen onAuthenticated={setUser}/>;



   return <div className="app-shell">

      <Sidebar active={active} onNavigate={setActive} onLogout={handleLogout} user={user}/>

      <main className="main-content">

         <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{active === 'overview' ? 'Visão geral' : active === 'tasks' ? 'Minhas tarefas' : active === 'calendar' ? 'Calendário' : active === 'reports' ? 'Relatórios' : 'Configurações'}</strong></div><div className="top-actions"><div className="search-box"><Search size={17}/><input placeholder="Buscar tarefas..." value={search} onChange={e => setSearch(e.target.value)}/><kbd>⌘ K</kbd></div><button className="icon-button notification"><Bell size={19}/><i/></button><div className="top-avatar">🍌</div><ChevronDown size={15} className="muted-icon"/></div></header>

         <div className="page-wrap">

            <section className="welcome-row"><div><span className="eyebrow">QUINTA-FEIRA, 26 DE NOVEMBRO DE 2026</span><h1>Bom dia! <span className="wave">✦</span></h1><p>Vamos fazer hoje valer a pena?</p></div><button className="button-primary" onClick={() => setModal({})}><Plus size={18}/> Nova tarefa</button></section>

            {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}>Fechar</button></div>}

            {active === 'overview' && <>

            <section className="stats-grid">

               <div className="stat-card"><div className="stat-top"><span>Tarefas totais</span><span className="stat-icon yellow"><ListTodoIcon/></span></div><strong>{tasks.length.toString().padStart(2,'0')}</strong><small><span className="trend"><ArrowUpRight size={14}/> Seu espaço de trabalho</span></small></div>

               <div className="stat-card"><div className="stat-top"><span>Concluídas</span><span className="stat-icon green"><Check size={18}/></span></div><strong>{completed.toString().padStart(2,'0')}</strong><small>Finalizadas até agora</small></div>

               <div className="stat-card"><div className="stat-top"><span>Em andamento</span><span className="stat-icon blue"><Clock3 size={18}/></span></div><strong>{inProgress.toString().padStart(2,'0')}</strong><small>Em foco neste momento</small></div>

               <div className="stat-card"><div className="stat-top"><span>Pendentes</span><span className="stat-icon peach"><Circle size={18}/></span></div><strong>{pending.toString().padStart(2,'0')}</strong><small>Aguardando sua atenção</small></div>

            </section>

            <section className="content-grid">

               <div className="panel tasks-panel"><div className="panel-heading"><div><span className="eyebrow">MANTENHA O RITMO</span><h2>Suas tarefas <span className="tiny-banana">🍌</span></h2></div><button className="text-button" onClick={() => setActive('tasks')}>Ver todas <ArrowUpRight size={15}/></button></div>

                  <div className="task-toolbar"><div className="filter-tabs">{['Todas','Pendente','Em andamento','Concluída'].map(f => <button key={f} className={filter === f ? 'selected' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div><button className="filter-button"><Filter size={15}/> Filtrar</button></div>

                  <div className="task-list">{filtered.length ? filtered.map(task => <article className="task-row" key={task.id}><button className={`task-check ${task.status === 'Concluída' ? 'checked' : ''}`} onClick={() => toggleTask(task)} title="Alterar conclusão">{task.status === 'Concluída' && <Check size={14}/>}</button><div className="task-info"><strong className={task.status === 'Concluída' ? 'done' : ''}>{task.title}</strong><span>{task.description || 'Sem descrição'}</span></div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><span className="task-date"><CalendarDays size={14}/>{formatDate(task.dueDate)}</span><div className="task-menu"><button className="icon-button" onClick={() => setModal(task)} title="Editar"><MoreHorizontal size={18}/></button><div className="task-menu-pop"><button onClick={() => setModal(task)}>Editar</button><button onClick={() => deleteTask(task)}>Excluir</button></div></div></article>) : <div className="empty-state"><div>🍌</div><strong>Nenhuma tarefa por aqui</strong><span>Que tal adicionar uma nova tarefa?</span><button className="button-primary" onClick={() => setModal({})}><Plus size={16}/> Criar tarefa</button></div>}</div>

                  <div className="panel-footer"><span>Mostrando {filtered.length} de {tasks.length} tarefas</span><button onClick={() => { setFilter('Todas'); setSearch(''); }}><RefreshCw size={13}/> Limpar filtros</button></div>

               </div>

               <div className="right-column">

                  <div className="panel progress-panel"><div className="panel-heading"><div><span className="eyebrow">SEU DESEMPENHO</span><h2>Progresso</h2></div><span className="period-pill">Esta semana <ChevronDown size={13}/></span></div><div className="progress-content"><div className="progress-ring" style={{'--progress': `${progress}%`}}><div><strong>{progress}%</strong><span>concluído</span></div></div><div className="progress-legend"><span><i className="dot done-dot"/>Concluídas <b>{completed}</b></span><span><i className="dot doing-dot"/>Em andamento <b>{inProgress}</b></span><span><i className="dot pending-dot"/>Pendentes <b>{pending}</b></span></div></div><div className="progress-message"><Sparkles size={16}/> Continue assim! Cada tarefa concluída é um avanço.</div></div>

                  <div className="tip-card"><div className="tip-top"><span className="tip-icon"><Banana size={19}/></span><span className="eyebrow">DICA DO DIA</span></div><h3>Feito é melhor que perfeito.</h3><p>Divida tarefas grandes em pequenos passos. O progresso acontece um pouco de cada vez.</p><span className="tip-decoration">🍌</span></div>

                  <div className="connection-card"><span className={`connection-dot ${apiMode}`}/><div><strong>{apiMode === 'connected' ? 'API conectada' : apiMode === 'error' ? 'Falha na API' : apiMode === 'loading' ? 'Conectando à API' : 'Modo demonstração'}</strong><span>{apiMode === 'connected' ? 'Dados sincronizados com AWS' : apiMode === 'error' ? 'Verifique URL, CORS, Lambda e DynamoDB' : apiMode === 'loading' ? 'Carregando suas tarefas...' : 'Dados locais de demonstração'}</span></div></div>

               </div>

            </section>

            </>}

            {active === 'tasks' && <TasksPage tasks={filtered} onToggle={toggleTask} onEdit={task => setModal(task)} onDelete={deleteTask}/>}

            {active === 'calendar' && <CalendarPage tasks={tasks}/>}

            {active === 'reports' && <ReportsPage tasks={tasks} completed={completed} pending={pending} inProgress={inProgress} progress={progress}/>}

            {active === 'settings' && <SettingsPage user={user} apiMode={apiMode}/>}

            <footer className="page-footer">BANANA TASKS <span>·</span> UM DIA DE CADA VEZ <span className="footer-banana">🍌</span></footer>

         </div>

      </main>

      {modal && <TaskModal initial={modal.id ? modal : null} onClose={() => setModal(null)} onSave={saveTask}/>}

   </div>;

}



function ListTodoIcon() { return <span style={{fontSize:18}}>▤</span>; }



function TasksPage({ tasks, onToggle, onEdit, onDelete }) {

   return <section className="panel tasks-panel subpage-panel">

      <div className="panel-heading"><div><span className="eyebrow">ORGANIZE SUA ROTINA</span><h2>Minhas tarefas 🍌</h2><p className="subpage-description">Acompanhe, atualize e organize todas as suas atividades.</p></div></div>

      <div className="task-list">{tasks.length ? tasks.map(task => <article className="task-row" key={task.id}>

         <button className={`task-check ${task.status === 'Concluída' ? 'checked' : ''}`} onClick={() => onToggle(task)} title="Alterar conclusão">{task.status === 'Concluída' && <Check size={14}/>}</button>

         <div className="task-info"><strong className={task.status === 'Concluída' ? 'done' : ''}>{task.title}</strong><span>{task.description || 'Sem descrição'}</span><small className="task-status-label">{task.status}</small></div>

         <span className={`priority ${(task.priority || 'Média').toLowerCase()}`}>{task.priority || 'Média'}</span>

         <span className="task-date"><CalendarDays size={14}/>{formatDate(task.dueDate)}</span>

         <div className="task-menu"><button className="icon-button" onClick={() => onEdit(task)} title="Editar"><MoreHorizontal size={18}/></button><div className="task-menu-pop"><button onClick={() => onEdit(task)}>Editar</button><button onClick={() => onDelete(task)}>Excluir</button></div></div>

      </article>) : <div className="empty-state"><div>🍌</div><strong>Nenhuma tarefa encontrada</strong><span>Experimente limpar a pesquisa ou criar uma tarefa.</span></div>}</div>

      <div className="panel-footer"><span>{tasks.length} tarefa(s) encontradas</span></div>

   </section>;

}



function CalendarPage({ tasks }) {

   const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate() - d.getDay() + i); return d; });

   const key = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

   return <section className="panel subpage-panel"><div className="panel-heading"><div><span className="eyebrow">VISÃO DA SEMANA</span><h2>Calendário 📅</h2><p className="subpage-description">Veja suas tarefas organizadas por prazo.</p></div></div>

      <div className="calendar-grid">{days.map(day => { const dayTasks = tasks.filter(t => t.dueDate === key(day)); return <div className="calendar-day" key={key(day)}><span>{day.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}</span><strong>{day.getDate()}</strong><div className="calendar-day-tasks">{dayTasks.length ? dayTasks.map(t => <div className={`calendar-task ${t.status === 'Concluída' ? 'calendar-done' : ''}`} key={t.id} title={t.title}>{t.title}</div>) : <small>Sem tarefas</small>}</div></div>; })}</div>

      <div className="calendar-upcoming"><h3>Próximos prazos</h3>{tasks.filter(t => t.dueDate && t.status !== 'Concluída').sort((a,b) => a.dueDate.localeCompare(b.dueDate)).map(t => <div className="upcoming-row" key={t.id}><CalendarDays size={16}/><span>{t.title}</span><strong>{formatDate(t.dueDate)}</strong></div>)}{!tasks.some(t => t.dueDate && t.status !== 'Concluída') && <p className="subpage-description">Nenhum prazo pendente no momento.</p>}</div>

   </section>;

}



function ReportsPage({ tasks, completed, pending, inProgress, progress }) {

   return <><section className="stats-grid"><div className="stat-card"><span>Tarefas totais</span><strong>{tasks.length.toString().padStart(2,'0')}</strong><small>Atividades cadastradas</small></div><div className="stat-card"><span>Concluídas</span><strong>{completed.toString().padStart(2,'0')}</strong><small>Finalizadas</small></div><div className="stat-card"><span>Em andamento</span><strong>{inProgress.toString().padStart(2,'0')}</strong><small>Em execução</small></div><div className="stat-card"><span>Pendentes</span><strong>{pending.toString().padStart(2,'0')}</strong><small>Aguardando início</small></div></section>

      <section className="panel subpage-panel report-panel"><span className="eyebrow">SEU DESEMPENHO</span><h2>Relatórios</h2><p className="subpage-description">Resumo do andamento das suas tarefas.</p><div className="report-progress"><div className="report-progress-heading"><strong>Taxa de conclusão</strong><strong>{progress}%</strong></div><div className="report-track"><span style={{width:`${progress}%`}}/></div></div><div className="report-breakdown"><div><i className="dot done-dot"/> Concluídas <strong>{completed}</strong></div><div><i className="dot doing-dot"/> Em andamento <strong>{inProgress}</strong></div><div><i className="dot pending-dot"/> Pendentes <strong>{pending}</strong></div></div></section></>;

}



function SettingsPage({ user, apiMode }) {

   return <section className="panel subpage-panel settings-panel"><div className="panel-heading"><div><span className="eyebrow">PREFERÊNCIAS</span><h2>Configurações ⚙️</h2><p className="subpage-description">Informações da sua conta e do ambiente atual.</p></div></div>

      <div className="settings-section"><h3>Perfil</h3><div className="settings-row"><span>Usuário</span><strong>{user?.isDemo ? 'Sessão de demonstração' : 'Conta autenticada'}</strong></div><div className="settings-row"><span>Tipo de acesso</span><strong>{user?.isDemo ? 'Demonstração' : 'Conta autenticada'}</strong></div></div>

      <div className="settings-section"><h3>Conexão</h3><div className="settings-row"><span>Serviço de tarefas</span><strong>{apiMode === 'connected' ? 'API AWS conectada' : apiMode === 'error' ? 'Erro de conexão' : apiMode === 'loading' ? 'Conectando...' : 'Modo demonstração'}</strong></div><p className="subpage-description">A integração com Cognito, API Gateway, Lambda e DynamoDB pode ser configurada nas variáveis de ambiente do projeto.</p></div>

   </section>;

}
