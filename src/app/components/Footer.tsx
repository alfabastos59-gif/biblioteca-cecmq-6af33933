import React from 'react';
import { ArrowUpRight, MapPin, Film } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import type { ActiveTab } from '../types';

interface FooterProps { setActiveTab: (tab: ActiveTab) => void; onOpenDesignSystem: () => void; onOpenOpeningVideo?: () => void; }
export const Footer: React.FC<FooterProps> = ({ setActiveTab, onOpenOpeningVideo }) => {
  const navigation: { tab: ActiveTab; label: string }[] = [{ tab: 'inicio', label: 'Página inicial' }, { tab: 'catalogo', label: 'Catálogo completo' }, { tab: 'ranking', label: 'Ranking & mais lidos' }, { tab: 'emprestimos', label: 'Empréstimos' }, { tab: 'sugestoes', label: 'Sugerir livro' }];
  const modules: { tab: ActiveTab; label: string }[] = [{ tab: 'admin', label: 'Painel administrativo' }, { tab: 'relatorios', label: 'Relatórios e estatísticas' }, { tab: 'mobile_view', label: 'Visualização smartphone' }, { tab: 'missao_quiterio', label: 'Missão Quitério' }];
  return <footer className="editorial-footer pt-12 pb-24 sm:pb-8">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 border-b editorial-footer-rule pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-3 text-xs uppercase">Biblioteca Maria Quitéria</p><p className="font-editorial text-3xl leading-tight sm:text-4xl">Histórias que ficam.<br /><span className="italic">Conhecimento que transforma.</span></p></div>
        <Button onClick={() => setActiveTab('catalogo')} variant="ghost" className="editorial-footer-link shrink-0 gap-3 self-start sm:self-auto">Explorar o acervo<ArrowUpRight /></Button>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-9 py-10 lg:grid-cols-4">
        <div className="col-span-2 lg:col-span-1"><img src="/assets/aistudio/LOGO_transparent.png" alt="Colégio Maria Quitéria" loading="lazy" className="mb-4 h-14 w-14 object-contain" /><p className="max-w-xs text-sm leading-relaxed opacity-75">Acervo literário, empréstimos e incentivo à leitura. Uma biblioteca feita para nossa comunidade.</p></div>
        <div><h2 className="mb-3 text-xs font-semibold uppercase">Navegação</h2><ul>{navigation.map(({ tab, label }) => <li key={tab}><Button variant="ghost" className="editorial-footer-link text-xs" onClick={() => setActiveTab(tab)}>{label}</Button></li>)}<li><Button asChild variant="ghost" className="editorial-footer-link text-xs"><Link to="/autores">Banco de Autores<ArrowUpRight /></Link></Button></li></ul></div>
        <div><h2 className="mb-3 text-xs font-semibold uppercase">A biblioteca</h2><ul>{modules.map(({ tab, label }) => <li key={tab}><Button variant="ghost" className="editorial-footer-link text-xs" onClick={() => setActiveTab(tab)}>{label}</Button></li>)}{onOpenOpeningVideo && <li><Button variant="ghost" className="editorial-footer-link text-xs" onClick={onOpenOpeningVideo}><Film />Vídeo de abertura</Button></li>}</ul></div>
        <div className="col-span-2 lg:col-span-1"><h2 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase"><MapPin className="h-4 w-4" />Nossa escola</h2><p className="text-sm leading-relaxed opacity-75">Colégio Estadual do Campo Maria Quitéria<br /><span className="mt-3 block text-xs">Estrada de São José s/n<br />Distrito de Maria Quitéria</span></p></div>
      </div>
      <div className="flex flex-col gap-3 border-t editorial-footer-rule pt-6 text-[11px] opacity-65 sm:flex-row sm:justify-between"><span>© 2026 Biblioteca Maria Quitéria. Todos os direitos reservados.</span><span>Colégio Estadual do Campo Maria Quitéria</span></div>
    </div>
  </footer>;
};
