import { API_URL } from "./api";

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/api/health`);

    return response.ok;
  } catch {
    return false;
  }
}
