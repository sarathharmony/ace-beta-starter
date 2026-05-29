export interface Task {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export async function fetchTasks(): Promise<Task[]> {
  return handle<Task[]>(await fetch('/api/tasks'));
}

export async function createTask(title: string): Promise<Task> {
  return handle<Task>(
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    }),
  );
}

export async function deleteTask(id: string): Promise<void> {
  await handle<void>(
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' }),
  );
}
