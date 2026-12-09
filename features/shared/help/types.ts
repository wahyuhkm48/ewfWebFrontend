export type Article = {
  id: string;
  category: string;
  title: string;
  summary: string;
  steps: string[];
};

export type Faq = { q: string; a: string };

export type HelpContent = {
  title: string;
  description: string;
  articles: Article[];
  faqs: Faq[];
  contact: { label: string; href: string };
};