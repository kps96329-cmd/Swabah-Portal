import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAel1vZbv_vHCzap52X-tr7ddo3Er6_dd0',
  authDomain: 'swabah-portal.firebaseapp.com',
  projectId: 'swabah-portal',
  storageBucket: 'swabah-portal.firebasestorage.app',
  messagingSenderId: '424348638275',
  appId: '1:424348638275:web:ab477156d93831fdf2c8f6'
};

export const firebaseReady = true;
let app;
if (firebaseReady) app = initializeApp(firebaseConfig);
export const auth = app && getAuth(app);
export const db = app && getFirestore(app);
