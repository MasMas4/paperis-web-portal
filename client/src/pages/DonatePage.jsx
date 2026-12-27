import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { APP_CONFIG } from '../config/appConfig';
import { useAppData } from '../context/AppDataContext';
import './PortalPages.css';

const PRESET_AMOUNTS = [300, 500, 1000];

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function DonatePage() {
  const { user, addDonation } = useAppData();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [amount, setAmount] = useState(500);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [done, setDone] = useState(false);

  // Состояние формы оплаты
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [payStage, setPayStage] = useState('form'); // 'form' | 'processing' | 'success'
  const [payMethod, setPayMethod] = useState('card'); // 'card' | 'sbp'
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [payError, setPayError] = useState('');
  const [receiptInfo, setReceiptInfo] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!checkoutOpen || payMethod !== 'sbp') return undefined;
    let active = true;
    const qrTarget = `${window.location.origin}/sbp-confirm.jpg`;
    QRCode.toDataURL(qrTarget, {
      width: 176,
      margin: 2,
      color: {
        dark: '#121216',
        light: '#F4F4F6',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [checkoutOpen, payMethod]);

  useEffect(() => {
    if (!checkoutOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && payStage !== 'processing') {
        setCheckoutOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checkoutOpen, payStage]);

  function clearFieldError(key) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      setFieldErrors({});
      setError('Войдите или зарегистрируйтесь, чтобы поддержать проект.');
      return;
    }

    const nextErrors = {};
    const missingLabels = [];

    if (!amount || Number(amount) < 50) {
      nextErrors.amount = true;
      missingLabels.push('сумму (от 50 ₽)');
    }
    if (!name.trim()) {
      nextErrors.name = true;
      missingLabels.push('имя');
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = true;
      missingLabels.push('корректный email');
    }

    if (missingLabels.length > 0) {
      setFieldErrors(nextErrors);
      setError(`Проверьте обязательные поля: ${missingLabels.join(', ')}.`);
      return;
    }

    setFieldErrors({});
    setError('');
    setPayError('');
    setPayStage('form');
    setCheckoutOpen(true);
  }

  function handleConfirmPayment(e) {
    e.preventDefault();
    if (payMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setPayError('Введите 16 цифр номера карты.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setPayError('Укажите срок действия карты в формате ММ/ГГ.');
        return;
      }
      if (cardCvc.replace(/\D/g, '').length < 3) {
        setPayError('Укажите 3 цифры CVC-кода.');
        return;
      }
    }

    setPayError('');
    setPayStage('processing');
    const methodLabel = payMethod === 'sbp' ? 'СБП' : 'Банковская карта';
    const receiptId = `#PPR-${Date.now().toString().slice(-6)}`;

    setTimeout(() => {
      addDonation({
        name,
        email,
        amount,
        comment,
        paymentMethod: methodLabel,
        receiptId,
      });
      setReceiptInfo({
        receiptId,
        amount: Number(amount),
        methodLabel,
        date: new Date().toLocaleDateString('ru-RU'),
      });
      setPayStage('success');
      setDone(true);
      setComment('');
    }, 1050);
  }

  if (user?.role === 'admin') {
    return (
      <section className="page-section">
        <div className="container">
          <div className="portal-card portal-narrow glass-panel" style={{ textAlign: 'center' }}>
            <span className="section-eyebrow">Режим администратора</span>
            <h1 className="section-title">Финансовая поддержка</h1>
            <p className="section-subtitle" style={{ marginInline: 'auto', marginBottom: '24px' }}>
              Вы вошли как администратор. Поддерживать собственный проект не нужно — история всех
              вкладов доступна в админ-панели.
            </p>
            <Link to="/admin" className="btn-capsule">
              <span>Перейти в админ-панель</span>
              <span className="btn-capsule__circle" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="portal-card portal-narrow glass-panel">
          <span className="section-eyebrow">Поддержка развития</span>
          <h1 className="section-title">Поддержать развитие {APP_CONFIG.name}</h1>
          <p className="section-subtitle">
            Мы создаём независимое приложение для iPad без рекламы и платных подписок. Вы можете
            поддержать разработку — вклад сразу отобразится в вашем личном кабинете.
          </p>

          {done && (
            <div className="portal-alert-ok">
              Платёж подтверждён! Поддержка успешно отправлена и отображается в{' '}
              <Link to="/account" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                личном кабинете
              </Link>
              .
            </div>
          )}

          {!user && (
            <div className="portal-alert-err">
              Войдите или зарегистрируйтесь, чтобы поддержать проект.{' '}
              <Link to="/auth" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                Перейти ко входу →
              </Link>
            </div>
          )}

          {error && <div className="portal-alert-err">{error}</div>}

          <form className="portal-form" onSubmit={handleSubmit} noValidate>
            <div className="portal-field">
              <span>
                Сумма (₽)
                {fieldErrors.amount && (
                  <span className="field-error-star" aria-hidden="true">*</span>
                )}
              </span>
              <div className="amount-chips">
                {PRESET_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`amount-chip ${Number(amount) === val ? 'is-active' : ''}`}
                    onClick={() => {
                      setAmount(val);
                      clearFieldError('amount');
                    }}
                  >
                    {val} ₽
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="50"
                className={fieldErrors.amount ? 'is-invalid' : ''}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  clearFieldError('amount');
                }}
              />
            </div>

            <div className="portal-grid-2">
              <label className="portal-field">
                <span>
                  Имя
                  {fieldErrors.name && (
                    <span className="field-error-star" aria-hidden="true">*</span>
                  )}
                </span>
                <input
                  type="text"
                  className={fieldErrors.name ? 'is-invalid' : ''}
                  placeholder="Ваше имя"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                />
              </label>

              <label className="portal-field">
                <span>
                  Email
                  {fieldErrors.email && (
                    <span className="field-error-star" aria-hidden="true">*</span>
                  )}
                </span>
                <input
                  type="email"
                  className={fieldErrors.email ? 'is-invalid' : ''}
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                />
              </label>
            </div>

            <label className="portal-field">
              <span>Комментарий (по желанию)</span>
              <input
                type="text"
                placeholder="Например, на развитие PDF-экспорта"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </label>

            <div>
              <button type="submit" className="btn-capsule">
                <span>Поддержать проект</span>
                <span className="btn-capsule__circle" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {checkoutOpen && (
        <div
          className="pay-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Оплата поддержки"
          onClick={() => {
            if (payStage !== 'processing') setCheckoutOpen(false);
          }}
        >
          <div className="pay-modal glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="pay-modal__head">
              <div>
                <span className="demo-pill">Безопасная оплата · SSL</span>
                <h2>Поддержка {APP_CONFIG.name} · {amount} ₽</h2>
              </div>
              {payStage !== 'processing' && (
                <button
                  type="button"
                  className="pay-modal__close"
                  aria-label="Закрыть окно оплаты"
                  onClick={() => setCheckoutOpen(false)}
                >
                  ×
                </button>
              )}
            </div>

            {payStage === 'form' && (
              <form
                key="stage-form"
                className="portal-form pay-panel-anim"
                onSubmit={handleConfirmPayment}
                noValidate
              >
                <div className="portal-tabs" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className={`portal-tab ${payMethod === 'card' ? 'is-active' : ''}`}
                    onClick={() => {
                      setPayMethod('card');
                      setPayError('');
                    }}
                  >
                    Банковская карта
                  </button>
                  <button
                    type="button"
                    className={`portal-tab ${payMethod === 'sbp' ? 'is-active' : ''}`}
                    onClick={() => {
                      setPayMethod('sbp');
                      setPayError('');
                    }}
                  >
                    СБП по QR-коду
                  </button>
                </div>

                {payError && (
                  <div className="portal-alert-err pay-panel-anim" style={{ marginTop: 0 }}>
                    {payError}
                  </div>
                )}

                {payMethod === 'card' ? (
                  <div key="method-card" className="pay-panel-anim pay-method-fields">
                    <label className="portal-field">
                      <span>Номер карты</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0000 0000 0000 0000"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      />
                    </label>
                    <div className="portal-grid-2">
                      <label className="portal-field">
                        <span>Срок действия</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        />
                      </label>
                      <label className="portal-field">
                        <span>CVC</span>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={3}
                          placeholder="123"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div key="method-sbp" className="pay-qr-box pay-panel-anim">
                    {qrDataUrl && (
                      <img
                        className="pay-qr-img"
                        src={qrDataUrl}
                        alt="QR-код СБП"
                        width="168"
                        height="168"
                      />
                    )}
                    <p>
                      Отсканируйте QR-код в приложении вашего банка и нажмите «Подтвердить оплату».
                    </p>
                  </div>
                )}

                <div className="portal-actions-row">
                  <button type="submit" className="btn-capsule">
                    <span>
                      {payMethod === 'sbp'
                        ? `Подтвердить оплату · ${amount} ₽`
                        : `Оплатить ${amount} ₽`}
                    </span>
                    <span className="btn-capsule__circle" aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    className="btn-pill-outline"
                    onClick={() => setCheckoutOpen(false)}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            )}

            {payStage === 'processing' && (
              <div key="stage-processing" className="pay-processing pay-panel-anim">
                <span className="pay-spinner" aria-hidden="true" />
                <strong>Обработка платежа...</strong>
                <p>Пожалуйста, подождите пару секунд</p>
              </div>
            )}

            {payStage === 'success' && receiptInfo && (
              <div key="stage-success" className="pay-receipt pay-panel-anim">
                <div className="portal-alert-ok" style={{ marginTop: 0 }}>
                  Оплата прошла успешно · Поддержка отправлена!
                </div>
                <div className="pay-receipt__row">
                  <span>Чек операции</span>
                  <strong>{receiptInfo.receiptId}</strong>
                </div>
                <div className="pay-receipt__row">
                  <span>Сумма</span>
                  <strong>{receiptInfo.amount} ₽</strong>
                </div>
                <div className="pay-receipt__row">
                  <span>Способ</span>
                  <strong>{receiptInfo.methodLabel}</strong>
                </div>
                <div className="pay-receipt__row">
                  <span>Дата</span>
                  <strong>{receiptInfo.date}</strong>
                </div>
                <div className="portal-actions-row" style={{ marginTop: '8px' }}>
                  <button
                    type="button"
                    className="btn-capsule"
                    onClick={() => setCheckoutOpen(false)}
                  >
                    <span>Готово</span>
                    <span className="btn-capsule__circle" aria-hidden="true">✓</span>
                  </button>
                  <Link
                    to="/account"
                    className="btn-pill-outline"
                    onClick={() => setCheckoutOpen(false)}
                  >
                    Открыть кабинет
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
