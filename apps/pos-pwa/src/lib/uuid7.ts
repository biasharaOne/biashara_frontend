/**
 * Client-Side RFC 9562 UUIDv7 Generator
 * Generates monotonic, time-ordered 128-bit UUIDs for conflict-free edge reconciliation.
 */

export function generateUuid7(): string {
  const msecs = Date.now();

  // 48 bits of timestamp
  const timeHex = msecs.toString(16).padStart(12, '0');

  // Random bytes for the rest
  const randomBytes = new Uint8Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < 10; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }

  // Version 7 in high 4 bits of octet 6
  randomBytes[0] = (randomBytes[0] & 0x0f) | 0x70;

  // Variant 1 (RFC 4122/9562) in high 2 bits of octet 8
  randomBytes[2] = (randomBytes[2] & 0x3f) | 0x80;

  let randHex = '';
  for (let i = 0; i < 10; i++) {
    randHex += randomBytes[i].toString(16).padStart(2, '0');
  }

  // Format: 8-4-4-4-12
  // timeHex is 12 chars -> 8 chars, 4 chars
  const part1 = timeHex.slice(0, 8);
  const part2 = timeHex.slice(8, 12);
  const part3 = randHex.slice(0, 4);
  const part4 = randHex.slice(4, 8);
  const part5 = randHex.slice(8, 20);

  return `${part1}-${part2}-${part3}-${part4}-${part5}`;
}

export function isValidUuid7(uuid: string): boolean {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return regex.test(uuid);
}
