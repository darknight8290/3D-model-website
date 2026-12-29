export async function sendNotification({
  name,
  email,
  budget,
  message,
}) {
  const {
    BREVO_API_KEY,
    SENDER_EMAIL,
    NOTIFY_EMAIL,
  } = process.env

  if (!BREVO_API_KEY || !SENDER_EMAIL || !NOTIFY_EMAIL) {
    throw new Error('Brevo settings are missing in .env')
  }

  const response = await fetch(
    'https://api.brevo.com/v3/smtp/email',
    {
      method: 'POST',

      headers: {
        'api-key': BREVO_API_KEY,
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        sender: {
          name: 'MarkexaIndia Website',
          email: SENDER_EMAIL,
        },

        to: [{ email: NOTIFY_EMAIL }],

        replyTo: {
          email,
          name,
        },

        subject: `New enquiry from ${name}`,

        textContent: `Name: ${name}
Email: ${email}
Budget: ${budget || 'Not given'}

Message:
${message}`,
      }),
    }
  )

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.message || `Brevo failed: ${response.status}`
    )
  }

  console.log('Brevo accepted email:', data.messageId)
}