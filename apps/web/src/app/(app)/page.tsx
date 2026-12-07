'use client';
import Link from 'next/link';
import { useApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { BarChart, HalfDonut, LineChart, Ring } from '@/components/charts';
import { Icon, IconName } from '@/components/icons';
import { Card, ErrorNote, Loading, Tile } from '@/components/ui';
import { dateTime } from '@/lib/format';
import { TodoCard } from '@/components/todo';

interface Dash {
  role: string;
  tiles: { key: string; label: string; value: number; total?: number; unit?: string; tone?: string }[];
  charts?: Record<string, any[]>;
  lists?: { upcoming_sessions?: { id: string; title: string; starts_at: string; ends_at: string; programme_code: string; programme_title?: string; classroom?: string; location?: string }[] };
}

const TILE_ICON: Record<string, IconName> = {
  trainees: 'users', employees: 'users', courses: 'book', programmes: 'folder', upcoming: 'calendar', ongoing: 'clock', completed: 'check', history: 'check', active: 'clock',
  certificates_issued: 'award', certificates: 'award', valid: 'award', pass_rate: 'shield', passed: 'shield', performance: 'chart', training_hours: 'clock', attendance: 'attendance',
  assessments: 'file', pending_marking: 'edit', results: 'chart', progress: 'chart', revenue: 'card', month_revenue: 'card', year_revenue: 'card', expiring: 'clock', certificates_expiring: 'clock', outstanding: 'alert', overdue: 'alert', open_invoices: 'file',
};

function greeting() {
  const h = new Date().getUTCHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Dashboard() {
  const { me, can, is } = useAuth();
  const { data, error, loading } = useApi<Dash>('/dashboard');
  const first = me.full_name.split(' ')[0];
  const glance = is('trainee') ? [] : (data?.tiles ?? []).filter((t) => ['upcoming', 'ongoing', 'pending_marking', 'active', 'overdue'].includes(t.key)).slice(0, 3);
  const progress = is('trainee') ? data?.tiles.find((t) => t.key === 'progress') : undefined;
  const c = data?.charts ?? {};
  const month = (rows?: any[]) => (rows ?? []).map((r) => ({ ...r, value: Number(r.value), collected: Number(r.collected ?? 0), billed: Number(r.billed ?? 0) }));
  const named = (rows?: any[]) => (rows ?? []).map((r) => ({ label: r.label, value: Number(r.value) }));

  return (
    <>
      <section className="welcome">
        <div className="welcome-text">
          <span className="eyebrow">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1>{greeting()}, <span className="accent">{first}</span></h1>
          <p>{is('trainee') ? 'Your training at a glance.' : is('org_admin') ? `Training for ${me.organization?.name ?? 'your organisation'}.` : 'What is happening across training today.'}</p>
          <div className="row" style={{ marginTop: 6 }}>
            {can('programmes:write') && <Link href="/programmes?new=1" className="btn">New programme</Link>}
            {can('courses:write') && <Link href="/courses?new=1" className="btn outline">New course</Link>}
            {is('trainee') && <Link href="/checkin" className="btn">Check in to a class</Link>}
          </div>
        </div>
        {glance.length > 0 && (
          <div className="welcome-stats">{glance.map((t) => <div key={t.key}><b className="mono">{t.value.toLocaleString('en-GB')}</b><span>{t.label}</span></div>)}</div>
        )}
        {progress && (
          <div className="welcome-ring">
            <Ring value={progress.value} size={128} stroke={12} label={`Course progress ${Math.round(progress.value)} per cent`}><span><b>{Math.round(progress.value)}</b><small>%</small></span></Ring>
            <span className="muted">Course progress</span>
          </div>
        )}
      </section>
      <ErrorNote error={error} />
      {loading && !data && <Loading />}
      {data && (
        <div className="stack" style={{ gap: 20 }}>
          <TodoCard />
          <div className="grid c4">{data.tiles.map((t) => <Tile key={t.key} name={t.label} value={t.value} total={t.total} unit={t.unit} tone={t.tone} icon={TILE_ICON[t.key]} />)}</div>

          {data.lists?.upcoming_sessions && (
            <Card title="Coming up" actions={<Link href="/calendar" className="btn ghost sm">Open calendar</Link>} flush>
              {data.lists.upcoming_sessions.length === 0 ? <div className="empty muted">No sessions scheduled.</div> : (
                <ul className="rows">{data.lists.upcoming_sessions.map((s) => {
                  const d = new Date(s.starts_at);
                  return (
                    <li key={s.id}>
                      <span className="date-chip"><b>{d.toLocaleDateString('en-GB', { day: '2-digit', timeZone: 'UTC' })}</b><small>{d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}</small></span>
                      <span className="rows-text"><b>{s.title}</b><span className="muted">{s.programme_title ?? s.programme_code}</span></span>
                      <span className="rows-when">{dateTime(s.starts_at)}<span className="muted">{s.classroom ?? s.location ?? ''}</span></span>
                      {can('attendance:write') && <Link href={`/attendance/${s.id}`} className="btn outline sm">Roster</Link>}
                    </li>
                  );
                })}</ul>
              )}
            </Card>
          )}

          {c.enrollments_by_month && (
            <div className="grid charts">
              <Card title="Registrations, last 12 months"><BarChart data={month(c.enrollments_by_month)} series={[{ key: 'value', label: 'Registrations' }]} /></Card>
              <Card title="Certificates by category"><HalfDonut data={named(c.certificates_by_category)} /></Card>
            </div>
          )}
          {(c.revenue_by_month?.length ?? 0) > 0 && (
            <div className="grid charts">
              <Card title={is('finance_officer') ? 'Billed and collected' : 'Revenue and billing'}><LineChart data={month(c.revenue_by_month)} series={[{ key: 'billed', label: 'Billed' }, { key: 'collected', label: 'Collected' }]} /></Card>
              <Card title={c.invoices_by_status ? 'Invoices by status' : 'Trainees by organisation'}><HalfDonut data={named(c.invoices_by_status ?? c.trainees_by_organization)} /></Card>
            </div>
          )}
          {!c.revenue_by_month?.length && c.trainees_by_organization && <div className="grid c2"><Card title="Trainees by organisation"><HalfDonut data={named(c.trainees_by_organization)} /></Card></div>}
          {c.training_by_course && <div className="grid c2"><Card title="Training by course"><HalfDonut data={named(c.training_by_course)} /></Card></div>}
        </div>
      )}
    </>
  );
}
