import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { KakaoToken } from '@/types';

function initFirebase() {
  if (getApps().length > 0) return;

  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccount) return;

  try {
    initializeApp({ credential: cert(JSON.parse(serviceAccount)) });
  } catch {
    console.error('Firebase init failed');
  }
}

export function getDb() {
  initFirebase();
  if (getApps().length === 0) return null;
  return getFirestore();
}

export async function saveKakaoToken(token: KakaoToken): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.collection('kakaoTokens').doc(token.managerId).set(token);
}

export async function getKakaoToken(managerId: string): Promise<KakaoToken | null> {
  const db = getDb();
  if (!db) return null;
  const doc = await db.collection('kakaoTokens').doc(managerId).get();
  return doc.exists ? (doc.data() as KakaoToken) : null;
}

export async function getAllKakaoTokens(): Promise<KakaoToken[]> {
  const db = getDb();
  if (!db) return [];
  const snapshot = await db.collection('kakaoTokens').get();
  return snapshot.docs.map((doc) => doc.data() as KakaoToken);
}

export async function deleteKakaoToken(managerId: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.collection('kakaoTokens').doc(managerId).delete();
}
