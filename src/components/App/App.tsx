import { useState, useEffect, useRef } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchNotes } from '../../services/noteService'
import css from './App.module.css'
import NoteList from '../NoteList/NoteList'
import NoteModal from '../Modal/Modal'
import NoteForm from '../NoteForm/NoteForm'

import ReactPaginateModule from 'react-paginate'
import type { ReactPaginateProps } from 'react-paginate'
import type { ComponentType } from 'react'
import SearchBox from '../SearchBox/SearchBox'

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

function App() {
	const [search, setSearch] = useState('')
	const [page, setPage] = useState(1)
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [inputValue, setInputValue] = useState('')
	const prevSearchRef = useRef('')

	useEffect(() => {
		const timerId = setTimeout(() => {
			const trimmed = inputValue.trim()
			setSearch(trimmed)

			if (trimmed !== prevSearchRef.current) {
				prevSearchRef.current = trimmed
				setPage(1)
			}
		}, 300)

		return () => clearTimeout(timerId)
	}, [inputValue])

	const PER_PAGE = 12

	const { isPending, error, data } = useQuery({
		queryKey: ['notes', { search, page, perPage: PER_PAGE }],
		queryFn: () => fetchNotes({ search: search, page, perPage: PER_PAGE }),
		placeholderData: keepPreviousData,
	})

	if (isPending) return 'Loading...'

	if (error) return 'An error has occurred: ' + error.message

	const totalPages = data?.totalPages ?? 0
	return (
		<>
			<div className={css.app}>
				<header className={css.toolbar}>
					<SearchBox value={inputValue} onChange={setInputValue} />

					{totalPages > 1 && (
						<Pagination
							totalPages={totalPages}
							currentPage={page}
							onPageChange={setPage}
						/>
					)}
					<button className={css.button} onClick={() => setIsModalOpen(true)}>
						Create note +
					</button>
				</header>

				{data?.notes && data?.notes.length > 0 && (
					<NoteList notes={data.notes} />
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
		</>
	)
}

export default App
