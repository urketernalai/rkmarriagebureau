import { prisma } from './prisma';

export const DEFAULT_BUREAU_WHATSAPP = '+91 89777 18577';

export interface ProfileWhatsAppDetails {
  matrimonyId: string;
  fullName?: string | null;
  phoneNumber?: string | null;
  gender?: string | null;
  age?: number | string | null;
  height?: string | null;
  maritalStatus?: string | null;
  religion?: string | null;
  motherTongue?: string | null;
  highestQualification?: string | null;
  profession?: string | null;
  city?: string | null;
  state?: string | null;
}

export function normalizeWhatsAppDigits(
  rawNumber: string | null | undefined,
  fallback: string = DEFAULT_BUREAU_WHATSAPP
): string {
  const digits = (rawNumber || '').replace(/\D/g, '');
  const resolved = digits || fallback.replace(/\D/g, '');
  if (resolved.length === 10) {
    return `91${resolved}`;
  }
  return resolved;
}

export function buildBriefProfileWhatsAppMessage(
  officialNumber: string | null | undefined,
  details: ProfileWhatsAppDetails
): string {
  const officialDisplay = (officialNumber || DEFAULT_BUREAU_WHATSAPP).trim();
  const location = [details.city, details.state].filter(Boolean).join(', ');
  const genderAge = [
    details.gender || null,
    details.age !== undefined && details.age !== null && details.age !== ''
      ? `${details.age} yrs`
      : null,
  ]
    .filter(Boolean)
    .join(', ');
  const heightMarital = [details.height, details.maritalStatus]
    .filter(Boolean)
    .join(' | ');
  const religionTongue = [details.religion, details.motherTongue]
    .filter(Boolean)
    .join(' | ');
  const eduProfession = [details.highestQualification, details.profession]
    .filter(Boolean)
    .join(' — ');

  return [
    `Namaste${details.fullName ? ` ${details.fullName}` : ''},`,
    `Welcome to *RK Marriage Bureau*!`,
    ``,
    `Your Matrimony Registration ID is ready:`,
    `*Registration ID:* ${details.matrimonyId}`,
    details.fullName ? `*Name:* ${details.fullName}` : '',
    genderAge ? `*Gender / Age:* ${genderAge}` : '',
    heightMarital ? `*Height / Status:* ${heightMarital}` : '',
    religionTongue ? `*Religion / Tongue:* ${religionTongue}` : '',
    eduProfession ? `*Education / Work:* ${eduProfession}` : '',
    location ? `*Location:* ${location}` : '',
    details.phoneNumber ? `*Registered Login Mobile:* ${details.phoneNumber}` : '',
    ``,
    `Sent from RK Marriage Bureau Official WhatsApp (${officialDisplay}).`,
    `Save your ID (${details.matrimonyId}) to log in, search profiles, and connect with matches.`,
  ]
    .filter((line, idx, arr) => {
      if (line !== '') return true;
      // Avoid consecutive blank lines when optional middle fields are empty
      return idx > 0 && arr[idx - 1] !== '';
    })
    .join('\n');
}

export function buildMemberWhatsAppMessageUrl(
  memberPhoneNumber: string | null | undefined,
  officialNumber: string | null | undefined,
  details: ProfileWhatsAppDetails
): string {
  const digits = normalizeWhatsAppDigits(memberPhoneNumber, officialNumber || DEFAULT_BUREAU_WHATSAPP);
  const message = buildBriefProfileWhatsAppMessage(officialNumber, details);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMatrimonyIdWhatsAppUrl(
  rawWhatsAppNumber: string | null | undefined,
  details: ProfileWhatsAppDetails
): string {
  const officialDisplay = (rawWhatsAppNumber || DEFAULT_BUREAU_WHATSAPP).trim();
  const cleanDigits = normalizeWhatsAppDigits(officialDisplay, DEFAULT_BUREAU_WHATSAPP);
  const message = buildBriefProfileWhatsAppMessage(officialDisplay, details);
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export async function dispatchProfileIdWhatsAppNotification(
  params: ProfileWhatsAppDetails & {
    userId: string;
    fullName: string;
    phoneNumber: string;
  }
) {
  const officialNumber = process.env.BUREAU_WHATSAPP_NUMBER || DEFAULT_BUREAU_WHATSAPP;
  const officialDigits = normalizeWhatsAppDigits(officialNumber, DEFAULT_BUREAU_WHATSAPP);
  const memberDigits = normalizeWhatsAppDigits(params.phoneNumber, officialNumber);
  const messageBody = buildBriefProfileWhatsAppMessage(officialNumber, params);
  const whatsappUrl = buildMatrimonyIdWhatsAppUrl(officialNumber, params);
  const memberWhatsappUrl = buildMemberWhatsAppMessageUrl(params.phoneNumber, officialNumber, params);

  let autoDispatched = false;

  try {
    // 1. Always log an in-app notification so the user sees their generated ID & WhatsApp action in Dashboard
    await prisma.notification.create({
      data: {
        userId: params.userId,
        title: `Matrimony ID ${params.matrimonyId} Generated`,
        message: `Your unique Registration ID ${params.matrimonyId} and brief profile details are ready for WhatsApp (${params.phoneNumber}) from ${officialNumber}.`,
        type: 'SYSTEM',
        link: memberWhatsappUrl,
      },
    });
  } catch (err) {
    console.error('[WhatsApp Notify] In-app notification log error:', err);
  }

  // 2. If a WhatsApp webhook/gateway URL is configured, dispatch automatically to the member's login phone number
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'PROFILE_MATRIMONY_ID_GENERATED',
          from: officialNumber,
          fromDigits: officialDigits,
          to: params.phoneNumber,
          toDigits: memberDigits,
          matrimonyId: params.matrimonyId,
          fullName: params.fullName,
          message: messageBody,
          details: {
            matrimonyId: params.matrimonyId,
            fullName: params.fullName,
            phoneNumber: params.phoneNumber,
            gender: params.gender,
            age: params.age,
            height: params.height,
            maritalStatus: params.maritalStatus,
            religion: params.religion,
            motherTongue: params.motherTongue,
            highestQualification: params.highestQualification,
            profession: params.profession,
            city: params.city,
            state: params.state,
          },
          memberWhatsappUrl,
          bureauWhatsappUrl: whatsappUrl,
        }),
      });
      autoDispatched = resp.ok;
    } catch (err) {
      console.error('[WhatsApp Notify] Webhook dispatch error:', err);
    }
  }

  // 3. Optional Meta WhatsApp Cloud API support if configured
  const waToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (waToken && waPhoneId && !autoDispatched) {
    try {
      const resp = await fetch(`https://graph.facebook.com/v19.0/${waPhoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: memberDigits,
          type: 'text',
          text: {
            body: messageBody,
          },
        }),
      });
      autoDispatched = resp.ok;
    } catch (err) {
      console.error('[WhatsApp Notify] Cloud API dispatch error:', err);
    }
  }

  return {
    officialNumber,
    whatsappUrl,
    memberWhatsappUrl,
    messageBody,
    autoDispatched,
  };
}
