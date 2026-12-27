import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig';
import './PrivacyPage.css';

const PRIVACY_STEPS = [
  {
    step: '01',
    title: 'Хранение только на iPad',
    text: `Все заметки, бесконечные листы, страницы A4, фото и сканы записываются в локальное хранилище ${APP_CONFIG.name} внутри вашего iPad.`,
  },
  {
    step: '02',
    title: 'Защита Face ID / Touch ID',
    text: 'Вход в приложение и доступ к закрытым папкам защищаются биометрией средствами iPadOS.',
  },
  {
    step: '03',
    title: 'Экспорт в PDF и перенос файлов',
    text: 'Вы в любой момент можете скачать заметки в формате PDF на другое устройство или загрузить свои файлы и шаблоны обратно на планшет.',
  },
];

export function PrivacyPage() {
  return (
    <div className="privacy-page">
      <section className="page-section">
        <div className="container">
          <div className="privacy-hero glass-panel">
            <span className="section-eyebrow">Приватность и принцип работы</span>
            <h1 className="section-title">Почему {APP_CONFIG.name} не нужен интернет</h1>
            <p className="section-subtitle">
              Большинство приложений отправляют рукописные заметки на внешние серверы для
              распознавания и поиска. В {APP_CONFIG.name} весь цикл выполняется прямо на вашем
              устройстве.
            </p>
          </div>

          <div className="privacy-steps-grid">
            {PRIVACY_STEPS.map((item) => (
              <article key={item.step} className="privacy-step-card glass-panel">
                <span className="privacy-step-num">{item.step}</span>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
              </article>
            ))}
          </div>

          <div className="privacy-cta glass-panel">
            <div>
              <h2>Проверьте работу без сети в симуляторе iPad</h2>
              <p>Переключите «Режим в самолёте» на странице возможностей.</p>
            </div>
            <Link to="/features" className="btn-capsule">
              <span>Открыть возможности</span>
              <span className="btn-capsule__circle" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
