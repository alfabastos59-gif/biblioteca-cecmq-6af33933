import { useState } from 'react';
import { ArrowUpRight, BookOpen, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Book } from '../types';

export function EditorialBookCard({ book, onSelect, id }: { book: Book; onSelect: (book: Book) => void; id: string }) {
  const [failedCover, setFailedCover] = useState<string | null>(null);
  const status = book.status === 'disponivel' ? 'Disponível' : book.status === 'reservado' ? 'Reservado' : 'Em andamento';
  return (
    <Button id={id} variant="ghost" className="editorial-book" onClick={() => onSelect(book)} aria-label={`Ver detalhes de ${book.title}`}>
      <span className="editorial-book-stage">
        {book.cover && failedCover !== book.cover ? (
          <img src={book.cover} alt={book.title} loading="lazy" onError={() => setFailedCover(book.cover)} className="editorial-book-cover" />
        ) : (
          <span className="editorial-book-fallback"><BookOpen aria-hidden="true" /><span>{book.title}</span><small>{book.author}</small></span>
        )}
        <span className="editorial-book-arrow"><ArrowUpRight aria-hidden="true" /></span>
      </span>
      <span className="editorial-book-meta"><span className="editorial-book-status" data-available={book.status === 'disponivel'}>{status}</span><span className="editorial-book-rating"><Star aria-hidden="true" />{book.rating}</span></span>
      <span className="editorial-book-title">{book.title}</span>
      <span className="editorial-book-author">{book.author}</span>
    </Button>
  );
}