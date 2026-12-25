import { useState } from 'react';
import { DEMO_SCENARIOS, DEPARTMENTS, STATIONS } from '../lib/officeSimulation';

const SPARKLINE_POINTS = [18, 22, 20, 34, 29, 44, 41, 56, 51, 68, 63, 74, 88, 82];

function formatCompact(num) {
  const val = Number(num) || 0;
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1000) return `${(val / 1000).toFixed(1)}K`;
  return String(val);
}

function buildSparklinePaths(points, width = 310, height = 52) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = Math.max(max - min, 1);
  const coords = points.map((val, idx) => ({
    x: (idx / Math.max(1, points.length - 1)) * width,
    y: height - ((val - min) / span) * (height - 10) - 5,
  }));

  let line = `M${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(1);
    line += ` C${cx},${prev.y.toFixed(1)} ${cx},${curr.y.toFixed(1)} ${curr.x.toFixed(1)},${curr.y.toFixed(1)}`;
  }
  const area = `${line} L${width},${height} L0,${height} Z`;
  return { line, area };
}

function DepartmentDashboardPanel({ deptId, feed, onSelectProject, selectedProjectSlug, searchQuery }) {
  const depts = feed?.departments || {};
  const q = (searchQuery || '').trim().toLowerCase();
  const matches = (txt) => !q || String(txt || '').toLowerCase().includes(q);

  if (deptId === 'rnd') {
    const rnd = depts.rnd || {};
    const items = (rnd.items || []).filter((p) => matches(p.name) || matches(p.description));
    return (
      <div className="dept-panel">
        <div className="dept-kpi-grid">
          <div className="dept-kpi">
            <span>ЗВЁЗДЫ</span>
            <strong>★ {Number(rnd.totalStars || 0).toLocaleString('en-US')}</strong>
          </div>
          <div className="dept-kpi">
            <span>СКАЧИВАНИЯ</span>
            <strong>↓ {formatCompact(rnd.totalDownloads || 0)}</strong>
          </div>
          <div className="dept-kpi">
            <span>РЕПО</span>
            <strong>{rnd.repoCount || items.length}</strong>
          </div>
        </div>
        {rnd.mynotch && (
          <div className="dept-highlight-card">
            <div className="dept-row-head">
              <strong>{rnd.mynotch.name}</strong>
              <span className="badge-pill">{rnd.mynotch.users} уст.</span>
            </div>
            <div className="dept-row-sub">
              +{rnd.mynotch.new7d} (7д) · {rnd.mynotch.actions24h} событ./24ч · {rnd.mynotch.extra}
            </div>
          </div>
        )}
        <ul className="dept-list">
          {items.map((proj) => (
            <li key={proj.slug}>
              <button
                type="button"
                className={`dept-item-btn ${selectedProjectSlug === proj.slug ? 'is-selected' : ''}`}
                onClick={() => onSelectProject(proj.slug)}
              >
                <div className="dept-row-head">
                  <strong>{proj.name}</strong>
                  <span className="mono-num">
                    {proj.latestRelease || 'v1.0'} · ★{proj.stars}
                  </span>
                </div>
                <div className="dept-row-sub">{proj.description}</div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (deptId === 'content') {
    const c = depts.content || {};
    const channels = (c.channels || []).filter((ch) => matches(ch.channelName) || matches(ch.platform));
    return (
      <div className="dept-panel">
        <div className="dept-kpi-grid">
          <div className="dept-kpi">
            <span>ПРОСМОТРЫ</span>
            <strong>{formatCompact(c.totalViews || 0)}</strong>
          </div>
          <div className="dept-kpi">
            <span>ПОДПИСЧИКИ</span>
            <strong>{formatCompact(c.totalSubscribers || 0)}</strong>
          </div>
          <div className="dept-kpi">
            <span>САЙТ 7Д</span>
            <strong>{formatCompact(c.siteViews7d || 0)}</strong>
          </div>
        </div>
        <div className="section-head">КАНАЛЫ</div>
        <ul className="dept-list">
          {channels.map((ch) => (
            <li key={`${ch.platform}-${ch.channelKey}`} className="dept-card-row">
              <div className="dept-row-head">
                <strong>
                  {String(ch.platform || '').toUpperCase()} · {ch.channelName}
                </strong>
                <span className="mono-num">{formatCompact(ch.subscribers)} подп.</span>
              </div>
              <div className="dept-row-sub">
                Просмотры: {formatCompact(ch.totalViews)} · Δ7д: {ch.subscribersDelta7d >= 0 ? `+${ch.subscribersDelta7d}` : ch.subscribersDelta7d}
              </div>
            </li>
          ))}
        </ul>
        {Array.isArray(c.runs) && c.runs.length > 0 && (
          <>
            <div className="section-head">ЗАПУСКИ ПАЙПЛАЙНОВ</div>
            <ul className="dept-list">
              {c.runs.slice(0, 3).map((r) => (
                <li key={r.id} className="dept-card-row">
                  <div className="dept-row-head">
                    <strong>{r.topic || r.kind}</strong>
                    <span className="badge-pill">{String(r.status || 'queued').toUpperCase()}</span>
                  </div>
                  <div className="dept-row-sub">
                    {r.kind} · шаг {r.currentStep || 1}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }

  if (deptId === 'bots') {
    const b = depts.bots || {};
    const totals = b.totals || {};
    const bots = (b.items || []).filter((bot) => matches(bot.name) || matches(bot.extra));
    return (
      <div className="dept-panel">
        <div className="dept-kpi-grid">
          <div className="dept-kpi">
            <span>БОТЫ</span>
            <strong>{totals.botsCount ?? bots.length}</strong>
          </div>
          <div className="dept-kpi">
            <span>ПОЛЬЗОВАТЕЛИ</span>
            <strong>{formatCompact(totals.totalUsers || 0)}</strong>
          </div>
          <div className="dept-kpi">
            <span>STARS</span>
            <strong>★ {formatCompact(totals.totalStars || 0)}</strong>
          </div>
        </div>
        <div className="section-head">ТЕЛЕМЕТРИЯ БОТОВ</div>
        <ul className="dept-list">
          {bots.map((bot) => (
            <li key={bot.slug} className="dept-card-row">
              <div className="dept-row-head">
                <strong>{bot.name}</strong>
                <span className="mono-num">
                  {formatCompact(bot.users)} пол. (+{bot.new7d})
                </span>
              </div>
              <div className="dept-row-sub">
                24ч: {bot.actions24h} {bot.actionLabel || 'опер.'} · {bot.extra}
              </div>
            </li>
          ))}
        </ul>
        {b.funnel && (
          <div className="dept-highlight-card">
            <div className="dept-row-head">
              <strong>Воронка @aidevsecopsbot</strong>
              <span className="badge-pill">{b.funnel.materialsCount || 0} гайдов</span>
            </div>
            <div className="dept-row-sub">
              Подп.: {b.funnel.subscribedCount || 0}/{b.funnel.totalUsers || 0} · Уведом.: {b.funnel.notificationsEnabledCount || 0}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (deptId === 'ops') {
    const ops = depts.ops || {};
    const rev = ops.revenue || {};
    const srvSummary = ops.servicesSummary || {};
    const services = (ops.services || []).filter((s) => matches(s.name || s.slug));
    return (
      <div className="dept-panel">
        <div className="dept-kpi-grid">
          <div className="dept-kpi">
            <span>ВЫРУЧКА 30Д</span>
            <strong>${formatCompact(rev.revenue30d || 0)}</strong>
          </div>
          <div className="dept-kpi">
            <span>ЧИСТЫМИ 30Д</span>
            <strong>${formatCompact(rev.net30d || 0)}</strong>
          </div>
          <div className="dept-kpi">
            <span>АПТАЙМ</span>
            <strong>
              {srvSummary.up ?? 0}/{srvSummary.total ?? services.length} В СТРОЮ
            </strong>
          </div>
        </div>
        <div className="dept-highlight-card">
          <div className="dept-row-head">
            <strong>Воронка 30д</strong>
            <span className="badge-pill">{rev.conversionRate30d ?? 0}% конв.</span>
          </div>
          <div className="dept-row-sub">
            Лиды: {rev.leads30d ?? 0} · Продажи: {rev.sales30d ?? 0} · Расходы: ${rev.expenses30d ?? 0}
          </div>
        </div>
        <div className="section-head">СЕРВИСЫ И ИНФРАСТРУКТУРА</div>
        <ul className="dept-list">
          {services.slice(0, 6).map((s) => (
            <li key={s.slug} className="dept-card-row">
              <div className="dept-row-head">
                <strong>{s.name || s.slug}</strong>
                <span className={`status-tag is-${s.lastStatus || 'unknown'}`}>
                  {s.lastStatus === 'down' ? 'СБОЙ' : s.lastStatus === 'degraded' ? 'ЛАГ' : 'В СТРОЮ'}
                  {s.lastLatencyMs ? ` · ${s.lastLatencyMs}мс` : ''}
                </span>
              </div>
              <div className="dept-row-sub">
                DAU: {s.dau || 0} · Запр. 24ч: {formatCompact(s.requests24h || 0)} · Ошибки: {s.errors24h || 0}
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return null;
}

export default function ProjectInspector({
  brand,
  feed,
  agents,
  activeDepartment = 'all',
  selectedAgentId,
  selectedProjectSlug,
  ownerState = { isOwner: false, syncing: false },
  scenarioState,
  logs,
  lastSyncSec,
  searchQuery,
  onSelectDepartment,
  onOpenDepartmentBoard,
  onSelectAgent,
  onSelectProject,
  onAssignStation,
  onRunScenario,
  onOpenOwnerModal,
  onLockOwner,
  onSyncCollectors,
  onExportData,
  onRebootInstance,
}) {
  const [drawerTab, setDrawerTab] = useState('dept');
  const sparkSource =
    Array.isArray(feed.activity24h) &&
    feed.activity24h.length >= 2 &&
    feed.activity24h.some((v) => Number(v) > 0)
      ? feed.activity24h
      : SPARKLINE_POINTS;
  const { line, area } = buildSparklinePaths(sparkSource);

  const effectiveTab = activeDepartment !== 'all' && drawerTab === 'agents' ? 'agents' : drawerTab;
  const visibleAgents =
    activeDepartment === 'all'
      ? agents
      : agents.filter((a) => a.department === activeDepartment);
  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || null;

  const deptLabel = DEPARTMENTS[activeDepartment]?.code || 'КАМПУС // ВСЕ ОТДЕЛЫ';
  const showDeptDashboard = activeDepartment !== 'all' ? activeDepartment : 'ops';

  return (
    <aside className="inspector-panel" aria-label="Инспектор отдела">
      <div className="inspector-header">
        <div>
          <h2 className="inspector-title">ИНСПЕКТОР ОТДЕЛА</h2>
          <p className="inspector-subtitle">
            {deptLabel} · {feed.isMock ? 'ДЕМО' : 'ВЛАДЕЛЕЦ'}
          </p>
        </div>
        {ownerState.isOwner ? (
          <div className="owner-btn-row">
            <button
              type="button"
              className="owner-pill is-live"
              onClick={onSyncCollectors}
              disabled={ownerState.syncing}
              title="Запустить сборщики телеметрии сейчас"
            >
              {ownerState.syncing ? 'СИНХР...' : '↻ СИНХР'}
            </button>
            <button
              type="button"
              className="owner-pill"
              onClick={onLockOwner}
              title="Скрыть и вернуться к публичному демо"
            >
              СКРЫТЬ
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="owner-pill"
            onClick={onOpenOwnerModal}
            title="Открыть реальную статистику (только для владельца)"
          >
            ВХОД ВЛАДЕЛЬЦА
          </button>
        )}
      </div>

      <div className="metrics-table">
        <div className="metric-row">
          <span className="metric-key">РЕЖИМ ДАННЫХ:</span>
          <span className="metric-val status-inline">
            <span className={`dot-amber ${feed.isMock ? '' : 'is-green'}`} />
            {feed.isMock ? 'ДЕМО-РЕЖИМ (ПУБЛИЧНО)' : 'SYNAPSE LIVE (ВЛАДЕЛЕЦ)'}
          </span>
        </div>
        <div className="metric-row">
          <span className="metric-key">ЗВЁЗДЫ R&D:</span>
          <span className="metric-val mono-num">★ {Number(feed.totalStars || 0).toLocaleString('en-US')}</span>
        </div>
        <div className="metric-row">
          <span className="metric-key">TG-БОТЫ:</span>
          <span className="metric-val mono-num">
            {feed.botsCount || 0} ботов · {formatCompact(feed.botsUsers || 0)} пол.
          </span>
        </div>
        <div className="metric-row">
          <span className="metric-key">ВЫРУЧКА / СЕРВИСЫ:</span>
          <span className="metric-val mono-num">
            ${formatCompact(feed.revenue30d || 0)} · {feed.activeServicesUp ?? 0}/{feed.activeServicesTotal ?? 0} В СТРОЮ
          </span>
        </div>
      </div>

      <div className="sparkline-block">
        <svg viewBox="0 0 310 52" className="sparkline-svg" aria-hidden="true">
          <defs>
            <linearGradient id="swissAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#swissAreaGrad)" className="sparkline-area" />
          <path d={line} className="sparkline-path" />
        </svg>
        <div className="sparkline-caption">
          <span>ТРАФИК И ЗАПУСКИ / 7Д</span>
          <span className="mono-num">{feed.isMock ? 'ДЕМО-СНИМОК' : 'D1 РЕАЛЬНОЕ ВРЕМЯ'}</span>
        </div>
      </div>

      <div className="subtabs-bar" role="tablist" aria-label="Раздел инспектора">
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'dept'}
          className={`subtab-btn ${effectiveTab === 'dept' ? 'is-active' : ''}`}
          onClick={() => setDrawerTab('dept')}
        >
          ДАШБОРД
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'agents'}
          className={`subtab-btn ${effectiveTab === 'agents' ? 'is-active' : ''}`}
          onClick={() => setDrawerTab('agents')}
        >
          АГЕНТЫ ({visibleAgents.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'sandbox'}
          className={`subtab-btn ${effectiveTab === 'sandbox' ? 'is-active' : ''}`}
          onClick={() => setDrawerTab('sandbox')}
        >
          СЦЕНАРИИ
        </button>
      </div>

      {effectiveTab === 'dept' && (
        <div className="agents-section">
          {activeDepartment === 'all' && (
            <div className="dept-mini-switcher">
              {['rnd', 'content', 'bots', 'ops'].map((dId) => (
                <button
                  key={dId}
                  type="button"
                  className={`zone-pill-btn ${showDeptDashboard === dId ? 'is-active' : ''}`}
                  onClick={() => onSelectDepartment(dId)}
                >
                  {DEPARTMENTS[dId].label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="open-full-board-btn"
            onClick={() => onOpenDepartmentBoard?.(showDeptDashboard)}
          >
            ⛶ ОТКРЫТЬ ПОЛНЫЙ ДАШБОРД ({DEPARTMENTS[showDeptDashboard]?.label?.toUpperCase() || 'ОТДЕЛ'}) ↗
          </button>
          <DepartmentDashboardPanel
            deptId={showDeptDashboard}
            feed={feed}
            selectedProjectSlug={selectedProjectSlug}
            searchQuery={searchQuery}
            onSelectProject={onSelectProject}
          />
        </div>
      )}

      {effectiveTab === 'agents' && (
        <div className="agents-section">
          <div className="section-head">
            TEAM ({visibleAgents.length})
          </div>
          <ul className="agent-table">
            {visibleAgents.map((agent) => {
              const isSelected = selectedAgentId === agent.id;
              return (
                <li key={agent.id} className="agent-table-item">
                  <button
                    type="button"
                    className={`agent-line-btn ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectAgent(agent.id)}
                  >
                    <span className="agent-code-name">
                      {agent.code} // {agent.name}
                    </span>
                    <span className="agent-station-text">
                      · {agent.statusText || agent.state.toUpperCase()}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {selectedAgent && (
            <div className="dispatch-box">
              <div className="dispatch-title">
                DISPATCH {selectedAgent.name} ({selectedAgent.department.toUpperCase()}) — {selectedAgent.task}
              </div>
              <div className="zone-pills">
                {Object.values(STATIONS)
                  .filter((st) => activeDepartment === 'all' || st.department === activeDepartment)
                  .slice(0, 6)
                  .map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={`zone-pill-btn ${selectedAgent.targetStation === st.id ? 'is-active' : ''}`}
                      onClick={() => onAssignStation(selectedAgent.id, st.id)}
                    >
                      {st.label}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {effectiveTab === 'sandbox' && (
        <div className="agents-section">
          <div className="section-head">
            INTER-DEPT SCENARIOS {scenarioState.running ? '· RUNNING' : ''}
          </div>
          <div className="scenario-list">
            {DEMO_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`sandbox-btn ${scenarioState.activeId === sc.id ? 'is-active' : ''}`}
                onClick={() => onRunScenario(sc.id)}
              >
                ▶ {sc.title}
              </button>
            ))}
          </div>
          <ul className="log-feed">
            {logs.slice(0, 6).map((entry, idx) => (
              <li key={`${entry.ts}-${idx}`} className="log-item">
                <span className="log-ts">{entry.ts}</span>
                <span>{entry.msg}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className="inspector-footer">
        <div className="footer-actions-row">
          <div className="footer-btn-pair">
            <button type="button" className="swiss-btn" onClick={onExportData}>
              ЭКСПОРТ JSON
            </button>
            <button type="button" className="swiss-btn" onClick={onRebootInstance}>
              ПЕРЕЗАПУСК
            </button>
          </div>
          <span className="sync-caption">ОБНОВЛЕНО: {lastSyncSec}С НАЗАД</span>
        </div>

        <div className="footer-links-row">
          <a
            href={brand?.telegramUrl || 'https://t.me/aidevsecopsbot'}
            target="_blank"
            rel="noopener noreferrer"
            className="telegram-cta"
          >
            {brand?.telegramLabel || 'Telegram @aidevsecopsbot'}
          </a>
          <a
            href={brand?.githubUrl || 'https://github.com/LookForExcuses'}
            target="_blank"
            rel="noopener noreferrer"
            className="swiss-btn"
          >
            GITHUB
          </a>
        </div>
      </footer>
    </aside>
  );
}
