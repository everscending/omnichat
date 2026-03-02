/**
 * Validation utilities for user input
 */

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateUsername(username: string): boolean {
  // Username: 3-20 characters, alphanumeric and underscores only
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 6) {
    return { valid: false, message: "Password must be at least 6 characters long" };
  }
  if (password.length > 100) {
    return { valid: false, message: "Password must be less than 100 characters" };
  }
  return { valid: true };
}

export function validateChannelName(name: string): boolean {
  // Channel name: 1-50 characters, alphanumeric, spaces, hyphens, underscores
  const channelNameRegex = /^[a-zA-Z0-9\s\-_]{1,50}$/;
  return channelNameRegex.test(name);
}

