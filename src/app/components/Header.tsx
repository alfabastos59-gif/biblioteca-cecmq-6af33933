import React from 'react';
import { Menu, X, User, LogOut, Shield, Film, ExternalLink, BookOpen, Cat, Trophy, ArrowUpRight } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import type { ActiveTab, UserSession, Book, Loan, Student, Suggestion, AdminUser, AuditLog } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenDesignSystem: () => void;
  onOpenNewLoan?: () => void;
  onOpenNewSuggestion?: () => void;
  onOpenRegisterBook?: () => void;
  onOpenOpeningVideo?: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  session: UserSession;
  onOpenLogin: (mode?: 'student' | 'admin', featureName?: string) => void;
  onLogout: () => void;
  cloudSyncStatus?: 'connecting' | 'synced' | 'syncing' | 'offline';
  lastSyncTime?: Date | null;
  books?: Book[];
  loans?: Loan[];
  students?: Student[];
  suggestions?: Suggestion[];
  adminUsers?: AdminUser[];
  auditLogs?: AuditLog[];
  onManualSyncTrigger?: () => Promise<void>;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, session, onOpenLogin, onLogout, onOpenOpeningVideo }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const go = (tab: ActiveTab) => { setActiveTab(tab); setMobileMenuOpen(false); };
  const links: { tab: ActiveTab; label: string; icon?: typeof BookOpen }[] = [
    { tab: 'inicio', label: 'Início' }, { tab: 'catalogo', label: 'Catálogo', icon: BookOpen },
    { tab: 'ranking', label: 'Ranking', icon: Trophy }, { tab: 'missao_quiterio', label: 'Missão Quitério', icon: Cat },
    { tab: 'sugestoes', label: 'Sugestões' }, { tab: 'sobre', label: 'Sobre' },
    ...(session.role === 'student' ? [{ tab: 'meu_historico' as const, label: 'Meu Histórico' }] : []),
  ];
  const account = <div className="flex items-center gap-2">
    {session.role === 'admin' ? <Button id="btn-header-go-admin" className="editorial-action" onClick={() => go('admin')}><Shield />Painel ADM</Button>
      : session.role === 'student' && session.student ? <Button variant="ghost" className="editorial-icon max-w-48" onClick={() => go('meu_historico')}><User /><span className="truncate">{session.student.name.split(' ')[0]}</span></Button>
      : <Button id="btn-acessar-header" className="editorial-action" onClick={() => { onOpenLogin('student'); setMobileMenuOpen(false); }}><User />Entrar / Acessar</Button>}
    {session.role !== 'guest' && <Button variant="ghost" size="icon" className="editorial-icon" title="Sair da conta" aria-label="Sair da conta" onClick={() => { onLogout(); setMobileMenuOpen(false); }}><LogOut /></Button>}
  </div>;
  return <header className="editorial-header sticky top-0 z-40">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex min-h-20 items-center justify-between gap-4 py-3">
        <Button id="brand-logo" variant="ghost" className="editorial-brand min-w-0" onClick={() => go('inicio')}>
          <img src="/assets/aistudio/LOGO_transparent.png" alt="Colégio Maria Quitéria" className="h-12 w-12 shrink-0 object-contain" />
          <span className="min-w-0"><span className="block text-[10px] font-medium uppercase text-editorial-muted">Colégio Estadual do Campo</span><span className="block font-editorial text-xl leading-tight sm:text-2xl">Biblioteca Maria Quitéria</span></span>
        </Button>
        <div className="hidden lg:flex items-center gap-4">
          <Button asChild variant="ghost" className="editorial-icon text-xs"><a id="btn-header-livros-mec" href="https://meclivros.mec.gov.br/" target="_blank" rel="noopener noreferrer">Livros do MEC<ArrowUpRight /></a></Button>
          {onOpenOpeningVideo && <Button id="btn-header-opening-video" variant="ghost" className="editorial-icon" title="Assistir ao vídeo de abertura" aria-label="Assistir ao vídeo de abertura" onClick={onOpenOpeningVideo}><Film /></Button>}
          {account}
        </div>
        <Button id="btn-mobile-menu" variant="ghost" size="icon" className="editorial-icon shrink-0 lg:hidden" aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileMenuOpen} aria-controls="library-mobile-menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>{mobileMenuOpen ? <X /> : <Menu />}</Button>
      </div>
      <nav aria-label="Navegação principal" className="hidden lg:flex items-center border-t border-editorial-line">
        {links.map(({ tab, label, icon: Icon }) => <Button id={`nav-${tab.replace(/_/g, '-')}`} key={tab} variant="ghost" className="editorial-nav" aria-current={activeTab === tab ? 'page' : undefined} onClick={() => go(tab)}>{Icon && <Icon />}{label}</Button>)}
        <Button asChild variant="ghost" className="editorial-nav"><Link id="nav-autores" to="/autores">Autores<ArrowUpRight /></Link></Button>
      </nav>
      {mobileMenuOpen && <div id="library-mobile-menu" className="max-h-[calc(100dvh-90px)] overflow-y-auto border-t border-editorial-line pb-5 lg:hidden" onKeyDown={(e) => { if (e.key === 'Escape') { setMobileMenuOpen(false); document.getElementById('btn-mobile-menu')?.focus(); } }}>
        <nav aria-label="Navegação móvel" className="grid grid-cols-2 py-3">
          {links.map(({ tab, label, icon: Icon }) => <Button key={tab} variant="ghost" className="editorial-nav justify-start text-xs sm:text-sm" aria-current={activeTab === tab ? 'page' : undefined} onClick={() => go(tab)}>{Icon && <Icon />}{label}</Button>)}
          <Button asChild variant="ghost" className="editorial-nav justify-start"><Link to="/autores">Autores<ArrowUpRight /></Link></Button>
          <Button asChild variant="ghost" className="editorial-nav justify-start"><a href="https://meclivros.mec.gov.br/" target="_blank" rel="noopener noreferrer">Livros do MEC<ExternalLink /></a></Button>
          {onOpenOpeningVideo && <Button variant="ghost" className="editorial-nav justify-start" onClick={() => { onOpenOpeningVideo(); setMobileMenuOpen(false); }}><Film />Abertura</Button>}
          {session.role === 'admin' && <Button variant="ghost" className="editorial-nav justify-start" onClick={() => go('relatorios')}>Relatórios</Button>}
        </nav>
        {account}
      </div>}
    </div>
  </header>;
};
