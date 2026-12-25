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
      aria-label={`Department Statistics: ${summary.title}`}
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
                {feed?.isMock ? 'MOCK DEMO (PUBLIC)' : '● LIVE OWNER (D1)'}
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
                  {ownerState.syncing ? 'SYNCING...' : '↻ SYNC DATA'}
                </button>
                <button type="button" className="owner-pill" onClick={onLockOwner}>
                  LOCK
                </button>
              </>
            ) : (
              <button
                type="button"
                className="telegram-cta dept-unlock-btn"
                onClick={onOpenOwnerModal}
              >
                UNLOCK REAL STATS
              </button>
            )}
            <button
              type="button"
              className="dept-close-btn"
              aria-label="Close dashboard modal"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        <div className="dept-modal-tabs" role="tablist" aria-label="Switch department board">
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
                <span className="badge-pill">SELECTED PROJECT</span>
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
                    GITHUB / REPO ↗
                  </a>
                )}
                {highlightedProject.publicUrl && (
                  <a
                    href={highlightedProject.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="telegram-cta"
                  >
                    OPEN PROJECT ↗
                  </a>
                )}
              </div>
            </div>
            <p className="dept-row-sub">
              {highlightedProject.description || 'Active production engineering project.'}
            </p>
            <div className="dept-focus-stats mono-num">
              <span>Release: {highlightedProject.latestRelease || 'v1.0'}</span>
              <span>Stars: ★ {highlightedProject.stars || 0}</span>
              <span>Downloads: ↓ {formatCompactNumber(highlightedProject.downloads || 0)}</span>
              <span>Platform: {highlightedProject.platform || 'oss'}</span>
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
                      {depts.rnd.mynotch.users} installs · +{depts.rnd.mynotch.new7d} (7d)
                    </span>
                  </div>
                  <div className="dept-row-sub">
                    24h actions: {depts.rnd.mynotch.actions24h} · {depts.rnd.mynotch.extra}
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
                        {proj.description || 'Engineering module & repository telemetry.'}
                      </p>
                      <div className="dept-project-metrics mono-num">
                        <span>★ {proj.stars || 0} stars</span>
                        <span>↓ {formatCompactNumber(proj.downloads || 0)} dl</span>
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
                            Source ↗
                          </a>
                        )}
                        {proj.publicUrl && (
                          <a
                            href={proj.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-link"
                          >
                            Live App ↗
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
              <div className="section-head">MEDIA CHANNELS & AUDIENCE</div>
              <div className="dept-modal-grid">
                {(depts.content?.channels || []).map((ch) => (
                  <div key={`${ch.platform}-${ch.channelKey}`} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>
                        {String(ch.platform || '').toUpperCase()} · {ch.channelName}
                      </strong>
                      <span className="badge-pill">
                        {ch.subscribersDelta7d >= 0 ? `+${ch.subscribersDelta7d}` : ch.subscribersDelta7d} / 7d
                      </span>
                    </div>
                    <div className="dept-project-metrics mono-num">
                      <span>Subs: {formatCompactNumber(ch.subscribers)}</span>
                      <span>Views: {formatCompactNumber(ch.totalViews)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {depts.content?.site && (
                <div className="dept-highlight-card">
                  <div className="dept-row-head">
                    <strong>Site Telemetry (labnotes.xyz)</strong>
                    <span className="badge-pill">{formatCompactNumber(depts.content.site.views7d || 0)} views / 7d</span>
                  </div>
                  <div className="dept-row-sub">
                    Total recorded views: {formatCompactNumber(depts.content.site.totalViews || 0)}
                  </div>
                </div>
              )}

              <div className="section-head">RECENT PRODUCTION PIPELINES</div>
              <div className="dept-modal-grid">
                {(depts.content?.runs || []).map((r) => (
                  <div key={r.id} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>{r.topic || r.kind}</strong>
                      <span className="badge-pill">{String(r.status || 'queued').toUpperCase()}</span>
                    </div>
                    <div className="dept-row-sub">
                      Pipeline: {r.kind} · step {r.currentStep || 1}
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
                    <strong>Telegram Funnel (@aidevsecopsbot)</strong>
                    <span className="badge-pill">{depts.bots.funnel.materialsCount || 0} guides</span>
                  </div>
                  <div className="dept-row-sub">
                    Total users: {depts.bots.funnel.totalUsers || 0} · Subscribed: {depts.bots.funnel.subscribedCount || 0} · Notifications ON: {depts.bots.funnel.notificationsEnabledCount || 0}
                  </div>
                </div>
              )}

              <div className="section-head">ALL TELEGRAM BOTS IN FLEET</div>
              <div className="dept-modal-grid">
                {(depts.bots?.items || []).map((bot) => (
                  <div key={bot.slug} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>{bot.name}</strong>
                      <span className="badge-pill">+{bot.new7d || 0} / 7d</span>
                    </div>
                    <p className="dept-project-desc">{bot.extra || 'Telegram microservice & telemetry'}</p>
                    <div className="dept-project-metrics mono-num">
                      <span>Users: {formatCompactNumber(bot.users)}</span>
                      <span>24h: {bot.actions24h} {bot.actionLabel || 'ops'}</span>
                      <span>Slug: {bot.slug}</span>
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
                  <strong>Financial & Funnel Breakdown (30d)</strong>
                  <span className="badge-pill">{depts.ops?.revenue?.conversionRate30d ?? 0}% conv</span>
                </div>
                <div className="dept-focus-stats mono-num">
                  <span>Gross: ${formatCompactNumber(depts.ops?.revenue?.revenue30d || 0)}</span>
                  <span>Net: ${formatCompactNumber(depts.ops?.revenue?.net30d || 0)}</span>
                  <span>Expenses: ${formatCompactNumber(depts.ops?.revenue?.expenses30d || 0)}</span>
                  <span>Leads: {depts.ops?.revenue?.leads30d ?? 0}</span>
                  <span>Sales: {depts.ops?.revenue?.sales30d ?? 0}</span>
                </div>
              </div>

              <div className="section-head">PRODUCTION SERVICES & ENDPOINTS</div>
              <div className="dept-modal-grid">
                {(depts.ops?.services || []).map((s) => (
                  <div key={s.slug} className="dept-project-card">
                    <div className="dept-row-head">
                      <strong>{s.name || s.slug}</strong>
                      <span className={`status-tag is-${s.lastStatus || 'unknown'}`}>
                        {String(s.lastStatus || 'up').toUpperCase()}
                        {s.lastLatencyMs ? ` · ${s.lastLatencyMs}ms` : ''}
                      </span>
                    </div>
                    <div className="dept-project-metrics mono-num">
                      <span>DAU: {s.dau || 0}</span>
                      <span>Req 24h: {formatCompactNumber(s.requests24h || 0)}</span>
                      <span>Err 24h: {s.errors24h || 0}</span>
                    </div>
                    {s.publicUrl && (
                      <div className="dept-project-actions">
                        <a
                          href={s.publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-link"
                        >
                          Endpoint ↗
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
