import { useState } from 'react';
import { Settings2, Volume2, VolumeX, X } from 'lucide-react';

const SOUND_OPTIONS = [
  { id: 'chime', label: 'Chime' },
  { id: 'bell', label: 'Bell' },
  { id: 'soft', label: 'Soft' },
];

function NumberField({ label, value, onChange, min = 1, max = 180 }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm text-mist">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-20 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-right font-mono text-white outline-none focus:border-mint/50"
      />
    </label>
  );
}

export default function SettingsPanel({ settings, onSave, onPreviewSound }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(settings);

  const update = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const save = () => {
    onSave(draft);
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => {
          setDraft(settings);
          setOpen(true);
        }}
        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-mist transition hover:text-mint"
      >
        <Settings2 size={15} />
        Customize
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="glass fade-up w-full max-w-sm rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl text-mint">Timer settings</h3>
              <button onClick={() => setOpen(false)} className="text-mist hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <NumberField
                label="Focus duration (min)"
                value={draft.focusMinutes}
                onChange={(v) => update({ focusMinutes: v })}
              />
              <NumberField
                label="Short break (min)"
                value={draft.shortBreakMinutes}
                onChange={(v) => update({ shortBreakMinutes: v })}
                max={60}
              />
              <NumberField
                label="Long break (min)"
                value={draft.longBreakMinutes}
                onChange={(v) => update({ longBreakMinutes: v })}
                max={90}
              />
              <NumberField
                label="Rounds before long break"
                value={draft.roundsBeforeLongBreak}
                onChange={(v) => update({ roundsBeforeLongBreak: v })}
                min={1}
                max={12}
              />

              <div className="mt-2 flex items-center justify-between text-sm text-mist">
                <span>Alarm sound</span>
                <button
                  onClick={() => update({ soundEnabled: !draft.soundEnabled })}
                  className="text-mint"
                  title={draft.soundEnabled ? 'Sound on' : 'Sound off'}
                >
                  {draft.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
                </button>
              </div>

              <div className="flex gap-2">
                {SOUND_OPTIONS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      update({ alarmSound: s.id });
                      onPreviewSound(s.id);
                    }}
                    className={`flex-1 rounded-xl border px-2 py-1.5 text-xs transition ${
                      draft.alarmSound === s.id
                        ? 'border-mint/60 bg-mint/10 text-mint'
                        : 'border-white/10 text-mist hover:border-white/20'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={save}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-primary to-mint-dim py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              Save settings
            </button>
          </div>
        </div>
      )}
    </>
  );
}
