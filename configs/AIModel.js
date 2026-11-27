// Thin client for /api/gemini. Keeps the same `chatSession.sendMessage(prompt)`
// shape the components already use: result.response.text()
export const chatSession = {
    async sendMessage(prompt) {
        const res = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `AI request failed (${res.status})`);
        }
        const { text } = await res.json();
        return { response: { text: () => text } };
    },
};
