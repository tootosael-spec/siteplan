import {cert,getApps,initializeApp} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import type {Firestore} from "firebase-admin/firestore";

let firestore:Firestore|undefined;

export function adminDb():Firestore {
  if(firestore) return firestore;
  const projectId=process.env.FIREBASE_PROJECT_ID;
  const clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n");
  if(!projectId||!clientEmail||!privateKey) {
    throw new Error("إعدادات Firebase غير مكتملة في Vercel: FIREBASE_PROJECT_ID وFIREBASE_CLIENT_EMAIL وFIREBASE_PRIVATE_KEY");
  }
  const app=getApps().length ? getApps()[0] : initializeApp({
    credential:cert({projectId,clientEmail,privateKey}),
    projectId
  });
  firestore=getFirestore(app);
  return firestore;
}
