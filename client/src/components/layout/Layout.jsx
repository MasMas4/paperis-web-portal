import { Header } from './Header';
import { Footer } from './Footer';

export function Layout({ children }) {
  return (
    <div className="app-shell">
      <div className="ambient-backdrop" aria-hidden="true" />
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
