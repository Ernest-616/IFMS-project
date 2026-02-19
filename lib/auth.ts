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
    // Basic fallback for development environments lacking crypto subtle
    return password;
  }
}

/**
 * Generates a mock JWT token with role-based claims and institutional metadata.
 */
export function generateToken(user: any): string {
  const payload = {
    sub: user.id,
    role: user.role,
    dept: user.department,
    exp: Date.now() + (1000 * 60 * 60 * 8), // 8 hour institutional lock
    iat: Date.now(),
    iss: 'PortalCore-Authentication-Node'
  };
  // Base64 encode for realistic token format
  return btoa(JSON.stringify(payload)) + '.' + Math.random().toString(36).substring(2);
}

/**
 * Validates a session token and synchronizes with the persistent node registry.
 */
export function validateSession(): any | null {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (!token) return null;

  try {
    const [payloadBase64] = token.split('.');
    const payload = JSON.parse(atob(payloadBase64));
    
    // Check temporal lock (Expiry)
    if (Date.now() > payload.exp) {
      terminateSession();
      return null;
    }
    
    // Cross-reference with global registry to prevent local ID poisoning
    const registry = JSON.parse(localStorage.getItem(USER_REGISTRY_KEY) || '[]');
    const user = registry.find((u: any) => u.id === payload.sub);
    
    if (!user) {
      terminateSession();
      return null;
    }

    return user;
  } catch (e) {
    terminateSession();
    return null;
  }
}

export function terminateSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem('intel_faculty_user');
}
