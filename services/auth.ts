import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';
const USER_EMAIL_KEY = 'auth_user_email';
const USER_PASSWORD_KEY = 'auth_user_password'; // Demo only – never store plain passwords in production

export type AuthToken = string;

export type AuthUser = {
  email: string;
};

function generateToken() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function signUp(email: string, password: string): Promise<{ user: AuthUser; token: AuthToken }> {
  // In a real app you would call your backend here.
  // For this assignment we simulate a backend by storing demo credentials locally.

  await SecureStore.setItemAsync(USER_EMAIL_KEY, email);
  await SecureStore.setItemAsync(USER_PASSWORD_KEY, password);

  const token = generateToken();
  await SecureStore.setItemAsync(TOKEN_KEY, token);

  return { user: { email }, token };
}

export async function signIn(email: string, password: string): Promise<{ user: AuthUser; token: AuthToken }> {
  const storedEmail = await SecureStore.getItemAsync(USER_EMAIL_KEY);
  const storedPassword = await SecureStore.getItemAsync(USER_PASSWORD_KEY);

  if (!storedEmail || !storedPassword || storedEmail !== email || storedPassword !== password) {
    throw new Error('Invalid email or password');
  }

  let token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) {
    token = generateToken();
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }

  return { user: { email: storedEmail }, token };
}

export async function signOut(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function getStoredToken(): Promise<AuthToken | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function getStoredUser(): Promise<AuthUser | null> {
  const email = await SecureStore.getItemAsync(USER_EMAIL_KEY);
  if (!email) return null;
  return { email };
}

