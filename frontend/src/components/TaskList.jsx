import { useState } from 'react';
import { Plus, Check, Trash2, Circle } from 'lucide-react';

export default function TaskList({ tasks, activeTaskId, onSelectTask, onAdd, onToggle, onDelete, unfocused }) {
  const [title, setTitle] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim());
    setTitle('');
  };

  return (
    <div className={`glass w-full max-w-sm rounded-3xl p-5 ${unfocused ? 'unfocused' : ''}`}>
      <h3 className="mb-3 font-display text-lg text-mint">Tasks</h3>

      <form onSubmit={submit} className="mb-4 flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you working on?"
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-mist/60 outline-none focus:border-mint/50"
        />
        <button
          type="submit"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-light"
        >
          <Plus size={18} />
        </button>
      </form>

      <ul className="scrollbar-thin flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-1">
        {tasks.length === 0 && (
          <li className="py-6 text-center text-sm text-mist">No tasks yet — add your first one above.</li>
        )}
        {tasks.map((t) => (
          <li
            key={t._id}
            onClick={() => onSelectTask(t._id)}
            className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition ${
              activeTaskId === t._id ? 'bg-primary/25 ring-1 ring-mint/30' : 'hover:bg-white/5'
            }`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle(t);
              }}
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                t.completed ? 'border-mint bg-mint text-ink' : 'border-mist/50 text-transparent'
              }`}
            >
              <Check size={12} strokeWidth={3} />
            </button>
            <span className={`flex-1 truncate ${t.completed ? 'text-mist line-through' : 'text-white'}`}>
              {t.title}
            </span>
            <span className="flex items-center gap-0.5 font-mono text-[11px] text-mist">
              <Circle size={8} fill="currentColor" />
              {t.pomodorosCompleted}/{t.estimatedPomodoros}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(t._id);
              }}
              className="ml-1 text-mist opacity-0 transition hover:text-red-400 group-hover:opacity-100"
            >
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
