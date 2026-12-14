interface ContactPayload {
  formType: "academy" | "studio";
  subject: string;
  senderName: string;
  senderEmail: string;
  formData: Record<string, string>;
}

/** Sends a form to /api/contact. Resolves to null on success, otherwise a message to show the visitor. */
export async function sendContact(payload: ContactPayload): Promise<string | null> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) return null;
    const body = await response.json().catch(() => ({}));
    return body.error || "Failed to send. Please try again.";
  } catch {
    return "An unexpected error occurred. Please try again.";
  }
}
