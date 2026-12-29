import { useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';

type NotesFormProps = {
  onAdd: (content: string) => Promise<void>;
};

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
      <path
        d="M6.5 3.8v16.4L21.5 12 6.5 3.8z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NotesForm({ onAdd }: NotesFormProps) {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const trimmedContent = content.trim();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (trimmedContent.length === 0) {
      setError('Введите текст заметки!');
      return;
    }
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onAdd(trimmedContent);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось добавить заметку...');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const handleChange = (value: string) => {
    setContent(value);
    if (error) {
      setError(null);
    }
  };

  return (
    <form ref={formRef} className="notes-form" onSubmit={handleSubmit} noValidate>
      <label className="notes-form__label" htmlFor="note-content">
        Новая заметка
      </label>

      <div className="notes-form__box">
        <textarea
          id="note-content"
          className="notes-form__textarea"
          value={content}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите текст заметки…"
          rows={4}
          disabled={isSubmitting}
        />

        <button
          type="submit"
          className="notes-form__submit"
          disabled={isSubmitting}
          aria-label="Добавить заметку"
          title="Добавить заметку"
        >
          <SendIcon />
        </button>
      </div>
    </form>
  );
}
