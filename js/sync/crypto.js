export function toHex(bytes) {
  return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export function fromHex(hex) {
  return new Uint8Array(hex.match(/[\da-f]{2}/gi).map(pair => parseInt(pair, 16)));
}

export async function makeKey() {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  return toHex(await crypto.subtle.exportKey('raw', key));
}

function importKey(keyHex) {
  return crypto.subtle.importKey('raw', fromHex(keyHex), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

// 12 byte iv + ciphertext
export async function encryptData(data, keyHex) {
  const key = await importKey(keyHex);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(data));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  const packed = new Uint8Array(iv.length + cipher.length);
  packed.set(iv);
  packed.set(cipher, iv.length);
  return toHex(packed);
}

export async function decryptData(hex, keyHex) {
  try {
    const packed = fromHex(hex);
    const key = await importKey(keyHex);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: packed.slice(0, 12) }, key, packed.slice(12));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch (error) {
    return null;
  }
}
