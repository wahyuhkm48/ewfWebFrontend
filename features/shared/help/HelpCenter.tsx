"use client";

import "./help.css";
import { useState } from "react";
import { Search } from "lucide-react";
import type { HelpContent } from "./types";

export default function HelpCenter({ content }: Readonly<{ content: HelpContent }>) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [openId, setOpenId] = useState("");

  const q = query.trim().toLowerCase();
  const match = (...texts: string[]) => texts.join(" ").toLowerCase().includes(q);
  const categories = [...new Set(content.articles.map((a) => a.category))];
  const articles = content.articles.filter(
    (a) => (!category || a.category === category) && match(a.title, a.summary, a.category, ...a.steps),
  );
  const faqs = content.faqs.filter((f) => match(f.q, f.a));
  const article = content.articles.find((a) => a.id === openId);

  if (article) {
    const related = content.articles.filter((a) => a.category === article.category && a.id !== article.id);
    return (
      <article className="shell-page hc hc-read">
        <nav aria-label="Breadcrumb">
          <button type="button" className="hc-link" onClick={() => setOpenId("")}>{content.title}</button> / {article.category}
        </nav>
        <h1>{article.title}</h1>
        <p>{article.summary}</p>
        <ol>{article.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        {related.map((r) => (
          <p key={r.id}>Terkait: <button type="button" className="hc-link" onClick={() => setOpenId(r.id)}>{r.title}</button></p>
        ))}
        <button type="button" className="lw-btn ghost" onClick={() => setOpenId("")}>Kembali ke bantuan</button>
      </article>
    );
  }

  return (
    <section className="shell-page hc">
      <div className="lw-head">
        <div>
          <h1>{content.title}</h1>
          <p>{content.description}</p>
        </div>
      </div>

      <div className="lw-search">
        <Search size={16} />
        <input className="lw-input" type="search" aria-label="Cari panduan" placeholder="Cari panduan…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="hc-tabs" role="group" aria-label="Kategori">
        {["", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}>{c || "Semua"}</button>
        ))}
      </div>

      <div className="lw-panel">
        {articles.map((a) => (
          <button key={a.id} type="button" className="hc-row" onClick={() => setOpenId(a.id)}>
            <strong>{a.title}</strong>
            <span>{a.category}. {a.summary}</span>
          </button>
        ))}
        {articles.length === 0 && <div className="lw-empty">Panduan tidak ditemukan. Coba kata lain.</div>}
      </div>

      {faqs.length > 0 && <h2>Pertanyaan umum</h2>}
      {faqs.map((f) => (
        <details key={f.q} className="hc-faq">
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}

      <p className="hc-contact">
        Masih ada kendala? <a className="hc-link" href={content.contact.href} target="_blank" rel="noopener noreferrer">{content.contact.label}</a>
      </p>
    </section>
  );
}