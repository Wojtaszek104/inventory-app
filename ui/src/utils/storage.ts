// This file only delivers fallbacked methods to keep values in storage.
// You rather shouldn't touch them directly, but using hooks/use-storage

import storage from "local-storage-fallback";

export const getStorageValue = (key: string) => {
  return storage.getItem(key);
};

export const setStorageValue = (key: string, value: string) => {
  return storage.setItem(key, value);
};

export const removeStorageValue = (key: string) => {
  return storage.removeItem(key);
};

export const clearStorage = () => {
  return storage.clear();
};

export const getStorageValuesWithPrefix = (keyStartsWith: string) => {
  try {
    const matchingObjects = Object.entries(localStorage)
      .filter(([key]) => key.startsWith(keyStartsWith))
      .map(([key, value]) => {
        const suffix = key.slice(keyStartsWith.length);
        return { id: suffix, value: JSON.parse(value) };
      });

    return matchingObjects;
  } catch (error) {
    console.error("Error while getting storage values with prefix", error);
    return [];
  }
};
