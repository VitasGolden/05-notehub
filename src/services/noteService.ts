import axios from 'axios'
import type { Note, NoteTag } from '../types/note'

const noteKey = import.meta.env.VITE_NOTEHUB_TOKEN
const BASE_URL = 'https://notehub-public.goit.study/api/notes'

export interface NotesHttpResponse {
	notes: Note[]
	totalPages: number
}

export interface FetchNotesParams {
	search: string
	page: number
	perPage: number
}

export const fetchNotes = async (
	noteParams: FetchNotesParams,
): Promise<NotesHttpResponse> => {
	try {
		const response = await axios.get<NotesHttpResponse>(BASE_URL, {
			params: {
				search: noteParams.search,
				page: noteParams.page,
				perPage: noteParams.perPage,
			},
			headers: {
				accept: 'application/json',
				Authorization: `Bearer ${noteKey}`,
			},
		})
		return response.data
	} catch (error) {
		throw new Error('Failed to fetch notes', { cause: error })
	}
}

export interface CreateNoteParams {
	title: string
	content: string
	tag: NoteTag
}

export const createNote = async (noteData: CreateNoteParams): Promise<Note> => {
	try {
		const createResponse = await axios.post<Note>(
			BASE_URL,
			{
				title: noteData.title,
				content: noteData.content,
				tag: noteData.tag,
			},
			{
				headers: {
					accept: 'application/json',
					Authorization: `Bearer ${noteKey}`,
				},
			},
		)
		return createResponse.data
	} catch (error) {
		throw new Error('Failed to create', { cause: error })
	}
}

export const deleteNote = async (id: string): Promise<Note> => {
	try {
		const deleteResponse = await axios.delete<Note>(`${BASE_URL}/${id}`, {
			headers: {
				accept: 'application/json',
				Authorization: `Bearer ${noteKey}`,
			},
		})
		return deleteResponse.data
	} catch (error) {
		throw new Error('Failed to delete', { cause: error })
	}
}
