import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../../config/appConfig';
import { useAppData } from '../../context/AppDataContext';
import { BrandLogo } from '../BrandLogo';
import './Footer.css';

export function Footer() {
  const { user } = useAppData();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-card surface-card">
          <div className="footer-top">
            <div className="footer-brand">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <BrandLogo size={30} />
                <div className="footer-brand__title">{APP_CONFIG.name}</div>
              </div>
              <p className="footer-brand__slogan">{APP_CONFIG.fullSlogan}</p>
              <p className="footer-brand__meta">
                {APP_CONFIG.platform} · Всё работает на устройстве без интернета
              </p>
            </div>

            <div className="footer-cols">
              <div className="footer-col">
                <div className="footer-col__heading">Продукт</div>
                <Link to="/">Главная</Link>
                <Link to="/features">Возможности</Link>
                <Link to="/privacy">Приватность и принцип работы</Link>
                <Link to="/news">Новости и релизы</Link>
              </div>
              <div className="footer-col">
                <div className="footer-col__heading">Участие и помощь</div>
                <Link to="/preorder">Предзаказ</Link>
                <Link to="/support">FAQ и помощь</Link>
                <Link to="/donate">Донат проекту</Link>
                <Link to="/auth">Вход и регистрация</Link>
              </div>
              <div className="footer-col">
                <div className="footer-col__heading">Кабинет</div>
                {user?.role !== 'admin' && <Link to="/account">Личный кабинет</Link>}
                <Link to="/admin">Админ-панель</Link>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>{APP_CONFIG.footerNote} · {APP_CONFIG.name} ({APP_CONFIG.version})</span>
            <span>Данные остаются на iPad · Экспорт в PDF и свободный перенос</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
