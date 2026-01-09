import { ApiResponse } from "../../shared/types"
const DEFAULT_TIMEOUT = 15000;
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);
  try {
    const res = await fetch(path, { 
      headers: { 'Content-Type': 'application/json' }, 
      signal: controller.signal,
      ...init 
    });
    clearTimeout(timeoutId);
    // Handle non-JSON or error status pages
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await res.text();
      console.error("API Non-JSON Response:", text);
      throw new Error(`Server returned unexpected format (Status: ${res.status})`);
    }
    const json = (await res.json()) as ApiResponse<T>;
    if (!res.ok || !json.success || json.data === undefined) {
      const errorMsg = json.error || `Request failed with status ${res.status}`;
      throw new Error(errorMsg);
    }
    return json.data;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.');
      }
      throw error;
    }
    throw new Error('An unknown network error occurred');
  }
}