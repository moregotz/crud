import { useCallback, useEffect, useState } from 'react';
import type { Note } from './components/NoteCard/NoteCard';
import { NotesForm } from './components/NotesForm/NotesForm';
import { NotesList } from './components/NotesList/NotesList';

const NOTES_URL = '/notes';

const NETWORK_ERROR_MESSAGE =
  'Нет соединения с сервером';

  async function request(url: string, init?: RequestInit): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  return response;
}

function isNote(value: unknown): value is Note {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<Note>;
  return typeof candidate.id === 'number' && typeof candidate.content === 'string';
}

async function fetchNotes(): Promise<Note[]> {
  const response = await request(NOTES_URL, {
    headers: { Accept: 'application/json' },
  });

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('Некорректный ответ сервера');
  }

  if (!Array.isArray(data) || !data.every(isNote)) {
    throw new Error('Неверный формат данных от сервера');
  }

  return data;
}

async function createNote(content: string): Promise<void> {
  await request(NOTES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ id: 0, content }),
  });
}

async function deleteNote(id: number): Promise<void> {
  await request(`${NOTES_URL}/${id}`, { method: 'DELETE' });
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"
      />
    </svg>
  );
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const fetchedNotes = await fetchNotes();
      setNotes(fetchedNotes);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Не удалось загрузить заметки'));
    } finally {
      setIsLoading(false);
    }
  }, []);

    useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

   const handleRefresh = () => {
    setActionError(null);
    void loadNotes();
  };
 const handleAddNote = async (content: string) => {
    setActionError(null);
       await createNote(content);
    await loadNotes();
  };
   const handleDeleteNote = async (id: number) => {
    setActionError(null);
    setDeletingId(id);
    try {
      await deleteNote(id);
      await loadNotes();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Не удалось удалить заметку'));
    } finally {
      setDeletingId(null);
    }
  };

  const isInitialLoading = isLoading && notes.length === 0;
  const isInitialError = loadError !== null && notes.length === 0;
  const isEmpty = !isLoading && loadError === null && notes.length === 0;

  return (
    <main className="page">
      <header className="page__header">
        <h1 className="page__title">Заметки</h1>
        <button
          type="button"
          className={`icon-button icon-button--refresh${isLoading ? ' is-spinning' : ''}`}
          onClick={handleRefresh}
          disabled={isLoading}
          aria-label="Обновить список заметок"
          title="Обновить список"
        >
          <RefreshIcon />
        </button>
      </header>

      {actionError && (
        <div className="feedback" role="alert">
          <span>{actionError}</span>
        </div>
      )} 
          {loadError && notes.length > 0 && (
        <div className="feedback" role="alert">
          <span>{loadError}</span>
          <button type="button" className="feedback__retry" onClick={handleRefresh}>
            Повторить
          </button>
        </div>
      )}

      <section className="notes-section" aria-busy={isLoading}>
        {isInitialLoading && (
          <div className="loader" role="status">
            <span className="loader__spinner" aria-hidden="true" />
          </div>
        )}

        {isInitialError && (
          <div className="state" role="alert">
            <p className="state__text state__text--error">{loadError}</p>
            <button type="button" className="state__retry" onClick={handleRefresh}>
              Обновить
            </button>
          </div>
        )}

        {notes.length > 0 && (
          <NotesList notes={notes} deletingId={deletingId} onDelete={handleDeleteNote} />
        )}
      </section>

      <NotesForm onAdd={handleAddNote} />
    </main>
  );
}
