import { prisma } from './prisma';

export const DEFAULT_BUREAU_WHATSAPP = '+91 89777 18577';

export function buildMatrimonyIdWhatsAppUrl(
  rawWhatsAppNumber: string | null | undefined,
  details: {
    matrimonyId: string;
    fullName?: string;
    phoneNumber?: string;
    city?: string;
    state?: string;
  }
): string {
  const digits = (rawWhatsAppNumber || DEFAULT_BUREAU_WHATSAPP).replace(/\D/g, '');
  const waPhone = digits.length === 10 ? `91${digits}` : digits || '918977718577';

  const lines = [
    'Namaste RK Marriage Bureau!',
    'I have completed my Matrimony Profile Registration.',
    `Generated Matrimony ID: *${details.matrimonyId}*`,
  ];
  if (details.fullName) lines.push(`Name: ${details.fullName}`);
  if (details.phoneNumber) lines.push(`Registered Mobile: ${details.phoneNumber}`);
  if (details.city || details.state) {
    lines.push(`Location: ${[details.city, details.state].filter(Boolean).join(', ')}`);
  }
  lines.push('Please verify my profile and share next steps.');

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function dispatchProfileIdWhatsAppNotification(params: {
  userId: string;
  matrimonyId: string;
  fullName: string;
  phoneNumber: string;
  city?: string;
  state?: string;
}) {
  const cfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } });
  const officialNumber = cfg?.whatsappNumber || DEFAULT_BUREAU_WHATSAPP;
  const whatsappUrl = buildMatrimonyIdWhatsAppUrl(officialNumber, params);

  let autoDispatched = false;
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  const cloudToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  const messageBody =
    `RK Marriage Bureau - New Profile Registered: ${params.matrimonyId} | ` +
    `Name: ${params.fullName} | Mobile: ${params.phoneNumber} | City: ${params.city || 'India'}`;

  try {
    if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: officialNumber,
          matrimonyId: params.matrimonyId,
          fullName: params.fullName,
          phoneNumber: params.phoneNumber,
          message: messageBody,
        }),
      });
      autoDispatched = res.ok;
    } else if (cloudToken && phoneId) {
      const toDigits = officialNumber.replace(/\D/g, '');
      const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cloudToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: toDigits.length === 10 ? `91${toDigits}` : toDigits,
          type: 'text',
          text: { body: messageBody },
        }),
      });
      autoDispatched = res.ok;
    }
  } catch (err) {
    console.error('Optional WhatsApp API dispatch error:', err);
  }

  await prisma.notification.create({
    data: {
      userId: params.userId,
      title: `Matrimony ID ${params.matrimonyId} Generated`,
      message: `Send your generated Matrimony ID (${params.matrimonyId}) on WhatsApp to ${officialNumber} for quick bureau verification.`,
      type: 'SYSTEM',
      link: `/register/success?matrimonyId=${encodeURIComponent(params.matrimonyId)}`,
    },
  });

  return {
    officialNumber,
    whatsappUrl,
    autoDispatched,
  };
}
