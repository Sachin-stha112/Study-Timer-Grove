const MODE_LABEL = {
  focus: 'Focus',
  short_break: 'Short break',
  long_break: 'Long break',
};

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

export default function TimerRing({ mode, secondsLeft, totalSeconds, isRunning }) {
  const radius = 130;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const offset = circumference * (1 - progress);

  return (
    <div className="relative flex h-[300px] w-[300px] items-center justify-center">
      <svg width="300" height="300" viewBox="0 0 300 300" className="-rotate-90">
        <circle cx="150" cy="150" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx="150"
          cy="150"
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a9e8c4" />
            <stop offset="100%" stopColor="#2f674f" />
          </linearGradient>
        </defs>
      </svg>

      <div className={`absolute flex flex-col items-center ${isRunning ? '' : ''}`}>
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-mist">{MODE_LABEL[mode]}</span>
        <span className="font-display text-6xl font-medium tabular-nums text-white">{formatTime(secondsLeft)}</span>
        <span className="mt-1 text-xs text-mist">{isRunning ? 'in progress' : 'paused'}</span>
      </div>
    </div>
  );
}
