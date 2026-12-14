// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Star, BookOpen, Camera, Plus, BookPlus, Sparkles } from 'lucide-react';
import { Book } from '../types';
import { CATEGORIES, getCategoryColor } from '../data/mockData';
import { useTheme } from '../context/ThemeContext';
import { matchesIndexedBook } from '../utils/searchIndex';
import { EditorialBookCard } from './EditorialBookCard';
import { Button } from '@/components/ui/button';

interface BookCatalogProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenRegisterBook?: () => void;
  onOpenSuggestions?: () => void;
  onOpenDica?: () => void;
}

export const BookCatalog: React.FC<BookCatalogProps> = ({
  books,
  onSelectBook,
  searchQuery,
  setSearchQuery,
  onOpenRegisterBook,
  onOpenSuggestions,
  onOpenDica,
}) => {
  const { isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedStatus, setSelectedStatus] = useState<string>('todos');
  const [sortBy, setSortBy] = useState<'title' | 'rating' | 'year'>('title');
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Filter books based on search, category, status and sorting
  const filteredBooks = useMemo(() => {
    return books
      .filter((book) => {
        const matchesQuery = matchesIndexedBook(book, searchQuery);

        const matchesCategory =
          selectedCategory === 'Todos' || book.category.toLowerCase() === selectedCategory.toLowerCase();

        const matchesStatus =
          selectedStatus === 'todos' || book.status === selectedStatus;

        return matchesQuery && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' });
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'year') return b.year - a.year;
        return 0;
      });
  }, [books, searchQuery, selectedCategory, selectedStatus, sortBy]);

  return (
    <section className="editorial-catalog py-10 lg:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-editorial-line pb-7"><p className="mb-2 text-xs uppercase text-editorial-muted">Biblioteca Maria Quitéria</p><h1 className="font-editorial text-3xl sm:text-4xl">Catálogo de Livros</h1><p className="mt-3 text-sm text-editorial-muted">Explore todos os títulos e novidades da Biblioteca Maria Quitéria</p></div>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-[1_1_280px]"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-editorial-muted" /><input id="catalog-search-input" aria-label="Buscar livros" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar por título, autor ou palavra-chave..." className="h-12 w-full rounded-md border border-editorial-line bg-editorial-paper pl-11 pr-16 text-sm text-editorial-ink outline-none focus:border-editorial-accent" />{searchQuery && <Button variant="ghost" size="sm" className="editorial-icon absolute right-1 top-2 text-xs" onClick={() => setSearchQuery('')}>Limpar</Button>}</div>
          {onOpenDica && <Button id="btn-dica-quiteria" variant="ghost" className="editorial-icon" onClick={onOpenDica}><Sparkles />Dica da Quitéria</Button>}
          <Button id="btn-catalog-filters" variant="ghost" className="editorial-icon border border-editorial-line" aria-expanded={showFiltersModal} onClick={() => setShowFiltersModal(!showFiltersModal)}><SlidersHorizontal />Filtros</Button>
          {onOpenRegisterBook && <Button id="btn-catalog-cadastrar-livro-bar" className="editorial-action" title="Cadastrar novo livro com foto da capa" onClick={onOpenRegisterBook}><BookPlus /><span>Cadastrar Livro</span></Button>}
        </div>
        {showFiltersModal && <div className="mb-5 grid gap-5 border-y border-editorial-line py-5 sm:grid-cols-2">
          <div><p className="mb-2 text-xs text-editorial-muted">Status de disponibilidade</p><div className="flex flex-wrap gap-2">{[{ id: 'todos', label: 'Todos' }, { id: 'disponivel', label: 'Disponíveis' }, { id: 'reservado', label: 'Reservados' }, { id: 'em_andamento', label: 'Em andamento' }].map((status) => <Button key={status.id} size="sm" variant="ghost" className={selectedStatus === status.id ? 'editorial-action' : 'editorial-icon'} aria-pressed={selectedStatus === status.id} onClick={() => setSelectedStatus(status.id)}>{status.label}</Button>)}</div></div>
          <div><p className="mb-2 text-xs text-editorial-muted">Ordenar por</p><div className="flex flex-wrap gap-2">{[{ id: 'title', label: 'Ordem alfabética (A-Z)' }, { id: 'rating', label: 'Melhor avaliados' }, { id: 'year', label: 'Ano de publicação' }].map((sort) => <Button key={sort.id} size="sm" variant="ghost" className={sortBy === sort.id ? 'editorial-action' : 'editorial-icon'} aria-pressed={sortBy === sort.id} onClick={() => setSortBy(sort.id as 'title' | 'rating' | 'year')}>{sort.label}</Button>)}</div></div>
          <Button variant="ghost" className="editorial-icon justify-self-start text-xs underline" onClick={() => { setSelectedStatus('todos'); setSortBy('title'); setSelectedCategory('Todos'); setSearchQuery(''); }}>Resetar todos os filtros</Button>
        </div>}
        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-editorial-line pb-4">{CATEGORIES.map((category) => <Button key={category} id={`filter-cat-${category.toLowerCase().replace(/\s+/g, '-')}`} variant="ghost" size="sm" className={selectedCategory === category ? 'editorial-action shrink-0' : 'editorial-icon shrink-0'} aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>{category}</Button>)}</div>
        {filteredBooks.length === 0 ? <div className="py-14 text-center"><BookOpen className="mx-auto mb-4 h-10 w-10 text-editorial-muted" /><h2 className="font-editorial text-2xl">Nenhum livro encontrado</h2><p className="my-4 text-sm text-editorial-muted">Não encontramos livros para o termo buscado ou filtro selecionado.</p><Button className="editorial-action" onClick={() => { setSearchQuery(''); setSelectedCategory('Todos'); setSelectedStatus('todos'); }}>Limpar filtros</Button></div> : <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4">{filteredBooks.map((book) => <EditorialBookCard key={book.id} book={book} onSelect={onSelectBook} id={`catalog-book-${book.id}`} />)}</div>}
      </div>
    </section>
  );
};
