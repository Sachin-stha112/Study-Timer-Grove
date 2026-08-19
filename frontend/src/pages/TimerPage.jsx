import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useTimer } from '../context/TimerContext';
import TimerRing from '../components/TimerRing';
import TaskList from '../components/TaskList';
import SettingsPanel from '../components/SettingsPanel';
import { playAlarm, unlockAudio } from '../utils/alarm';

const MODE_TITLES = { focus: 'Focus', short_break: 'Short Break', long_break: 'Long Break' };

export default function TimerPage() {
  const {
    mode,
    round,
    isRunning,
    secondsLeft,
    totalSeconds,
    tasks,
    activeTaskId,
    activeTask,
    settings,
    MODES,
    toggleRun,
    reset,
    skip,
    switchMode,
    addTask,
    toggleTask,
    deleteTask,
    saveSettings,
    setActiveTaskId,
  } = useTimer();

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-10">
      <div className="fade-up flex flex-col items-center gap-2 text-center">
        <h1 className="font-display text-3xl text-white">{MODE_TITLES[mode]} session</h1>
        <p className="text-sm text-mist">
          Round {round} · {activeTask ? `Working on "${activeTask.title}"` : 'No task selected'}
        </p>
      </div>

      <div className="glass fade-up flex flex-col items-center gap-6 rounded-[32px] px-10 py-10">
        <div className="flex gap-1 rounded-full bg-white/5 p-1">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium uppercase tracking-wide transition ${
                mode === m ? 'bg-primary text-white' : 'text-mist hover:text-mint'
              }`}
            >
              {MODE_TITLES[m]}
            </button>
          ))}
        </div>

        <div className={isRunning ? 'pulse-ring rounded-full' : ''}>
          <TimerRing mode={mode} secondsLeft={secondsLeft} totalSeconds={totalSeconds} isRunning={isRunning} />
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-mist transition hover:text-mint"
            title="Reset"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={toggleRun}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-mint-dim text-white shadow-lg transition hover:opacity-90"
            title={isRunning ? 'Pause' : 'Start'}
          >
            {isRunning ? <Pause size={26} /> : <Play size={26} className="ml-1" />}
          </button>
          <button
            onClick={skip}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-mist transition hover:text-mint"
            title="Skip"
          >
            <SkipForward size={18} />
          </button>
        </div>

        <SettingsPanel settings={settings} onSave={saveSettings} onPreviewSound={playAlarm} />
      </div>

      <TaskList
        tasks={tasks}
        activeTaskId={activeTaskId}
        onSelectTask={setActiveTaskId}
        onAdd={addTask}
        onToggle={toggleTask}
        onDelete={deleteTask}
        unfocused={isRunning}
      />
    </div>
  );
}
