const DAY_MS = 24 * 60 * 60 * 1000;

function levelFor(minutes) {
  if (!minutes) return 0;
  if (minutes < 25) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

const LEVEL_COLORS = [
  'rgba(255,255,255,0.06)',
  'rgba(169, 232, 196, 0.25)',
  'rgba(169, 232, 196, 0.45)',
  'rgba(79, 143, 108, 0.85)',
  '#a9e8c4',
];

export default function Heatmap({ minutesByDay, since }) {
  const start = new Date(since);
  // align to the previous Sunday so weeks form clean columns
  const startAligned = new Date(start);
  startAligned.setDate(start.getDate() - start.getDay());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalDays = Math.round((today - startAligned) / DAY_MS) + 1;
  const totalWeeks = Math.ceil(totalDays / 7);

  const weeks = [];
  for (let w = 0; w < totalWeeks; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(startAligned.getTime() + (w * 7 + d) * DAY_MS);
      if (date > today) {
        days.push(null);
        continue;
      }
      const key = date.toISOString().slice(0, 10);
      days.push({ date: key, minutes: minutesByDay[key] || 0 });
    }
    weeks.push(days);
  }

  const monthLabels = [];
  let lastMonth = null;
  weeks.forEach((week, i) => {
    const firstValid = week.find(Boolean);
    if (!firstValid) return;
    const month = new Date(firstValid.date).getMonth();
    if (month !== lastMonth) {
      monthLabels.push({ index: i, label: new Date(firstValid.date).toLocaleString('default', { month: 'short' }) });
      lastMonth = month;
    }
  });

  return (
    <div className="scrollbar-thin overflow-x-auto pb-2">
      <div className="relative mb-1 h-4 min-w-[600px]">
        {monthLabels.map(({ index, label }) => (
          <span
            key={index}
            className="absolute font-mono text-[10px] text-mist"
            style={{ left: `${index * 14}px` }}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="flex min-w-[600px] gap-[3px]">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day, di) =>
              day ? (
                <div
                  key={di}
                  title={`${day.date}: ${day.minutes} min`}
                  className="h-[11px] w-[11px] rounded-[3px] transition hover:ring-1 hover:ring-mint/60"
                  style={{ backgroundColor: LEVEL_COLORS[levelFor(day.minutes)] }}
                />
              ) : (
                <div key={di} className="h-[11px] w-[11px]" />
              )
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-mist">
        <span>Less</span>
        {LEVEL_COLORS.map((c, i) => (
          <div key={i} className="h-[10px] w-[10px] rounded-[2px]" style={{ backgroundColor: c }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
