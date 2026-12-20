// Loads the n8n chat widget (floating bubble, bottom-right).
(async () => {
  const cfg = window.TANICERIA_CONFIG || {};
  const { createChat } = await import("https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js");
  createChat({
    webhookUrl: cfg.chatWebhookUrl,
    initialMessages: ["Halo! 🌱 Aku Teman Tani. Tanya apa saja tentang tanaman, hidroponik, atau greenhouse, ya!"],
    i18n: { en: {
      title: "Teman Tani 🌱", subtitle: "Tanya apa saja tentang pertanian!",
      footer: "", getStarted: "Mulai Ngobrol", inputPlaceholder: "Tulis pertanyaanmu..."
    } }
  });
})();
