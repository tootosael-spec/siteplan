import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import type {Firestore} from "firebase-admin/firestore";

let firestore:Firestore|undefined;

function normalizePrivateKey(value:string|undefined):string {
  if(!value) return "";
  let key=value.trim();
  if((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key=key.slice(1,-1).trim();
  }
  key=key
    .replace(/\\\\r\\\\n/g,"\n")
    .replace(/\\\\n/g,"\n")
    .replace(/\\r\\n/g,"\n")
    .replace(/\\n/g,"\n")
    .replace(/\\r/g,"\n")
    .replace(/\r\n/g,"\n")
    .replace(/\r/g,"\n")
    .trim();
  return key;
}

export function adminDb():Firestore {
  if(firestore) return firestore;
  const projectId=process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail=process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey=normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);
  if(!projectId||!clientEmail||!privateKey) {
    throw new Error("إعدادات Firebase غير مكتملة في Vercel: FIREBASE_PROJECT_ID وFIREBASE_CLIENT_EMAIL وFIREBASE_PRIVATE_KEY");
  }
  if(!privateKey.startsWith("-----BEGIN PRIVATE KEY-----") || !privateKey.includes("-----END PRIVATE KEY-----")) {
    throw new Error("تنسيق FIREBASE_PRIVATE_KEY غير صحيح. يجب أن يبدأ بـ BEGIN PRIVATE KEY وينتهي بـ END PRIVATE KEY.");
  }
  const app=getApps().length ? getApps()[0] : initializeApp({
    credential:cert({projectId,clientEmail,privateKey}),
    projectId
  });
  firestore=getFirestore(app);
  return firestore;
}
