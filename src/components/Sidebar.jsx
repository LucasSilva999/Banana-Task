import { LayoutDashboard, ListTodo, CalendarDays, ChartNoAxesCombined, Settings, LogOut, Banana } from 'lucide-react';
import React from 'react';
const links = [
  { label: 'Visão geral', icon: LayoutDashboard, key: 'overview' },
  { label: 'Minhas tarefas', icon: ListTodo, key: 'tasks' },
  { label: 'Calendário', icon: CalendarDays, key: 'calendar' },
  { label: 'Relatórios', icon: ChartNoAxesCombined, key: 'reports' }
];

export default function Sidebar({ active, onNavigate, onLogout, user }) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark"><Banana size={24} /></span><span>banana<span className="brand-light">tasks</span><small>ORGANIZE COM LEVEZA</small></span></div>
    <div className="workspace-label">WORKSPACE</div>
    <nav>{links.map(item => <button key={item.key} className={`nav-link ${active === item.key ? 'active' : ''}`} onClick={() => onNavigate(item.key)}><item.icon size={18}/>{item.label}{item.key === 'tasks' && <span className="nav-count">8</span>}</button>)}</nav>
    <div className="sidebar-bottom">
      <button className="nav-link" onClick={() => onNavigate('settings')}><Settings size={18}/>Configurações</button>
      <div className="profile-card"><div className="avatar">{(user?.username || 'PL').slice(0,2).toUpperCase()}</div><div className="profile-meta"><strong>{user?.username || 'Pedro Lucas'}</strong><span>Plano pessoal</span></div><button className="icon-button logout" title="Sair" onClick={onLogout}><LogOut size={17}/></button></div>
    </div>
  </aside>;
}
