import "./globals.css";

export const metadata = {
  title: "Shanshi ou Seno?",
  description: "Oi mahalão, qual vc gosta mais?",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
