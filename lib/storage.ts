import { User, Quotation, ChatMessage } from './types';

// Storage keys
const STORAGE_KEYS = {
  USERS: 'sermec_users',
  CURRENT_USER: 'sermec_current_user',
  QUOTATIONS: 'sermec_quotations',
  CHAT_MESSAGES: 'sermec_chat_messages',
};

// Initialize storage if it's the first time
export function initializeStorage() {
  if (typeof window === 'undefined') return;

  const existingUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!existingUsers) {
    // Initialize with empty arrays
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.QUOTATIONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify([]));
  }
}

// Users
export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
}

export function saveUsers(users: User[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find(u => u.email === email);
}

export function saveUser(user: User) {
  const users = getUsers();
  const existingIndex = users.findIndex(u => u.id === user.id);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  saveUsers(users);
}

// Current User Session
export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

// Quotations
export function getQuotations(): Quotation[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.QUOTATIONS);
  return data ? JSON.parse(data) : [];
}

export function saveQuotations(quotations: Quotation[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.QUOTATIONS, JSON.stringify(quotations));
}

export function saveQuotation(quotation: Quotation) {
  const quotations = getQuotations();
  const existingIndex = quotations.findIndex(q => q.id === quotation.id);
  if (existingIndex >= 0) {
    quotations[existingIndex] = quotation;
  } else {
    quotations.push(quotation);
  }
  saveQuotations(quotations);
}

export function deleteQuotation(id: string) {
  const quotations = getQuotations();
  const filtered = quotations.filter(q => q.id !== id);
  saveQuotations(filtered);
}

// Chat Messages
export function getMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
  return data ? JSON.parse(data) : [];
}

export function saveMessages(messages: ChatMessage[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messages));
}

export function saveMessage(message: ChatMessage) {
  const messages = getMessages();
  messages.push(message);
  saveMessages(messages);
}
