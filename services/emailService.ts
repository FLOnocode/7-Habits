interface SendEmailPayload {
  type: 'welcome' | 'badge_congrats';
  to: string;
  userName?: string;
  badgeName?: string;
  badgeDescription?: string;
  locale?: 'en' | 'fr';
}

const getLocale = (): 'en' | 'fr' =>
  localStorage.getItem('preferred_language') === 'fr' ? 'fr' : 'en';

export const sendAppEmail = async (payload: Omit<SendEmailPayload, 'locale'> & { locale?: 'en' | 'fr' }) => {
  try {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ locale: getLocale(), ...payload }),
    });

    if (!response.ok) {
      console.error(`Email request failed (${response.status})`);
      return false;
    }

    const data = await response.json();
    if (typeof data?.sent !== 'boolean') {
      console.error('Unexpected email response shape');
      return false;
    }
    return data.sent;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
