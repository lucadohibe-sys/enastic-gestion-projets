import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, ClipboardList, LayoutDashboard, Menu, Plus, Search, Settings2, Shapes, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import Avatar from './Avatar.jsx';

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projets', icon: Shapes },
  { to: '/tasks', label: 'Toutes les tâches', icon: ClipboardList },
  { to: '/board', label: 'Tableau Kanban', icon: Settings2 },
];

export default function WorkspaceLayout({ onNewTask }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { members, tasks } = useSelector((state) => state.workspace);
  const location = useLocation();
  const activeMember = members[0];
  const pageName = navItems.find((item) => item.to === location.pathname)?.label || 'Tableau de bord';
  const openTasks = tasks.filter((task) => task.status !== 'done').length;

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <span className="brand-mark">e</span>
          <span className="brand-name">enastic<span>.</span></span>
          <button className="icon-button sidebar-close" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>
        <button className="workspace-switch">
          <span className="workspace-icon">E</span>
          <span className="workspace-label"><strong>Mon espace</strong><small>Workspace</small></span>
          <ChevronDown size={16} />
        </button>
        <div className="nav-caption">MENU PRINCIPAL</div>
        <nav className="main-nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Toutes les tâches' && <span className="nav-count">{openTasks}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-orb">✦</div>
            <strong>Tout votre travail,<br />au même endroit.</strong>
            <span>Gardez votre équipe alignée.</span>
            <div className="upgrade-dots"><i /><i /><i /></div>
          </div>
          <button className="profile-switch">
            <Avatar member={activeMember} />
            <span><strong>{activeMember?.name || 'Mon compte'}</strong><small>Administrateur</small></span>
            <ChevronDown size={16} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Ouvrir le menu" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <span className="breadcrumb-muted">Espace de travail</span><span className="breadcrumb-sep">/</span><strong>{pageName}</strong>
          </div>
          <div className="topbar-actions">
            <label className="top-search"><Search size={16} /><input placeholder="Rechercher..." aria-label="Rechercher" /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <span className="topbar-divider" />
            <Avatar member={activeMember} />
            <button className="header-new-button" onClick={onNewTask}><Plus size={17} /><span>Nouvelle tâche</span></button>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
