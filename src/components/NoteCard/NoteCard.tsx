export interface Note {
  id: number;
  content: string;
}

type NoteCardProps = {
  note: Note;
  isDeleting: boolean;
  onDelete: (id: number) => void;
};

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
      <path
        d="M5.5 5.5l13 13M18.5 5.5l-13 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NoteCard({ note, isDeleting, onDelete }: NoteCardProps) {
  return (
    <article
      className={`note-card${isDeleting ? ' note-card--deleting' : ''}`}
      aria-busy={isDeleting}
    >
      <p className="note-card__content">{note.content}</p>

      <button
        type="button"
        className="note-card__delete"
        onClick={() => onDelete(note.id)}
        disabled={isDeleting}
        aria-label="Удалить заметку"
        title="Удалить заметку"
      >
        <CloseIcon />
      </button>
    </article>
  );
}
