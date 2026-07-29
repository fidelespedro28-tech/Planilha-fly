import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
});

export const metadata: Metadata = {
  title: {
    default: 'Crazy Style Workspace - Seu Notion Pessoal Completo',
    template: '%s | Crazy Style Workspace'
  },
  description:
    'Organize agendas, finanças, reuniões, anotações e rotinas em um só lugar. Sistema Notion-like ultra-rápido com o princípio Crazy Style: poucos cliques.',
  keywords: ['notion clone', 'agenda', 'organizacao', 'financeiro', 'reunioes', 'crazy style', 'rotinas'],
  authors: [{ name: 'Crazy Style' }],
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Crazy Style Workspace - Notion Pessoal',
    description: 'Sistema completo de organização pessoal, faturamento e agenda em 1-clique.',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Crazy Style Workspace',
    description: 'Sistema completo de organização pessoal em 1-clique.'
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} light`}>
      <body className="antialiased min-h-screen bg-notion-bg dark:bg-notion-darkBg text-notion-text dark:text-notion-textDark font-sans">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
