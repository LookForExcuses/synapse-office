import { useEffect } from 'react';
import {
  DEPARTMENT_VISUALS,
  formatCompactNumber,
  getDepartmentPreviewSummary,
} from '../lib/departmentViewModel';

export default function DepartmentBoardModal({
  open,
  deptId = 'rnd',
  feed,
  selectedProjectSlug,
  ownerState = { isOwner: false, syncing: false },
  onClose,
  onSelectDepartment,
  onSelectProject,
  onOpenOwnerModal,
  onSyncCollectors,
  onLockOwner,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeDept = DEPARTMENT_VISUALS[deptId] ? deptId : 'rnd';
  const summary = getDepartmentPreviewSummary(activeDept, feed);
  const depts = feed?.departments || {};

  const rndItems = depts.rnd?.items || [];
  const allProjects = Array.isArray(feed?.projects) ? feed.projects : [];
  const highlightedProject =
    rndItems.find((p) => p.slug === selectedProjectSlug) ||
    allProjects.find((p) => p.slug === selectedProjectSlug) ||
    null;

  return (
    <div
      className="dept-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Статистика отдела: ${summary.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="dept-modal-card"
        style={{ '--dept-accent': summary.accentHex }}
      >
        <div className="dept-modal-accent-bar" />

        <header className="dept-modal-header">
          <div className="dept-modal-title-wrap">
            <div className="dept-modal-kicker">
              <span className="dept-color-dot" />
              <span>{summary.code}</span>
              <span className={`dept-mode-badge ${feed?.isMock ? '' : 'is-live'}`}>
                {feed?.isMock ? 'ДЕМО-ДАННЫЕ (ПУБЛИЧНО)' : '● ДАННЫЕ ВЛАДЕЛЬЦА (D1)'}
              </span>
            </div>
            <h2 className="dept-modal-title">{summary.title}</h2>
            <p className="dept-modal-sub">{summary.subtitle}</p>
          </div>

          <div className="dept-modal-top-actions">
            {ownerState.isOwner ? (
              <>
                <button
                  type="button"
                  className="owner-pill is-live"
                  onClick={onSyncCollectors}
                  disabled={ownerState.syncing}
                >
                  {ownerState.syncing ? 'СИНХР...' : '↻ ОБНОВИТЬ'}
                </button>
                <button type="button" className="owner-pill" onClick={onLockOwner}>
                  СКРЫТЬ
                </button>
              </>
            ) : (
              <button
                type="button"
                className="telegram-cta dept-unlock-btn"
                onClick={onOpenOwnerModal}
              >
                ОТКРЫТЬ РЕАЛЬНЫЕ ДАННЫЕ
              </button>
            )}
            <button
              type="button"
              className="dept-close-btn"
              aria-label="Закрыть дашборд"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        <div className="dept-modal-tabs" role="tablist" aria-label="Переключение отделов">
          {Object.values(DEPARTMENT_VISUALS).map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={activeDept === d.id}
              className={`dept-modal-tab ${activeDept === d.id ? 'is-active' : ''}`}
              style={{ '--tab-accent': d.accentHex }}
              onClick={() => onSelectDepartment?.(d.id)}
            >
              <span className="dept-tab-dot" />
              {d.shortLabel}
            </button>
          ))}
        </div>

        <div className="dept-modal-kpis">
          {summary.kpis.map((k) => (
            <div key={k.label} className="dept-modal-kpi-box">
              <span>{k.label}</span>
              <strong>{k.value}</strong>
            </div>
          ))}
        </div>

        {highlightedProject && activeDept === 'rnd' && (
          <div className="dept-modal-focus-project">
            <div className="dept-modal-focus-head">
              <div>
                <span className="badge-pill">ВЫБРАННЫЙ ПРОЕКТ</span>
                <h3>{highlightedProject.name}</h3>
              </div>
              <div className="dept-modal-focus-links">
                {highlightedProject.url && (
                  <a
                    href={highlightedProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-btn"
                  >
                    GITHUB / РЕПО ↗
                  </a>
                )}
                {highlightedProject.publicUrl && (
                  <a
                    href={highlightedProject.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="telegram-cta"
                  >
                    ОТКРЫТЬ ПРОЕКТ ↗
                  </a>
                )}
              </div>
            </div>
            <p className="dept-row-sub">
              {highlightedProject.description || 'Активный инженерный проект.'}
            </p>
            <div className="dept-focus-stats mono-num">
              <span>Релиз: {highlightedProject.latestRelease || 'v1.0'}</span>
              <span>Звёзды: ★ {highlightedProject.stars || 0}</span>
              <span>Скачивания: ↓ {formatCompactNumber(highlightedProject.downloads || 0)}</span>
              <span>Платформа: {highlightedProject.platform || 'oss'}</span>
            </div>
          </div>
        )}

        <div className="dept-modal-body">
          {activeDept === 'rnd' && (
            <>
              {depts.rnd?.mynotch && (
                <div className="dept-highlight-card dept-modal-highlight">
                  <div className="dept-row-head">
                    <strong>{depts.rnd.mynotch.name}</strong>
                    <span className="badge-pill">
                      {depts.rnd.mynotch.users} уст. · +{depts.rnd.mynotch.new7d} (7д)
                    </span>
                  </div>
                  <div className="dept-row-sub">
                    События за 24ч: {depts.rnd.mynotch.actions24h} · {depts.rnd.mynotch.extra}
                  </div>
                </div>
              )}

              <div className="dept-modal-grid">
                {rndItems.map((proj) => {
                  const isSelected = selectedProjectSlug === proj.slug;
                  return (
                    <div
                      key={proj.slug}
                      className={`dept-project-card ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => onSelectProject?.(proj.slug)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProject?.(proj.slug);
                        }
                      }}
                    >
                      <div className="dept-row-head">
                        <strong>{proj.name}</strong>
                        <span className={`status-tag is-${proj.lastStatus || 'up'}`}>
                          {proj.latestRelease || 'v1.0'}
                        </span>
                      </div>
                      <p className="dept-project-desc">
                        {proj.description || 'Модуль и телеметрия репозитория.'}
                      </p>
                      <div className="dept-project-metrics mono-num">
                        <span>★ {proj.stars || 0} звёзд</span>
                        <span>↓ {formatCompactNumber(proj.downloads || 0)} скач.</span>
                        <span>{proj.platform || 'oss'}</span>
                      </div>
                      <div className="dept-project-actions" onClick={(e) => e.stopPropagation()}>
                        {proj.url && (
                          <a
                            href={proj.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-link"
                          >
                            Исходники ↗
                          </a>
                        )}
                        {proj.publicUrl && (
                          <a
                            href={proj.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-link"
                          >
                            Открыть ↗
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeDept === 'content' && (
            <div className="dept-modal-stack">
              <div className="section-head">МЕДИАКАНАЛЫ И АУДИТОРИЯ</div>
              <div className="dept-modal-grid">
                {(depts.content?.channels || []).map((ch) => (
                  <div key={`${ch.platform}-${ch.channelKey}`} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>
                        {String(ch.platform || '').toUpperCase()} · {ch.channelName}
                      </strong>
                      <span className="badge-pill">
                        {ch.subscribersDelta7d >= 0 ? `+${ch.subscribersDelta7d}` : ch.subscribersDelta7d} / 7д
                      </span>
                    </div>
                    <div className="dept-project-metrics mono-num">
                      <span>Подписчики: {formatCompactNumber(ch.subscribers)}</span>
                      <span>Просмотры: {formatCompactNumber(ch.totalViews)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {depts.content?.site && (
                <div className="dept-highlight-card">
                  <div className="dept-row-head">
                    <strong>Статистика сайта (labnotes.xyz)</strong>
                    <span className="badge-pill">{formatCompactNumber(depts.content.site.views7d || 0)} просм. / 7д</span>
                  </div>
                  <div className="dept-row-sub">
                    Всего просмотров: {formatCompactNumber(depts.content.site.totalViews || 0)}
                  </div>
                </div>
              )}

              <div className="section-head">ПОСЛЕДНИЕ ЗАПУСКИ ПАЙПЛАЙНОВ</div>
              <div className="dept-modal-grid">
                {(depts.content?.runs || []).map((r) => (
                  <div key={r.id} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>{r.topic || r.kind}</strong>
                      <span className="badge-pill">{String(r.status || 'queued').toUpperCase()}</span>
                    </div>
                    <div className="dept-row-sub">
                      Пайплайн: {r.kind} · шаг {r.currentStep || 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeDept === 'bots' && (
            <div className="dept-modal-stack">
              {depts.bots?.funnel && (
                <div className="dept-highlight-card dept-modal-highlight">
                  <div className="dept-row-head">
                    <strong>Воронка Telegram (@aidevsecopsbot)</strong>
                    <span className="badge-pill">{depts.bots.funnel.materialsCount || 0} материалов</span>
                  </div>
                  <div className="dept-row-sub">
                    Всего: {depts.bots.funnel.totalUsers || 0} · Подписаны: {depts.bots.funnel.subscribedCount || 0} · Уведомления: {depts.bots.funnel.notificationsEnabledCount || 0}
                  </div>
                </div>
              )}

              <div className="section-head">ВСЕ TELEGRAM-БОТЫ В КОНТУРЕ</div>
              <div className="dept-modal-grid">
                {(depts.bots?.items || []).map((bot) => (
                  <div key={bot.slug} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>{bot.name}</strong>
                      <span className="badge-pill">+{bot.new7d || 0} / 7д</span>
                    </div>
                    <p className="dept-project-desc">{bot.extra || 'Telegram-бот и телеметрия'}</p>
                    <div className="dept-project-metrics mono-num">
                      <span>Польз.: {formatCompactNumber(bot.users)}</span>
                      <span>24ч: {bot.actions24h} {bot.actionLabel || 'опер.'}</span>
                      <span>{bot.slug}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeDept === 'ops' && (
            <div className="dept-modal-stack">
              <div className="dept-highlight-card dept-modal-highlight">
                <div className="dept-row-head">
                  <strong>Финансы и воронка (30 дней)</strong>
                  <span className="badge-pill">{depts.ops?.revenue?.conversionRate30d ?? 0}% конв.</span>
                </div>
                <div className="dept-focus-stats mono-num">
                  <span>Выручка: ${formatCompactNumber(depts.ops?.revenue?.revenue30d || 0)}</span>
                  <span>Чистыми: ${formatCompactNumber(depts.ops?.revenue?.net30d || 0)}</span>
                  <span>Расходы: ${formatCompactNumber(depts.ops?.revenue?.expenses30d || 0)}</span>
                  <span>Лиды: {depts.ops?.revenue?.leads30d ?? 0}</span>
                  <span>Продажи: {depts.ops?.revenue?.sales30d ?? 0}</span>
                </div>
              </div>

              <div className="section-head">ПРОДАКШН-СЕРВИСЫ И ЭНДПОИНТЫ</div>
              <div className="dept-modal-grid">
                {(depts.ops?.services || []).map((s) => (
                  <div key={s.slug} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>{s.name || s.slug}</strong>
                      <span className={`status-tag is-${s.lastStatus || 'unknown'}`}>
                        {s.lastStatus === 'down' ? 'СБОЙ' : s.lastStatus === 'degraded' ? 'ЛАГ' : 'В СТРОЮ'}
                        {s.lastLatencyMs ? ` · ${s.lastLatencyMs}мс` : ''}
                      </span>
                    </div>
                    <div className="dept-project-metrics mono-num">
                      <span>DAU: {s.dau || 0}</span>
                      <span>Запр. 24ч: {formatCompactNumber(s.requests24h || 0)}</span>
                      <span>Ошибки 24ч: {s.errors24h || 0}</span>
                    </div>
                    {s.publicUrl && (
                      <div className="dept-project-actions">
                        <a
                          href={s.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-link"
                        >
                          Открыть ↗
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
