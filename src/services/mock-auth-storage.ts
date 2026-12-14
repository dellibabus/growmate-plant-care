import AsyncStorage from "@react-native-async-storage/async-storage";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import { getRandomBytesAsync } from "expo-crypto";
import { z } from "zod";

import { isValidEmail, normalizeEmail } from "@/features/authentication/validation";

const storageKey = "growmate-mock-auth";
const passwordIterations = 600_000;
const passwordVerifier = z.object({
  salt: z.string().regex(/^[\da-f]{32}$/),
  hash: z.string().regex(/^[\da-f]{64}$/),
});
const account = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().refine((email) => isValidEmail(email) && normalizeEmail(email) === email),
  verifier: passwordVerifier,
  verified: z.literal(true),
  createdAt: z.number(),
});
const authState = z.object({
  version: z.literal(1),
  accounts: z.array(account),
  sessionUserId: z.string().min(1).nullable(),
});

type PasswordVerifier = z.infer<typeof passwordVerifier>;
export type MockAccountRecord = z.infer<typeof account>;
export type MockAuthState = z.infer<typeof authState>;

const demoAccount: MockAccountRecord = {
  id: "user_1",
  name: "GrowMate Gardener",
  email: "demo@growmate.app",
  verifier: {
    salt: "cecbdec78c8998869f9072a603358f49",
    hash: "9062575e0597e4c4c2580aea141efca6e2e23de0bd38897522ff9a2c72a671b7",
  },
  verified: true,
  createdAt: Date.now(),
};
const publicDemoPasswordHash = "008c70392e3abfbd0fa47bbc2ed96aa99bd49e159727fcba0f2e6abeb3a9d601";

export async function readMockAuth(): Promise<MockAuthState> {
  const saved = await AsyncStorage.getItem(storageKey);
  if (saved === null) return { version: 1, accounts: [demoAccount], sessionUserId: null };
  return authState.parse(JSON.parse(saved));
}

export async function writeMockAuth(state: MockAuthState): Promise<void> {
  // One write commits an account and its session together after OTP verification.
  await AsyncStorage.setItem(storageKey, JSON.stringify(state));
}

function derivePassword(password: string, salt: Uint8Array) {
  return pbkdf2Async(sha256, password, salt, { c: passwordIterations, dkLen: 32 });
}

export async function createPasswordVerifier(password: string): Promise<PasswordVerifier> {
  const salt = await getRandomBytesAsync(16);
  const hash = await derivePassword(password, salt);
  return { salt: bytesToHex(salt), hash: bytesToHex(hash) };
}

export async function matchesPassword(password: string, record: MockAccountRecord): Promise<boolean> {
  const { verifier } = record;
  // The shipped demo password is public. A reset replaces its verifier and uses PBKDF2.
  if (record.id === demoAccount.id && record.email === demoAccount.email &&
      verifier.salt === demoAccount.verifier.salt && verifier.hash === demoAccount.verifier.hash) {
    return bytesToHex(sha256(utf8ToBytes(password))) === publicDemoPasswordHash;
  }

  const actual = await derivePassword(password, hexToBytes(verifier.salt));
  const expected = hexToBytes(verifier.hash);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= actual[i] ^ expected[i];
  return difference === 0;
}
