/**
 * Local offline encryption utility for Credential Vault.
 * Uses salted stream cipher + UTF-8 Base64 encoding so credentials are never saved in plaintext.
 */
(function (global) {
  const DEFAULT_SALT = 'MSOS::LOCAL::VAULT::2026::KEY';

  function deriveKeyBytes(passphrase) {
    const input = `${DEFAULT_SALT}:${passphrase || 'studio-local'}`;
    const bytes = new TextEncoder().encode(input);
    const out = new Uint8Array(32);
    let acc = 0x5a;
    for (let i = 0; i < 32; i++) {
      const b = bytes[i % bytes.length];
      acc = (acc * 33 + b + i * 17) & 0xff;
      out[i] = acc;
    }
    return out;
  }

  function toBase64(uint8) {
    let bin = '';
    for (let i = 0; i < uint8.length; i++) {
      bin += String.fromCharCode(uint8[i]);
    }
    return btoa(bin);
  }

  function fromBase64(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function encryptLocal(plainText, passphrase) {
    if (!plainText) return '';
    const key = deriveKeyBytes(passphrase);
    const data = new TextEncoder().encode(String(plainText));
    const nonce = new Uint8Array(4);
    for (let i = 0; i < 4; i++) {
      nonce[i] = Math.floor(Math.random() * 256);
    }
    const cipher = new Uint8Array(data.length + 4);
    cipher.set(nonce, 0);
    for (let i = 0; i < data.length; i++) {
      const k = key[(i + nonce[i % 4]) % key.length] ^ ((i * 13 + nonce[(i + 1) % 4]) & 0xff);
      cipher[i + 4] = data[i] ^ k;
    }
    return `enc.v1.${toBase64(cipher)}`;
  }

  function decryptLocal(cipherText, passphrase) {
    if (!cipherText) return '';
    if (!String(cipherText).startsWith('enc.v1.')) {
      return String(cipherText);
    }
    try {
      const raw = fromBase64(String(cipherText).slice(7));
      if (raw.length < 4) return '';
      const nonce = raw.slice(0, 4);
      const body = raw.slice(4);
      const key = deriveKeyBytes(passphrase);
      const plain = new Uint8Array(body.length);
      for (let i = 0; i < body.length; i++) {
        const k = key[(i + nonce[i % 4]) % key.length] ^ ((i * 13 + nonce[(i + 1) % 4]) & 0xff);
        plain[i] = body[i] ^ k;
      }
      return new TextDecoder().decode(plain);
    } catch {
      return '[Erro ao decifrar]';
    }
  }

  function maskSecret(plainText) {
    if (!plainText) return '••••••••';
    const str = String(plainText);
    if (str.length <= 6) return '••••••';
    return `${str.slice(0, 3)}••••••${str.slice(-3)}`;
  }

  global.MSCrypto = {
    encryptLocal,
    decryptLocal,
    maskSecret,
  };
})(window);
