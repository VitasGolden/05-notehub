import { useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import ReactPaginateModule from 'react-paginate'
import type { ReactPaginateProps } from 'react-paginate'
import type { ComponentType } from 'react'
import { fetchNotes } from '../../services/noteService'
import NoteList from '../NoteList/NoteList'
import NoteModal from '../Modal/Modal'
import NoteForm from '../NoteForm/NoteForm'
import SearchBox from '../SearchBox/SearchBox'
import css from './App.module.css'

// Pagination
type ModuleWithDefault<T> = { default: T }

const ReactPaginate = (
	ReactPaginateModule as unknown as ModuleWithDefault<
		ComponentType<ReactPaginateProps>
	>
).default

interface PaginationProps {
	totalPages: number
	currentPage: number
	onPageChange: (nextPage: number) => void
}

function Pagination({
	totalPages,
	currentPage,
	onPageChange,
}: PaginationProps) {
	return (
		<ReactPaginate
			pageCount={totalPages}
			pageRangeDisplayed={5}
			marginPagesDisplayed={1}
			onPageChange={({ selected }) => onPageChange(selected + 1)}
			forcePage={currentPage - 1}
			containerClassName={css.pagination}
			activeClassName={css.active}
			nextLabel='→'
			previousLabel='←'
		/>
	)
}

function Loader({ text = 'Loading notes...' }: { text?: string }) {
	return <p className={css.loader}>{text}</p>
}

function ErrorMessage({ message }: { message: string }) {
	return <p className={css.error}>An error has occurred: {message}</p>
}

const PER_PAGE = 12

function App() {
	const [inputValue, setInputValue] = useState('')
	const [search, setSearch] = useState('')
	const [page, setPage] = useState(1)
	const [isModalOpen, setIsModalOpen] = useState(false)

	const debouncedSearch = useDebouncedCallback((value: string) => {
		setSearch(value.trim())
		setPage(1)
	}, 300)

	const handleSearchChange = (value: string) => {
		setInputValue(value)
		debouncedSearch(value)
	}

	const { isPending, isFetching, error, data } = useQuery({
		queryKey: ['notes', { search, page, perPage: PER_PAGE }],
		queryFn: () => fetchNotes({ search, page, perPage: PER_PAGE }),
		placeholderData: keepPreviousData,
	})

	const notes = data?.notes ?? []
	const totalPages = data?.totalPages ?? 0

	return (
		<div className={css.app}>
			<header className={css.toolbar}>
				<SearchBox value={inputValue} onChange={handleSearchChange} />

				{totalPages > 1 && (
					<Pagination
						totalPages={totalPages}
						currentPage={page}
						onPageChange={setPage}
					/>
				)}

				<button
					type='button'
					className={css.button}
					onClick={() => setIsModalOpen(true)}
				>
					Create note +
				</button>
			</header>

			{isPending && <Loader text='Loading notes...' />}

			{error && <ErrorMessage message={error.message} />}

			{!isPending && !error && isFetching && (
				<span className={css.syncing}>Updating...</span>
			)}

			{!isPending && !error && notes.length > 0 && <NoteList notes={notes} />}

			{!isPending && !error && notes.length === 0 && (
				<p className={css.empty}>No notes found.</p>
			)}

			{isModalOpen && (
				<NoteModal onClose={() => setIsModalOpen(false)}>
					<NoteForm
						onCancel={() => setIsModalOpen(false)}
						onSuccess={() => setIsModalOpen(false)}
					/>
				</NoteModal>
			)}
		</div>
	)
}

export default App
