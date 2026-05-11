import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, setDoc, doc, getDoc, getDocs, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// CONFIGURACIÓN (Pon tus datos aquí)
const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "TU_PROYECTO.firebaseapp.com",
    projectId: "TU_PROYECTO_ID",
    storageBucket: "TU_PROYECTO.appspot.com",
    messagingSenderId: "TU_SENDER_ID",
    appId: "TU_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- LÓGICA DE REGISTRO ---
const registroForm = document.getElementById('registroForm');
if (registroForm) {
    registroForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('nombre').value;
        const correo = document.getElementById('correo').value;
        const pass = document.getElementById('password').value;
        const diagnostico = document.getElementById('diagnostico').value; // Nuevo campo

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, correo, pass);
            
            // COLECCIÓN 1: usuarios (Usando setDoc para que el ID sea el uid del usuario)
            await setDoc(doc(db, "usuarios", userCredential.user.uid), {
                nombre: nombre,
                email: correo,
                diagnostico: diagnostico || "Ninguno",
                fecha_registro: serverTimestamp()
            });
            
            window.location.href = "dashboard.html"; 
        } catch (error) {
            alert("Error al registrar: " + error.message);
        }
    });
}

// --- LÓGICA DE LOGIN ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const correo = document.getElementById('loginCorreo').value;
        const pass = document.getElementById('loginPassword').value;

        try {
            await signInWithEmailAndPassword(auth, correo, pass);
            window.location.href = "dashboard.html"; 
        } catch (error) {
            alert("Credenciales incorrectas.");
        }
    });
}

// --- LÓGICA DE CERRAR SESIÓN ---
const btnLogout = document.getElementById('btnLogout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        signOut(auth).then(() => {
            window.location.href = "login.html"; 
        });
    });
}

// --- LÓGICA DEL DASHBOARD (Colecciones Citas y Chats) ---
async function cargarDatosDashboard(user) {
    // 1. Cargar Perfil de Usuario
    const userDocRef = doc(db, "usuarios", user.uid);
    const userDocSnap = await getDoc(userDocRef);
    
    if (userDocSnap.exists()) {
        const datos = userDocSnap.data();
        document.getElementById('datosExtras').innerHTML = `
            <strong>Nombre:</strong> ${datos.nombre} <br>
            <strong>Diagnóstico/Apoyo:</strong> ${datos.diagnostico}
        `;
    }

    // 2. Cargar Citas
    cargarCitas(user.uid);

    // 3. Cargar Chats
    cargarChats(user.uid);
}

// Función para leer Citas
async function cargarCitas(uid) {
    const listaCitas = document.getElementById('listaCitas');
    const q = query(collection(db, "citas"), where("usuario_id", "==", uid));
    const querySnapshot = await getDocs(q);
    
    listaCitas.innerHTML = ""; // Limpiar lista
    if(querySnapshot.empty) {
        listaCitas.innerHTML = "<li>No tienes citas programadas.</li>";
    } else {
        querySnapshot.forEach((doc) => {
            const cita = doc.data();
            listaCitas.innerHTML += `<li><strong>${cita.fecha_cita}</strong> - ${cita.psicologo} (${cita.estado})</li>`;
        });
    }
}

// Función para leer Chats
async function cargarChats(uid) {
    const listaChats = document.getElementById('listaChats');
    // Busca los chats donde el array 'participantes' contenga el UID del usuario actual
    const q = query(collection(db, "chats"), where("participantes", "array-contains", uid));
    const querySnapshot = await getDocs(q);
    
    listaChats.innerHTML = "";
    if(querySnapshot.empty) {
        listaChats.innerHTML = "<li>No tienes conversaciones activas.</li>";
    } else {
        querySnapshot.forEach((doc) => {
            const chat = doc.data();
            listaChats.innerHTML += `<li>Último mensaje: <em>"${chat.ultimo_mensaje.texto}"</em></li>`;
        });
    }
}

// --- EVENTOS DEL DASHBOARD (Crear Citas y Chats) ---
const formCita = document.getElementById('formCita');
if(formCita) {
    formCita.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user = auth.currentUser;
        const psicologo = document.getElementById('psicologoCita').value;
        const fecha = document.getElementById('fechaCita').value;

        if (user) {
            // COLECCIÓN 2: citas
            await addDoc(collection(db, "citas"), {
                usuario_id: user.uid,
                psicologo: psicologo,
                fecha_cita: fecha,
                notas_bitacora: "Sesión inicial programada.",
                estado: "Pendiente"
            });
            alert("Cita agendada correctamente.");
            cargarCitas(user.uid); // Recargar la lista
        }
    });
}

const btnCrearChat = document.getElementById('btnCrearChat');
if(btnCrearChat) {
    btnCrearChat.addEventListener('click', async () => {
        const user = auth.currentUser;
        if(user) {
            const idPsicologoSimulado = "psicologo_12345"; // En producción, esto viene de la selección del usuario
            
            // COLECCIÓN 3: chats
            await addDoc(collection(db, "chats"), {
                participantes: [user.uid, idPsicologoSimulado],
                ultimo_mensaje: {
                    texto: "Hola, ¿en qué te puedo ayudar hoy?",
                    fecha: serverTimestamp()
                }
            });
            alert("Chat iniciado.");
            cargarChats(user.uid); // Recargar la lista
        }
    });
}

// --- EL GUARDIÁN (Control de Accesos) ---
onAuthStateChanged(auth, (user) => {
    const paginaActual = window.location.pathname;

    if (user) {
        if (paginaActual.includes("login.html") || paginaActual.includes("registro.html")) {
            window.location.href = "dashboard.html";
        }
        
        if (document.getElementById('userEmailDisplay')) {
            document.getElementById('userEmailDisplay').innerText = user.email;
            // Si estamos en el dashboard, cargamos todos los datos del usuario
            cargarDatosDashboard(user);
        }
    } else {
        // Protegemos el dashboard, el index, o si el usuario entra a la ruta raíz "/"
        if (paginaActual.includes("dashboard.html") || paginaActual.includes("index.html") || paginaActual === "/") {
            window.location.href = "login.html";
        }
    }
});