
import type { UserResponseModel } from "../modules/users/types";

const STORAGE_KEY = "loggedInUser";

export function saveUser(user: UserResponseModel): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function getUser(): UserResponseModel | null {
  const savedUser = localStorage.getItem(STORAGE_KEY);
  if (!savedUser) return null;

  try {
    const user = JSON.parse(savedUser) as UserResponseModel;
    if (!user || typeof user.userHandle !== "string" || !user.userHandle.trim()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return user;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function removeUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function isLoggedIn(): boolean {
  return getUser() !== null;
}
