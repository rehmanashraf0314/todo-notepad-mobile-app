import * as SQLite from 'expo-sqlite';

export const dbInstance = SQLite.openDatabaseSync('todo_notepad.db');

export const initDatabase = () => {
  // Create tables if they don't exist (without new columns first, for safety)
  dbInstance.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      password TEXT NOT NULL
    );
  `);

  dbInstance.execSync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task TEXT NOT NULL,
      due_date TEXT
    );
  `);

  dbInstance.execSync(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Migration: safely add columns if they don't exist yet.
  // SQLite doesn't support "ADD COLUMN IF NOT EXISTS", so we check
  // the table info first and only alter if the column is missing.
  const columns = dbInstance.getAllSync(`PRAGMA table_info(todos);`);
  const hasCreatedAt = columns.some((col) => col.name === 'created_at');
  const hasDueDate = columns.some((col) => col.name === 'due_date');
  const hasCompleted = columns.some((col) => col.name === 'completed');
  const hasPriority = columns.some((col) => col.name === 'priority');

  const noteColumns = dbInstance.getAllSync(`PRAGMA table_info(notes);`);
  const notesHasCreatedAt = noteColumns.some((col) => col.name === 'created_at');
  const notesHasPinned = noteColumns.some((col) => col.name === 'pinned');

  if (!hasCreatedAt) {
    dbInstance.execSync(`ALTER TABLE todos ADD COLUMN created_at TEXT NOT NULL DEFAULT '';`);
  }

  if (!hasDueDate) {
    dbInstance.execSync(`ALTER TABLE todos ADD COLUMN due_date TEXT;`);
  }

  if (!hasCompleted) {
    dbInstance.execSync(`ALTER TABLE todos ADD COLUMN completed INTEGER NOT NULL DEFAULT 0;`);
  }

  if (!hasPriority) {
    dbInstance.execSync(`ALTER TABLE todos ADD COLUMN priority TEXT NOT NULL DEFAULT 'normal';`);
  }

  if (!notesHasCreatedAt) {
    try {
      dbInstance.execSync(`ALTER TABLE notes ADD COLUMN created_at TEXT NOT NULL DEFAULT '';`);
    } catch (e) {
      // ignore if table is newly created or column exists
    }
  }

  if (!notesHasPinned) {
    try {
      dbInstance.execSync(`ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0;`);
    } catch (e) {
      // ignore if table is newly created or column exists
    }
  }
};

try {
  initDatabase();
  console.log('Database initialized successfully.');
} catch (error) {
  console.error('Database initialization failed:', error);
}

export const getExistingUser = () => {
  return dbInstance.getFirstSync('SELECT * FROM users LIMIT 1;');
};

export const registerUser = (username, password) => {
  dbInstance.runSync(
    'INSERT INTO users (username, password) VALUES (?, ?);',
    [username, password]
  );
};

// ---------- Todos ----------

export const saveTodo = (taskText, dateTimeString, dueDate = null, priority = 'normal') => {
  return dbInstance.runSync(
    'INSERT INTO todos (task, created_at, due_date, priority) VALUES (?, ?, ?, ?);',
    [taskText, dateTimeString, dueDate, priority]
  );
};

export const listTodos = () => {
  return dbInstance.getAllSync('SELECT * FROM todos ORDER BY id DESC;');
};

export const deleteTodo = (id) => {
  dbInstance.runSync('DELETE FROM todos WHERE id = ?;', [id]);
};

export const updateTodo = (id, taskText, dueDate, priority = 'normal') => {
  dbInstance.runSync(
    'UPDATE todos SET task = ?, due_date = ?, priority = ? WHERE id = ?;',
    [taskText, dueDate, priority, id]
  );
};

export const toggleTodoCompleted = (id, completed) => {
  dbInstance.runSync(
    'UPDATE todos SET completed = ? WHERE id = ?;',
    [completed ? 1 : 0, id]
  );
};

export const clearCompletedTodos = () => {
  dbInstance.runSync('DELETE FROM todos WHERE completed = 1;');
};

// ---------- Notes ----------

export const saveNote = (content, createdAt) => {
  return dbInstance.runSync(
    'INSERT INTO notes (content, created_at) VALUES (?, ?);',
    [content, createdAt]
  );
};

export const listNotes = () => {
  // Pinned notes float to the top, newest first within each group.
  return dbInstance.getAllSync('SELECT * FROM notes ORDER BY pinned DESC, id DESC;');
};

export const deleteNote = (id) => {
  dbInstance.runSync('DELETE FROM notes WHERE id = ?;', [id]);
};

export const updateNote = (id, content) => {
  dbInstance.runSync('UPDATE notes SET content = ? WHERE id = ?;', [content, id]);
};

export const getNoteById = (id) => {
  return dbInstance.getFirstSync('SELECT * FROM notes WHERE id = ? LIMIT 1;', [id]);
};

export const toggleNotePinned = (id, pinned) => {
  dbInstance.runSync('UPDATE notes SET pinned = ? WHERE id = ?;', [pinned ? 1 : 0, id]);
};

export const resetPassword = (newPassword) => {
  dbInstance.runSync(
    'UPDATE users SET password = ? WHERE id = 1;',
    [newPassword]
  );
};