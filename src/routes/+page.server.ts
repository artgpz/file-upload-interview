import { env } from '$env/dynamic/private'
import { fail, type ActionFailure } from '@sveltejs/kit'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'

export const load = async () => {
	const existing_files = readdirSync(env.WRITE_DIR).filter((filename) => filename !== '.DS_Store')
	return {
		existing_files
	}
}

export const actions = {
	upload: async ({ request }) => {
		const form = await request.formData()
		const files = form.getAll('files')
		if (!files) {
			return fail(400, { message: 'Please provide a file' })
		}
		const parsed_files = files.reduce(
			(acc, el, i) => {
				if (typeof el === 'string') {
					acc.failures.push(fail(400, { message: `File ${i + 1} can't be a string` }))
					return acc
				}
				if (el.size > 0) {
					acc.files.push(el)
				}
				return acc
			},
			{ files: [], failures: [] } as {
				files: File[]
				failures: ActionFailure<{ message: string }>[]
			}
		)
		if (!existsSync(env.WRITE_DIR)) {
			mkdirSync(env.WRITE_DIR, { recursive: true })
		}
		if (parsed_files.failures.length > 0) {
			return parsed_files.failures[0]
		}

		if (parsed_files.files.length === 0) {
			return fail(400, { message: 'Please provide one file at least' })
		}
		await Promise.all(
			parsed_files.files.map((file) =>
				file
					.arrayBuffer()
					.then((buffer) => writeFileSync(`${env.WRITE_DIR}/${file.name}`, Buffer.from(buffer)))
			)
		)
		return { message: 'Files uploaded' }
	}
}
