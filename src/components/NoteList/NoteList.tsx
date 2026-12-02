import type { Note } from '../../types/note'
import css from './NoteList.module.css'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteNote } from '../../services/noteService'

interface NoteListProps {
	notes: Note[]
}

export default function NoteList({ notes }: NoteListProps) {
	const queryClient = useQueryClient()

	const {
		mutate: handleDeleteNote,
		isPending: isDeleting,
		variables: deletingNoteId,
	} = useMutation({
		mutationFn: deleteNote,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['notes'] })
		},
	})

	return (
		<ul className={css.list}>
			{/* Набір елементів списку нотаток */}
			{notes.map(note => {
				return (
					<li className={css.listItem} key={note.id}>
						<h2 className={css.title}>{note.title}</h2>
						<p className={css.content}>{note.content}</p>
						<div className={css.footer}>
							<span className={css.tag}>{note.tag}</span>
							<button
								type='button'
								className={css.button}
								onClick={() => handleDeleteNote(note.id)}
								disabled={isDeleting && deletingNoteId === note.id}
							>
								{isDeleting && deletingNoteId === note.id
									? 'Deleting...'
									: 'Delete'}
							</button>
						</div>
					</li>
				)
			})}
		</ul>
	)
}
