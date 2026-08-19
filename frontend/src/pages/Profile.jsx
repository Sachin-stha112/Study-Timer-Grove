import { useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  ListPlus,
  CheckCircle2,
  Trash2,
  Flame,
  Coffee,
  Settings2,
} from 'lucide-react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import Heatmap from '../components/Heatmap';

const ACTIVITY_ICON = {
  signup: UserPlus,
  login: LogIn,
  task_added: ListPlus,
  task_completed: CheckCircle2,
  task_deleted: Trash2,
  focus_completed: Flame,
  short_break_completed: Coffee,
  long_break_completed: Coffee,
  settings_updated: Settings2,
};

function formatHours(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Profile() {
  const { user } = useAuth();
  const [heatmap, setHeatmap] = useState(null);
  const [summary, setSummary] = useState(null);
  const [activity, setActivity] = useState([]);
  const location = useLocation();

  const fetchData = useCallback(() => {
    client.get('/sessions/stats/heatmap?months=6').then((res) => setHeatmap(res.data));
    client.get('/sessions/stats/summary').then((res) => setSummary(res.data));
    client.get('/activity?limit=25').then((res) => setActivity(res.data.activity));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, location.key]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <div className="glass fade-up flex flex-col items-center gap-3 rounded-3xl p-8 text-center sm:flex-row sm:text-left">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-2xl font-semibold text-ink"
          style={{ backgroundColor: user?.avatarColor || '#2f674f' }}
        >
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-2xl text-white">{user?.name}</h1>
          <p className="text-sm text-mist">{user?.email}</p>
          <p className="mt-1 text-xs text-mist">
            Studying since {user ? new Date(user.createdAt).toLocaleDateString('default', { month: 'long', year: 'numeric' }) : ''}
          </p>
        </div>
        {summary && (
          <div className="ml-auto grid grid-cols-3 gap-4 text-center sm:mt-0">
            <div>
              <p className="font-display text-xl text-mint">{formatHours(summary.totalMinutes)}</p>
              <p className="text-[11px] uppercase tracking-wide text-mist">Lifetime</p>
            </div>
            <div>
              <p className="font-display text-xl text-mint">{summary.totalSessions}</p>
              <p className="text-[11px] uppercase tracking-wide text-mist">Sessions</p>
            </div>
            <div>
              <p className="font-display text-xl text-mint">{formatHours(summary.monthMinutes)}</p>
              <p className="text-[11px] uppercase tracking-wide text-mist">This month</p>
            </div>
          </div>
        )}
      </div>

      <div className="glass fade-up rounded-3xl p-6">
        <h2 className="mb-4 font-display text-lg text-mint">Study activity</h2>
        {heatmap ? (
          <Heatmap minutesByDay={heatmap.minutesByDay} since={heatmap.since} />
        ) : (
          <p className="text-sm text-mist">Loading…</p>
        )}
      </div>

      <div className="glass fade-up rounded-3xl p-6">
        <h2 className="mb-4 font-display text-lg text-mint">Recent activity</h2>
        <ul className="flex flex-col gap-1">
          {activity.length === 0 && <p className="text-sm text-mist">No activity yet — start a session!</p>}
          {activity.map((a) => {
            const Icon = ACTIVITY_ICON[a.type] || Flame;
            return (
              <li key={a._id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm hover:bg-white/5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-mint">
                  <Icon size={15} />
                </div>
                <span className="flex-1 text-white">{a.message}</span>
                <span className="font-mono text-xs text-mist">{timeAgo(a.createdAt)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
