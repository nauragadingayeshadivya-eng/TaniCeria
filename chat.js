const WEBHOOK = "https://cimolgoreng.app.n8n.cloud/webhook-test/taniceria-feedback";
let sessionId = localStorage.getItem("tc_session");
if (!sessionId) {
  sessionId = crypto.randomUUID();
  localStorage.setItem("tc_session", sessionId);
}

const log = document.getElementById("chat-log");
const input = document.getElementById("chat-input");

function add(who, text) {
  log.innerHTML += `<p><b>${who}:</b> ${text}</p>`;
  log.scrollTop = log.scrollHeight;
}

async function send() {
  const message = input.value.trim();
  if (!message) return;
  add("Kamu", message);
  input.value = "";
  try {
    const res = await fetch(WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, message })
    });
    const data = await res.json();
    add("TaniCeria", data.reply);
  } catch (e) {
    add("TaniCeria", "Maaf, terjadi kesalahan. Coba lagi ya.");
  }
}

document.getElementById("chat-send").onclick = send;
input.addEventListener("keydown", e => { if (e.key === "Enter") send(); });
