import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ErrorMessage, Field, Form, Formik } from 'formik'
import * as Yup from 'yup'
import { createNote } from '../../services/noteService'
import type { NoteTag } from '../../types/note'
import css from './NoteForm.module.css'

const NOTE_TAGS: NoteTag[] = ['Todo', 'Work', 'Personal', 'Meeting', 'Shopping']

export interface NoteFormValues {
	title: string
	content: string
	tag: NoteTag
}

interface NoteFormProps {
	onCancel: () => void
	onSuccess: () => void
}

const initialValues: NoteFormValues = {
	title: '',
	content: '',
	tag: 'Todo',
}

const noteValidationSchema = Yup.object({
	title: Yup.string()
		.trim()
		.min(3, 'Title must be at least 3 characters')
		.max(50, 'Title must be at most 50 characters')
		.required('Title is required'),
	content: Yup.string().max(500, 'Content must be at most 500 characters'),
	tag: Yup.string<NoteTag>()
		.oneOf(NOTE_TAGS, 'Invalid tag')
		.required('Tag is required'),
})

export default function NoteForm({ onCancel, onSuccess }: NoteFormProps) {
	const queryClient = useQueryClient()

	const { mutate, isPending, isError, error } = useMutation({
		mutationFn: createNote,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['notes'] })
			onSuccess()
		},
	})

	return (
		<Formik
			initialValues={initialValues}
			validationSchema={noteValidationSchema}
			onSubmit={(values, actions) => {
				mutate(values, {
					onSuccess: () => {
						actions.resetForm()
					},
				})
			}}
		>
			<Form className={css.form}>
				<div className={css.formGroup}>
					<label htmlFor='title'>Title</label>
					<Field id='title' type='text' name='title' className={css.input} />
					<ErrorMessage name='title' component='span' className={css.error} />
				</div>

				<div className={css.formGroup}>
					<label htmlFor='content'>Content</label>
					<Field
						as='textarea'
						id='content'
						name='content'
						rows={8}
						className={css.textarea}
					/>
					<ErrorMessage name='content' component='span' className={css.error} />
				</div>

				<div className={css.formGroup}>
					<label htmlFor='tag'>Tag</label>
					<Field as='select' id='tag' name='tag' className={css.select}>
						<option value='Todo'>Todo</option>
						<option value='Work'>Work</option>
						<option value='Personal'>Personal</option>
						<option value='Meeting'>Meeting</option>
						<option value='Shopping'>Shopping</option>
					</Field>
					<ErrorMessage name='tag' component='span' className={css.error} />
				</div>

				{isError && (
					<p className={css.error}>
						{error instanceof Error ? error.message : 'Failed to create note'}
					</p>
				)}

				<div className={css.actions}>
					<button
						onClick={onCancel}
						type='button'
						className={css.cancelButton}
						disabled={isPending}
					>
						Cancel
					</button>
					<button
						type='submit'
						className={css.submitButton}
						disabled={isPending}
					>
						{isPending ? 'Creating...' : 'Create note'}
					</button>
				</div>
			</Form>
		</Formik>
	)
}
