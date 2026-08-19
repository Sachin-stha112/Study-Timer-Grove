import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Flame, Clock, CalendarDays, ListChecks } from "lucide-react";
import client from "../api/client";

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="glass fade-up flex flex-col gap-2 rounded-2xl p-5">
      <div className="flex items-center gap-2 text-mist">
        <Icon size={16} />
        <span className="text-xs uppercase tracking-wide">{label}</span>
      </div>
      <span className="font-display text-3xl text-white">{value}</span>
      {sub && <span className="text-xs text-mist">{sub}</span>}
    </div>
  );
}

function formatHours(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="text-mist">{label}</p>
      <p className="font-mono text-mint">{payload[0].value} min</p>
    </div>
  );
}

export default function Dashboard() {
  const [daily, setDaily] = useState([]);
  const [summary, setSummary] = useState(null);
  const [tasks, setTasks] = useState([]);
  const location = useLocation();

  const fetchData = useCallback(() => {
    client.get("/sessions/stats/daily?days=14").then((res) => {
      setDaily(
        res.data.days.map((d) => ({
          ...d,
          label: new Date(d.date).toLocaleDateString("default", {
            weekday: "short",
          }),
        })),
      );
    });
    client.get("/sessions/stats/summary").then((res) => setSummary(res.data));
    client.get("/tasks").then((res) => setTasks(res.data.tasks));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, location.key]);

  const pendingTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <div className="fade-up">
        <h1 className="font-display text-3xl text-white">Dashboard</h1>
        <p className="text-sm text-mist">
          A look at your study rhythm over the last two weeks.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          icon={Clock}
          label="Today"
          value={summary ? formatHours(summary.todayMinutes) : "—"}
        />
        <StatCard
          icon={CalendarDays}
          label="This week"
          value={summary ? formatHours(summary.weekMinutes) : "—"}
        />
        <StatCard
          icon={Flame}
          label="This month"
          value={summary ? formatHours(summary.monthMinutes) : "—"}
        />
        <StatCard
          icon={ListChecks}
          label="Total sessions"
          value={summary ? summary.totalSessions : "—"}
          sub={summary ? formatHours(summary.totalMinutes) + " lifetime" : ""}
        />
      </div>

      <div className="glass fade-up rounded-3xl p-6">
        <h2 className="mb-4 font-display text-lg text-mint">
          Focus minutes, last 14 days
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={daily} margin={{ left: -20, right: 10, top: 10 }}>
              <defs>
                <linearGradient id="minutesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a9e8c4" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#a9e8c4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#93a39b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#93a39b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="minutes"
                stroke="#a9e8c4"
                strokeWidth={2}
                fill="url(#minutesFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass fade-up rounded-3xl p-6">
        <h2 className="mb-3 font-display text-lg text-mint">Open tasks</h2>
        {pendingTasks.length === 0 ? (
          <p className="text-sm text-mist">Nothing pending, Great Job</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {pendingTasks.map((t) => (
              <li
                key={t._id}
                className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-sm"
              >
                <span className="text-white">{t.title}</span>
                <span className="font-mono text-xs text-mist">
                  {t.pomodorosCompleted}/{t.estimatedPomodoros} pomodoros
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
