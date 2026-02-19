
/**
 * Institutional Authentication & Cryptography Engine
 * Simulates production-grade hashing and JWT management.
 */

const AUTH_TOKEN_KEY = 'intel_faculty_token';
const USER_REGISTRY_KEY = 'intel_faculty_directory';

/**
 * Simulates a secure password hash using SHA-256.
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'institutional_salt_v1');
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    // If crypto.subtle is not available (e.g. non-secure context), 
    // we return the plain password to allow the fallback check in Login.tsx
    return password;
  }
}

/**
 * Generates a mock JWT token with role-based claims.
 */
export function generateToken(user: any): string {
  const payload = {
    sub: user.id,
    role: user.role,
    dept: user.department,
    exp: Date.now() + (1000 * 60 * 60 * 8), // 8 hour session
    iat: Date.now()
  };
  return btoa(JSON.stringify(payload)) + '.' + Math.random().toString(36).substring(2);
}

/**
 * Validates a session token and returns the user identity.
 */
export function validateSession(): any | null {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (!token) return null;

  try {
    const [payloadBase64] = token.split('.');
    const payload = JSON.parse(atob(payloadBase64));
    
    if (Date.now() > payload.exp) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      return null;
    }
    
    const users = JSON.parse(localStorage.getItem(USER_REGISTRY_KEY) || '[]');
    return users.find((u: any) => u.id === payload.sub) || null;
  } catch (e) {
    return null;
  }
}

export function terminateSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem('intel_faculty_user');
}
