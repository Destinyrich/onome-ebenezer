const BASE = process.env.PAYSTACK_BASE_URL || 'https://api.paystack.co';

function headers() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error('PAYSTACK_SECRET_KEY is not set.');
  return { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
}

export async function initPayment({ email, amountKobo, reference, callbackUrl, metadata = {} }) {
  const res = await fetch(`${BASE}/transaction/initialize`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ email, amount: Math.round(amountKobo), reference, callback_url: callbackUrl, metadata }),
  });
  return res.json();
}

export async function verifyPayment(reference) {
  const res = await fetch(`${BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: headers(),
    cache: 'no-store',
  });
  return res.json();
}
