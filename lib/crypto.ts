/**
 * Client-side cryptographic operations using the Web Crypto API.
 * Ensures zero-knowledge encryption: data is encrypted in-browser before any storage.
 */

// Helper to convert ArrayBuffer/Uint8Array to Hex string
export function bufferToHex(buffer: any): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Helper to convert Hex string to Uint8Array
export function hexToBuffer(hexString: string): Uint8Array {
  const matches = hexString.match(/.{1,2}/g);
  if (!matches) return new Uint8Array(0);
  return new Uint8Array(matches.map(byte => parseInt(byte, 16)));
}

// Helper to convert String to Uint8Array (UTF-8)
export function stringToBuffer(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

// Helper to convert Uint8Array to String (UTF-8)
export function bufferToString(buffer: any): string {
  return new TextDecoder().decode(buffer);
}

// Generate a random cryptographic salt/IV
export function generateRandomBytes(length: number): Uint8Array {
  const array = new Uint8Array(length);
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(array);
  } else {
    // Basic fallback for server-side compilation
    for (let i = 0; i < length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  return array;
}

/**
 * Derives a cryptographic key from a passphrase and salt using PBKDF2.
 */
async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    stringToBuffer(passphrase) as any,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as any,
      iterations: 100000,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Computes the SHA-256 hash of a string or buffer.
 */
export async function computeSHA256(data: string | ArrayBuffer): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    return '0000000000000000000000000000000000000000000000000000000000000000';
  }
  const buffer = typeof data === 'string' ? stringToBuffer(data) : data;
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer as any);
  return bufferToHex(hashBuffer);
}

/**
 * Encrypts data using AES-256-GCM.
 * Returns hex strings for the encrypted payload, salt, and iv.
 */
export async function encryptData(
  plainText: string,
  passphrase: string
): Promise<{ ciphertext: string; salt: string; iv: string }> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto API is not available.');
  }

  const salt = generateRandomBytes(16);
  const iv = generateRandomBytes(12);
  const key = await deriveKey(passphrase, salt);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as any
    },
    key,
    stringToBuffer(plainText) as any
  );

  return {
    ciphertext: bufferToHex(encryptedBuffer),
    salt: bufferToHex(salt),
    iv: bufferToHex(iv)
  };
}

/**
 * Decrypts AES-256-GCM encrypted data.
 */
export async function decryptData(
  ciphertextHex: string,
  passphrase: string,
  saltHex: string,
  ivHex: string
): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto API is not available.');
  }

  const salt = hexToBuffer(saltHex);
  const iv = hexToBuffer(ivHex);
  const ciphertext = hexToBuffer(ciphertextHex);
  const key = await deriveKey(passphrase, salt);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as any
    },
    key,
    ciphertext as any
  );

  return bufferToString(decryptedBuffer);
}
