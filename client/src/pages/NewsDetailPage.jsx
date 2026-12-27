import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import './NewsDetailPage.css';

export function NewsDetailPage() {
  const { slug } = useParams();
  const {
    news,
    newsComments,
    addNewsComment,
    toggleCommentLike,
    addCommentReply,
    user,
  } = useAppData();
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [actionHint, setActionHint] = useState('');
  const article = news.find((item) => item.slug === slug);

  if (!article) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="glass-panel stage-placeholder" style={{ borderRadius: 'var(--radius-lg)' }}>
            <span className="section-eyebrow">Запись не найдена</span>
            <h1>Такой новости нет</h1>
            <p>Возможно, она была удалена или адрес введён с ошибкой.</p>
            <Link to="/news" className="btn-capsule">
              <span>Ко всем новостям</span>
              <span className="btn-capsule__circle" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const related = news.filter((item) => item.slug !== article.slug).slice(0, 2);
  const articleComments = newsComments.filter((c) => c.slug === article.slug);

  function handleCommentSubmit(e) {
    e.preventDefault();
    if (!user) {
      setCommentError('Войдите или зарегистрируйтесь, чтобы оставить комментарий.');
      return;
    }
    if (!commentText.trim()) {
      setCommentError('Напишите текст комментария.');
      return;
    }
    addNewsComment({
      slug: article.slug,
      authorName: user.name || user.email,
      authorEmail: user.email,
      text: commentText,
    });
    setCommentText('');
    setCommentError('');
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="news-detail-wrap">
          <Link to="/news" className="news-back-link">
            ← Вернуться к ленте новостей
          </Link>

          <article className="news-detail-card glass-panel">
            <div className="news-detail-meta">
              <span className="demo-pill">{article.category}</span>
              <span className="news-detail-version">{article.versionTag}</span>
              <span className="news-detail-date">Демо · {article.date}</span>
            </div>

            <h1>{article.title}</h1>
            <p className="news-detail-lead">{article.summary}</p>

            <div className="news-detail-content">
              {article.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </article>

          <section className="news-comments glass-panel" aria-label="Обсуждение новости">
            <div className="news-comments__head">
              <h2>Обсуждение</h2>
              <span className="demo-pill">Комментариев: {articleComments.length}</span>
            </div>

            {user ? (
              <form className="news-comment-form" onSubmit={handleCommentSubmit} noValidate>
                <textarea
                  rows="3"
                  placeholder="Поделитесь мнением об обновлении..."
                  value={commentText}
                  onChange={(e) => {
                    setCommentText(e.target.value);
                    if (commentError) setCommentError('');
                  }}
                />
                {commentError && <div className="news-comment-err">{commentError}</div>}
                <div>
                  <button type="submit" className="btn-capsule">
                    <span>Отправить</span>
                    <span className="btn-capsule__circle" aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="news-comment-auth-note">
                <span>Войдите или зарегистрируйтесь, чтобы участвовать в обсуждении.</span>
                <Link to="/auth" className="news-back-link">
                  Войти в аккаунт →
                </Link>
              </div>
            )}

            <div className="news-comments-list">
              {actionHint && !user && (
                <div className="news-comment-err" role="status">
                  {actionHint}
                </div>
              )}
              {articleComments.length === 0 ? (
                <p className="news-comments-empty">Пока нет комментариев — станьте первым.</p>
              ) : (
                articleComments.map((c) => {
                  const isLiked = user && (c.likedBy || []).includes(user.email.toLowerCase());
                  const replies = c.replies || [];
                  return (
                    <div key={c.id} className="news-comment-item">
                      <div className="news-comment-item__top">
                        <strong>{c.authorName}</strong>
                        <span>{c.createdAt}</span>
                      </div>
                      <p>{c.text}</p>

                      <div className="news-comment-actions">
                        <button
                          type="button"
                          className={`news-like-btn ${isLiked ? 'is-liked' : ''}`}
                          onClick={() => {
                            if (!user) {
                              setActionHint('Войдите в аккаунт, чтобы ставить лайки и отвечать.');
                              return;
                            }
                            toggleCommentLike(c.id, user.email);
                          }}
                          aria-label="Поставить лайк"
                        >
                          {isLiked ? '♥' : '♡'} {c.likes || 0}
                        </button>
                        <button
                          type="button"
                          className="news-reply-toggle"
                          onClick={() => {
                            if (!user) {
                              setActionHint('Войдите в аккаунт, чтобы ставить лайки и отвечать.');
                              return;
                            }
                            setReplyingToId(replyingToId === c.id ? null : c.id);
                            setReplyText('');
                          }}
                        >
                          Ответить
                        </button>
                      </div>

                      {replyingToId === c.id && user && (
                        <form
                          className="news-reply-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!replyText.trim()) return;
                            addCommentReply(c.id, {
                              authorName: user.name || user.email,
                              authorEmail: user.email,
                              text: replyText,
                            });
                            setReplyText('');
                            setReplyingToId(null);
                          }}
                        >
                          <input
                            type="text"
                            placeholder={`Ответить ${c.authorName}...`}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            autoFocus
                          />
                          <button type="submit" className="news-reply-submit">
                            Отправить
                          </button>
                          <button
                            type="button"
                            className="news-reply-cancel"
                            onClick={() => setReplyingToId(null)}
                          >
                            Отмена
                          </button>
                        </form>
                      )}

                      {replies.length > 0 && (
                        <div className="news-replies-list">
                          {replies.map((r) => (
                            <div key={r.id} className="news-reply-item">
                              <div className="news-comment-item__top">
                                <strong>{r.authorName}</strong>
                                <span>{r.createdAt}</span>
                              </div>
                              <p>{r.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <div className="news-related">
            <h2>Другие новости</h2>
            <div className="news-related-grid">
              {related.map((item) => (
                <Link key={item.slug} to={`/news/${item.slug}`} className="news-related-card glass-panel">
                  <span className="demo-pill">{item.category}</span>
                  <h3>{item.title}</h3>
                  <span>Читать →</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
