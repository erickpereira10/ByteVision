import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {getAuth,signInWithEmailAndPassword} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {getFirestore,doc,getDoc} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {firebaseConfig} from "../js/firebase-config.js";
document.getElementById("loginForm").addEventListener("submit",async e=>{e.preventDefault();const m=document.getElementById("message");m.textContent="Verificando...";
try{const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app),c=await signInWithEmailAndPassword(auth,document.getElementById("email").value,document.getElementById("password").value);
const a=await getDoc(doc(db,"admins",c.user.uid));if(!a.exists()){await auth.signOut();throw new Error("Conta sem permissão de administrador.");}location.href="dashboard.html";
}catch(err){m.textContent=err.code==="auth/invalid-credential"?"E-mail ou senha inválidos.":err.message;}});
