import crypto from "crypto"

const FEEXPAY_API_BASE = "https://api.feexpay.me/api"

interface InitiatePaymentParams {
  amount: number
  orderId: string
  customerPhone: string
  description: string
}

interface InitiatePaymentResult {
  paymentUrl: string
  reference: string
}

export async function initiatePayment({
  amount,
  orderId,
  customerPhone,
  description,
}: InitiatePaymentParams): Promise<InitiatePaymentResult> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL
  const callbackUrl = `${appUrl}/api/feexpay/webhook`
  const returnUrl = `${appUrl}/checkout/success?orderId=${orderId}`

  const response = await fetch(`${FEEXPAY_API_BASE}/transactions/public/requesttopay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.FEEXPAY_API_KEY}`,
    },
    body: JSON.stringify({
      amount,
      shop_id: process.env.FEEXPAY_SHOP_ID,
      custom_id: orderId,
      description,
      callback: callbackUrl,
      return_url: returnUrl,
      phone_number: customerPhone,
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Feexpay API error (${response.status}): ${text}`)
  }

  const data = await response.json()

  return {
    paymentUrl: data.payment_url ?? data.url ?? data.link ?? "",
    reference: data.reference ?? data.id ?? orderId,
  }
}

export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex")
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(signature, "utf8")
    )
  } catch {
    return false
  }
}
