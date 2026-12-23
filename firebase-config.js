// Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyB_HMB9pHHVhSttXSABizrkFRXML3Hrlh8",
    authDomain: "vuon-xanh-market.firebaseapp.com",
    projectId: "vuon-xanh-market",
    storageBucket: "vuon-xanh-market.firebasestorage.app",
    messagingSenderId: "96844960529",
    appId: "1:96844960529:web:390dc960ffb4f8d87db2b0"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);