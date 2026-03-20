import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig: FirebaseOptions = {
	apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
	authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

type RequiredFirebaseConfigKey =
	| "apiKey"
	| "authDomain"
	| "projectId"
	| "storageBucket"
	| "messagingSenderId"
	| "appId";

const envVarNameByConfigKey: Record<RequiredFirebaseConfigKey, string> = {
	apiKey: "NEXT_PUBLIC_FIREBASE_API_KEY",
	authDomain: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
	projectId: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
	storageBucket: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
	messagingSenderId: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
	appId: "NEXT_PUBLIC_FIREBASE_APP_ID",
};

const missingEnvVars = Object.entries(firebaseConfig)
	.filter(([, value]) => !value)
	.map(([key]) => envVarNameByConfigKey[key as RequiredFirebaseConfigKey]);

if (missingEnvVars.length > 0) {
	throw new Error(
		`Missing Firebase environment variables: ${missingEnvVars.join(", ")}`,
	);
}

// Reuse existing app instance in environments with hot reload.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
