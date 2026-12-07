import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VagaPulse — Job Tracker & Analisador de Currículo",
  description:
    "Gerencie suas candidaturas em Kanban, analise aderência do currículo às vagas e descubra skills mais pedidas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
