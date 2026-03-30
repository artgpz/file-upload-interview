<script lang="ts">
	import { enhance } from '$app/forms'
	import { invalidateAll } from '$app/navigation'
	let { data } = $props()
	let message: string | null = $state(null)
</script>

{#if message}
	<p>{message}</p>
{/if}

<p>Upload form:</p>
<form
	action="?/upload"
	method="post"
	enctype="multipart/form-data"
	use:enhance={() => {
		return ({ result }) => {
			if ('data' in result && result.data && 'message' in result.data) {
				message = String(result.data.message)
			}
			if (result.type === 'success') {
				invalidateAll()
			}
		}
	}}
>
	<input type="file" name="files" multiple />
	<button>Send</button>
</form>

<p>Existing files:</p>
<pre>{JSON.stringify(data.existing_files, null, 2)}</pre>

<style>
</style>
