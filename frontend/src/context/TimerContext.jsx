import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import client from '../api/client';
import { useAuth } from './AuthContext';
import { playAlarm, unlockAudio } from '../utils/alarm';

const TimerContext = createContext(null);

const MODES = ['focus', 'short_break', 'long_break'];

export function TimerProvider({ children }) {
  const { user, updateUser } = useAuth();
  const settings = user?.settings || {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    roundsBeforeLongBreak: 4,
    soundEnabled: true,
    alarmSound: 'chime',
  };

  const [mode, setMode] = useState('focus');
  const [round, setRound] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(settings.focusMinutes * 60);
  const [tasks, setTasks] = useState([]);
  const [activeTaskId, setActiveTaskId] = useState(null);

  const endTimeRef = useRef(null);
  const intervalRef = useRef(null);

  const durationFor = useCallback(
    (m) =>
      (m === 'focus'
        ? settings.focusMinutes
        : m === 'short_break'
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes) * 60,
    [settings]
  );

  const totalSeconds = durationFor(mode);

  useEffect(() => {
    if (!isRunning) setSecondsLeft(durationFor(mode));
  }, [mode, settings.focusMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, isRunning, durationFor]);

  useEffect(() => {
    client
      .get('/tasks')
      .then((res) => setTasks(res.data.tasks))
      .catch(() => {});
  }, []);

  const logSession = useCallback(
    async (finishedMode) => {
      try {
        await client.post('/sessions', {
          type: finishedMode,
          durationMinutes: durationFor(finishedMode) / 60,
          task: finishedMode === 'focus' ? activeTaskId : null,
        });
        if (finishedMode === 'focus' && activeTaskId) {
          const res = await client.patch(`/tasks/${activeTaskId}`, { incrementPomodoro: true });
          setTasks((prev) => prev.map((t) => (t._id === activeTaskId ? res.data.task : t)));
        }
      } catch (err) {
        console.warn('Could not log session', err);
      }
    },
    [activeTaskId, durationFor]
  );

  const advanceMode = useCallback(
    (finishedMode) => {
      if (finishedMode === 'focus') {
        const nextRound = round + 1;
        if (round % settings.roundsBeforeLongBreak === 0) {
          setMode('long_break');
        } else {
          setMode('short_break');
        }
        setRound(nextRound);
      } else {
        setMode('focus');
      }
    },
    [round, settings.roundsBeforeLongBreak]
  );

  const completeCurrentRef = useRef(null);
  completeCurrentRef.current = () => {
    setIsRunning(false);
    if (settings.soundEnabled) playAlarm(settings.alarmSound);
    logSession(mode);
    advanceMode(mode);
  };

  useEffect(() => {
    if (!isRunning) {
      clearInterval(intervalRef.current);
      return;
    }
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    intervalRef.current = setInterval(() => {
      const remaining = Math.round((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        setSecondsLeft(0);
        completeCurrentRef.current();
      } else {
        setSecondsLeft(remaining);
      }
    }, 250);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  const toggleRun = () => {
    unlockAudio();
    setIsRunning((r) => !r);
  };

  const reset = () => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  };

  const skip = () => {
    setIsRunning(false);
    advanceMode(mode);
  };

  const switchMode = (m) => {
    setIsRunning(false);
    setMode(m);
  };

  const addTask = async (title) => {
    const res = await client.post('/tasks', { title });
    setTasks((prev) => [res.data.task, ...prev]);
    if (!activeTaskId) setActiveTaskId(res.data.task._id);
  };

  const toggleTask = async (task) => {
    const res = await client.patch(`/tasks/${task._id}`, { completed: !task.completed });
    setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data.task : t)));
  };

  const deleteTask = async (id) => {
    await client.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const saveSettings = async (draft) => {
    const res = await client.put('/auth/settings', draft);
    updateUser(res.data.user);
  };

  const activeTask = tasks.find((t) => t._id === activeTaskId);

  const value = {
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
    durationFor,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimer must be used within TimerProvider');
  return ctx;
}
