export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const DEFAULT_ERROR_MESSAGE = "Request failed.";

async function toApiError(response: Response): Promise<Error> {
  try {
    const errorData = await response.json();

    return new Error(
      errorData.detail ?? errorData.message ?? DEFAULT_ERROR_MESSAGE
    );
  } catch {
    return new Error(DEFAULT_ERROR_MESSAGE);
  }
}

export async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init);

  if (!response.ok) {
    throw await toApiError(response);
  }

  return response.json();
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
