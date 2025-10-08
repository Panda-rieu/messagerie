const firebaseConfig = {
  apiKey: "AIzaSyB0dJUXcZ3DnzrcVd78AVAzSH-ARMWUaP8",
  authDomain: "projectd-fujiwara.firebaseapp.com",
  projectId: "projectd-fujiwara",
  storageBucket: "projectd-fujiwara.firebasestorage.app",
  messagingSenderId: "935716032185",
  appId: "1:935716032185:web:20ef0eea1c572661d01568",
  measurementId: "G-KZKCS51B7P"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// 🌧️ Effet pluie
const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");
let drops = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

for (let i = 0; i < 150; i++) {
  drops.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    len: Math.random() * 15 + 10,
    speed: Math.random() * 4 + 2
  });
}

function drawRain() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(163,211,255,0.6)";
  ctx.lineWidth = 1.2;
  for (let d of drops) {
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x, d.y + d.len);
    ctx.stroke();
    d.y += d.speed;
    if (d.y > canvas.height) {
      d.y = -20;
      d.x = Math.random() * canvas.width;
    }
  }
  requestAnimationFrame(drawRain);
}
drawRain();

// 💬 Gestion des messages
const form = document.getElementById("msgForm");
const msgContainer = document.getElementById("messages");

form.addEventListener("submit", e => {
  e.preventDefault();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!subject || !message) return;

  const now = Date.now(); // timestamp en millisecondes
db.ref("messages").push({
  subject: subject,
  message: message,
  date: new Date(now).toLocaleString(),
  timestamp: now
});

  form.reset();
});

// 🔄 Affichage en direct
const ONE_DAY = 24 * 60 * 60 * 1000; // 24 heures en millisecondes

db.ref("messages").on("child_added", snapshot=>{
  const data = snapshot.val();
  const now = Date.now();

  // vérifier si le message a moins de 24 heures
  if(now - data.timestamp <= ONE_DAY){
    const div = document.createElement("div");
    div.classList.add("message");
    div.innerHTML = `<h3>${data.subject}</h3><p>${data.message}</p><small>${data.date}</small>`;
    msgContainer.prepend(div);
  } else {
    // supprimer le message de Firebase s'il a plus de 24h
    snapshot.ref.remove();
  }
});