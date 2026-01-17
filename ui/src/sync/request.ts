import { allowDebug } from "../utils/allow-debug";

// TODO: Probably some figuring out how to handle this actually. We'll see.
export const request = async <T = any>(
  url: string,
  options?: RequestInit & {
    params?: Record<string, string[] | string | number | boolean>;
  }
) => {
  const token = JSON.parse(
    localStorage.getItem("token") || '{"token":""}'
  ).token;
  options = options || {};

  options.headers = {
    ...options.headers,
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  if (allowDebug()) {
    console.debug("Requesting", url, "with options", options);
  }

  try {
    const urlParamsFromOptions =
      options?.params && Object.keys(options.params).length > 0
        ? new URLSearchParams(
            Object.fromEntries(
              Object.entries(options.params)
                .map(([k, v]) => {
                  return [k, Array.isArray(v) ? v.join(",") : v.toString()];
                })
                .filter(([, v]) => v !== "")
            )
          )
        : "";
    const res = options?.params
      ? await fetch(`${url}?${urlParamsFromOptions}`, options)
      : await fetch(url, options);
    if (!res.ok) {
      if (res.status === 401) {
        setAuthToken();
        window.location.href = "/sign-in";
      }
      const error = await res.json();
      return Promise.reject(error) as Promise<T>;
    }

    if (res.status !== 204) {
      return res.json() as Promise<T>;
    }
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(err.message);
    }
    throw new Error("Wystąpił nieoczekiwany błąd");
  }

  return {} as T;
};

export const postRequest = async <T = any>(
  url: string,
  data?: any,
  options: Omit<RequestInit, "body"> = {}
) => {
  const token = JSON.parse(
    localStorage.getItem("token") || '{"token":""}'
  ).token;

  const requestOptions: RequestInit = {
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...options,
    method: "POST",
  };

  try {
    const response = await fetch(url, requestOptions);
    if (!response.ok) {
      const error = await response.json();
      return Promise.reject(error) as Promise<T>;
    }
    if (response.status !== 204) {
      return response.json() as Promise<T>;
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("Wystąpił nieoczekiwany błąd");
  }

  return {} as T;
};

export const deleteRequest = async (url: string, options?: RequestInit) => {
  const token = JSON.parse(
    localStorage.getItem("token") || '{"token":""}'
  ).token;

  return request(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    ...options,
  });
};

export const putRequest = async <T = any>(
  url: string,
  data?: any,
  options: Omit<RequestInit, "body"> = {}
): Promise<any> => {
  const token = JSON.parse(
    localStorage.getItem("token") || '{"token":""}'
  ).token;

  const requestOptions: RequestInit = {
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...options,
    method: "PUT",
  };

  try {
    const response = await fetch(url, requestOptions);
    if (!response.ok) {
      const error = await response.json();
      return Promise.reject(error) as Promise<T>;
    }
    return response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("Wystąpił nieoczekiwany błąd");
  }
};

export const setAuthToken = (token?: string) => {
  if (token) {
    localStorage.setItem("token", JSON.stringify({ token }));
  } else {
    localStorage.removeItem("token");
  }
};
