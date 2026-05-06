import LayoutClient from "./components/LayoutClient";
import ThemeRegistry from "./components/ThemeRegistry";
import "./globals.css";

export const metadata = {
  title: "LyricsFlow — Aprenda idiomas com música",
  description:
    "Sistema de aprendizado de idiomas personalizado baseado em música e comportamento do usuário.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <body>
        <ThemeRegistry>
          <LayoutClient>{children}</LayoutClient>
        </ThemeRegistry>
      </body>
    </html>
  );
}
