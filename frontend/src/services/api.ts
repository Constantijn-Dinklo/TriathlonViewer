export async function getHello(): Promise<string> {
  const response = await fetch('/api/hello')

  if (!response.ok) {
    throw new Error('Failed to load data')
  }

  const data = await response.json()
  return data.message
}