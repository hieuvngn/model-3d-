import './globals.css';

export const metadata = {
  title: 'Wenji · Game Launcher',
  description: 'Launcher tĩnh; chỉ tải Three.js và model khi mở game.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
