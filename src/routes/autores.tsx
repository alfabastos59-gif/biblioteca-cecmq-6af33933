import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";

const App = lazy(() => import("../App"));

export const Route = createFileRoute("/autores")({
  head: () => ({
    meta: [
      { title: "Autores — Biblioteca Maria Quitéria" },
      { name: "description", content: "Sistema de gerenciamento da Biblioteca Maria Quitéria: autores, catálogo de livros, empréstimos e portal do leitor." },
      { property: "og:title", content: "Autores — Biblioteca Maria Quitéria" },
      { property: "og:description", content: "Catálogo de livros, autores, empréstimos e portal do leitor." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: () => (
    <ClientOnly fallback={null}>
      <Suspense fallback={null}><App /></Suspense>
    </ClientOnly>
  ),
});
