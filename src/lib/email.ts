export async function sendEmail(to: string, subject: string, text: string) {
  if (
    !process.env.EMAIL_API_URL ||
    !process.env.EMAIL_API_KEY ||
    !process.env.EMAIL_FROM
  )
    throw new Error("Email provider is not configured");
  const response = await fetch(process.env.EMAIL_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.EMAIL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Email delivery failed");
}
