import { FormEvent, useEffect, useState } from 'react';
import { createTask, deleteTask, fetchTasks, Task } from './api';

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setError(null);
      setTasks(await fetchTasks());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleAdd(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    try {
      setError(null);
      const created = await createTask(trimmed);
      setTasks((prev) => [created, ...prev]);
      setTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task');
    }
  }

  async function handleDelete(id: string) {
    try {
      setError(null);
      await deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  }

  return (
    <main className="app">
      <header className="app__header">
        <h1>ACE Beta Starter</h1>
        <p className="app__subtitle">
          NestJS API on <code>:4000</code> · React + Vite UI on <code>:5173</code>
        </p>
      </header>

      <form className="task-form" onSubmit={handleAdd}>
        <input
          className="task-form__input"
          type="text"
          value={title}
          placeholder="Add a task…"
          onChange={(event) => setTitle(event.target.value)}
          aria-label="Task title"
        />
        <button className="task-form__button" type="submit">
          Add
        </button>
      </form>

      {error && <p className="app__error">{error}</p>}

      {loading ? (
        <p className="app__muted">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="app__muted">No tasks yet. Add one above.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className="task-list__item">
              <span className="task-list__title">{task.title}</span>
              <button
                className="task-list__delete"
                type="button"
                onClick={() => handleDelete(task.id)}
                aria-label={`Delete ${task.title}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="app__footer">
        Powered by ACE — services declared in <code>ace.json</code>.
      </footer>
    </main>
  );
}
