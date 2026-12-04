/** Calls to Payload's own API; the signed-in cookie and its access rules apply. */
export async function api(path: string, method = 'GET', body?: unknown) {
  const form = body instanceof FormData
  const response = await fetch(`/api/${path}`, {
    method,
    credentials: 'same-origin',
    headers: body && !form ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? (form ? body : JSON.stringify(body)) : undefined
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const first = result.errors?.[0]
    throw new Error(first?.data?.errors?.map((error: any) => `${error.label || error.path}: ${error.message}`).join(', ') || first?.message || 'Dat is niet gelukt.')
  }
  return result
}

export async function upload(file: File) {
  const form = new FormData()
  form.append('_payload', JSON.stringify({ alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }))
  form.append('file', file)
  return (await api('media', 'POST', form)).doc
}

export const thumb = (media: any): string => media?.sizes?.thumbnail?.url || media?.url || ''
export const message = (error: unknown) => (error instanceof Error ? error.message : 'Dat is niet gelukt.')
