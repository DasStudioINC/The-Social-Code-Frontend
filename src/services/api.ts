export const getData = async <T>(apiUrl: string): Promise<T> => {
  const response = await fetch(apiUrl, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} - ${response.statusText}`);
  }

  const parsedData: T = await response.json();
  return parsedData;
};

export const getFile = async (apiUrl: string): Promise<Blob> => {
  const response = await fetch(apiUrl, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} - ${response.statusText}`);
  }

  return await response.blob();
};

export const postData = async (
  apiUrl: string,
  data?: unknown,
): Promise<Response> => {
  const isFormData = data instanceof FormData;

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: isFormData
      ? undefined
      : {
          "Content-Type": "application/json",
        },
    body:
      data !== undefined
        ? isFormData
          ? data
          : JSON.stringify(data)
        : undefined,
  });

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(
      errorMessage || `HTTP ${response.status} - ${response.statusText}`,
    );
  }

  return response;
};

export const putData = async (
  apiUrl: string,
  id: string,
  updatedData: unknown,
): Promise<Response> => {
  const isFormData = updatedData instanceof FormData;

  const response = await fetch(`${apiUrl}/${id}`, {
    method: "PUT",
    headers: isFormData
      ? undefined
      : {
          "Content-Type": "application/json",
        },
    body: isFormData ? updatedData : JSON.stringify(updatedData),
  });

  return response;
};

export const deleteData = async (apiUrl: string): Promise<Response> => {
  try {
    console.log("DELETE:", apiUrl);

    const response = await fetch(apiUrl, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorMessage = await response.text();

      throw new Error(
        errorMessage ||
          `Failed to delete data: ${response.status} ${response.statusText}`,
      );
    }

    return response;
  } catch (error) {
    console.error("Error in deleteData function:", error);
    throw error;
  }
};
