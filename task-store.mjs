export function createTaskStore(initial = []) {
  let tasks = initial.map(task => ({...task}));
  let nextId = Math.max(0, ...tasks.map(task => task.id)) + 1;
  let editing = null;
  return {
    get tasks() { return tasks.map(task => ({...task})); },
    get editing() { return editing && {...editing}; },
    add(title) {
      if (typeof title !== 'string' || !title.trim()) return false;
      tasks.push({id: nextId++, title: title.trim(), completed: false});
      return true;
    },
    toggle(id) {
      const task = tasks.find(item => item.id === id);
      if (task) task.completed = !task.completed;
    },
    startEditing(id) {
      const task = tasks.find(item => item.id === id);
      editing = task ? {...task} : null;
    },
    save(title) {
      if (!editing || typeof title !== 'string' || !title.trim()) return false;
      const task = tasks.find(item => item.id === editing.id);
      if (!task) return false;
      task.title = title.trim();
      editing = null;
      return true;
    },
    cancel() { editing = null; },
    remove(id) {
      tasks = tasks.filter(task => task.id !== id);
      if (editing?.id === id) editing = null;
    }
  };
}
export async function fetchTasks(fetcher = fetch) {
  const response = await fetcher('/api/tasks');
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const data = await response.json();
  if (!Array.isArray(data) || data.some(task => !task || !Number.isSafeInteger(task.id) ||
      typeof task.title !== 'string' || typeof task.completed !== 'boolean') ||
      new Set(data.map(task => task.id)).size !== data.length) throw new TypeError('Invalid tasks');
  return createTaskStore(data);
}
