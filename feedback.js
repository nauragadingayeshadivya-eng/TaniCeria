// Floating feedback button + form. Sends JSON to the n8n webhook, which emails it.
(() => {
  const rootCfg = window.TANICERIA_CONFIG || {};
  const webhookUrl =
    typeof rootCfg.feedbackWebhookUrl === "string"
      ? rootCfg.feedbackWebhookUrl
      : rootCfg.feedbackWebhookUrl?.url || "";

  if (!webhookUrl) {
    console.warn("TANICERIA_CONFIG.feedbackWebhookUrl belum diatur.");
    return;
  }

  const page = location.pathname.split("/").pop() || "index.html";

  const wrap = document.createElement("div");
  wrap.className = "fb-root";
  wrap.innerHTML = `
    <button class="fb-toggle" type="button" aria-expanded="false" aria-controls="fbPanel">💌 Kirim Saran</button>
    <form class="fb-panel" id="fbPanel" hidden>
      <h3>💌 Kirim Saran</h3>
      <label>Nama <input name="name" maxlength="60" required></label>
      <label>Email orang tua / guru (opsional)
        <input name="email" type="email" maxlength="100"></label>
      <label>Pesan <textarea name="message" rows="4" maxlength="1000" required></textarea></label>
      <input name="website" class="fb-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn" type="submit">Kirim</button>
      <p class="fb-status" role="status" aria-live="polite"></p>
    </form>`;
  document.body.appendChild(wrap);

  const toggle = wrap.querySelector(".fb-toggle");
  const form = wrap.querySelector("form");
  const status = wrap.querySelector(".fb-status");
  const submitBtn = form.querySelector('button[type="submit"]');

  toggle.addEventListener("click", () => {
    form.hidden = !form.hidden;
    toggle.setAttribute("aria-expanded", String(!form.hidden));
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // honeypot: bots fill this
    delete data.website;

    data.type = "feedback";
    data.name = data.name.trim();
    data.email = (data.email || "").trim(); // kosongkan jika tidak diisi
    data.message = data.message.trim();
    data.page = page;
    data.sentAt = new Date().toISOString();

    submitBtn.disabled = true;
    status.textContent = "Mengirim...";

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      status.textContent = data.email
        ? `✅ Terima kasih! Saran terkirim & salinan dikirim ke ${data.email}.`
        : "✅ Terima kasih! Sarannya sudah terkirim.";
      form.reset();
    } catch (err) {
      console.error(err);
      status.textContent = "Maaf, gagal mengirim. Coba lagi nanti.";
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Optional: call this from quiz.html when the quiz ends to email the score.
  window.sendQuizResult = (score, total, recipientEmail = "") =>
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "quiz-result",
        page,
        score,
        total,
        email: (recipientEmail || "").trim(),
        sentAt: new Date().toISOString()
      })
    }).catch(() => {});
})();
