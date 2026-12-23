const SEND_FAILED = "Sorry, this could not be sent. Please check your connection and try again.";

/** Posts a public form. Returns null once the server has saved it, otherwise a message to show the visitor. */
export async function submitForm(url: string, data: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) return null;
    if (res.status === 400) {
      const body = await res.json().catch(() => null);
      if (typeof body?.error === "string") return body.error;
    }
    return SEND_FAILED;
  } catch {
    return SEND_FAILED;
  }
}
