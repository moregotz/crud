import { NoteCard } from '../NoteCard/NoteCard';
import type { Note } from '../NoteCard/NoteCard';

type NotesListProps = {
  notes: Note[];
  deletingId: number | null;
  onDelete: (id: number) => void;
};

export function NotesList({ notes, deletingId, onDelete }: NotesListProps) {
  return (
    <ul className="notes">
      {notes.map((note) => (
        <li key={note.id} className="notes__item">
          <NoteCard note={note} isDeleting={deletingId === note.id} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}
