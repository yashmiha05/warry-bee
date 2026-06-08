import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDr-gj3TY2lO5mLdkDcBTCGSukdfn70vjY",
  authDomain: "warry-bee.firebaseapp.com",
  databaseURL: "https://warry-bee-default-rtdb.firebaseio.com",
  projectId: "warry-bee",
  storageBucket: "warry-bee.firebasestorage.app",
  messagingSenderId: "975090561690",
  appId: "1:975090561690:web:b1ee561dbe84710a822523"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { auth, db };