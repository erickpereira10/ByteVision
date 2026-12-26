import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyA-pKJWbmclA_oRopppGDSIFJ51Ov3hpRw",
  authDomain: "byte-vision-badec.firebaseapp.com",
  projectId: "byte-vision-badec",
  storageBucket: "byte-vision-badec.firebasestorage.app",
  messagingSenderId: "166811999194",
  appId: "1:166811999194:web:d9c4a709459b74e6707ee3"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);