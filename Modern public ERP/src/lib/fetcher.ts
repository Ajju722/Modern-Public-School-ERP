export class APIError extends Error {
  status: number;
  errors?: any;

  constructor(message: string, status: number = 500, errors?: any) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.errors = errors;
  }
}

export async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options?.headers,
    },
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json();

    if (!res.ok) {
      throw new APIError(data.message || 'An error occurred', res.status, data.errors);
    }

    // Support for our standard API Response { success, data, message }
    if (data && typeof data === 'object' && 'success' in data) {
      if (data.success) {
        return data.data as T;
      } else {
        throw new APIError(data.message || 'API Error', res.status, data.errors);
      }
    }

    return data as T;
  } catch (error: any) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new APIError(error.message || 'Network error', 500);
  }
}
