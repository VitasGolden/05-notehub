import { useState } from 'react'
import { fetchNotes } from '../../services/noteService'
import NoteList from '../NoteList/NoteList'
import css from './App.module.css'
import { useQuery } from '@tanstack/react-query'

function App() {
	const [search, setSearch] = useState('')
	const [page, setPage] = useState(1)

	const { isPending, error, data } = useQuery({
		queryKey: ['notes', { search, page }],
		queryFn: () => fetchNotes({ search: search, page }),
	})

	if (isPending) return 'Loading...'

	if (error) return 'An error has occurred: ' + error.message

	return (
		<>
			<div className={css.app}>
				<header className={css.toolbar}>
					{/* Компонент SearchBox */}
					{/* Пагінація */}
					{/* Кнопка створення нотатки */}
				</header>
				{data?.notes && data?.notes.length > 0 && (
					<NoteList notes={data.notes} />
				)}
			</div>
		</>
	)
}

export default App
