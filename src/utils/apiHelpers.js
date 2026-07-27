/** Normalize API list responses */
export function unwrapList(response) {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

/** Normalize single object responses */
export function unwrapData(response) {
  return response?.data?.data ?? response?.data ?? null;
}

/** Backend enums are lowercase; UI may use uppercase */
export function normalizeStatus(value) {
  return String(value || '').toLowerCase();
}

export function statusMatches(a, b) {
  return normalizeStatus(a) === normalizeStatus(b);
}

export function formatCurrency(amount, currency = 'USD') {
  const num = Number(amount || 0);
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(num);
  } catch {
    return `$${num.toLocaleString()}`;
  }
}

export function formatPhoneDisplay(phone) {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length >= 12) {
    return `+92 ${digits.slice(2, 4)} ${digits.slice(4)}`;
  }
  return phone;
}

export const DEFAULT_PROFILE = {
  full_name: 'Khizar',
  name: 'Khizar',
  professional_title: 'Full-Stack Software Engineer',
  tagline: 'I build software products, not just websites.',
  bio: 'Specializing in architecting complex web ecosystems that blend high-performance backend infrastructure with intuitive, high-density frontend interfaces.',
  location: 'Mandian, Abbottabad, Pakistan',
  email_public: 'devworkspace3300@gmail.com',
  email: 'devworkspace3300@gmail.com',
  whatsapp_number: '923328912706',
  availability_status: 'available',
  profile_image_url: '/portfolio_image.png',
  resume_url: '/Khizar_Ahmad_Resume.pdf',
  social_links: {
    github: 'https://github.com/itskhizar',
    linkedin: 'https://www.linkedin.com/in/khizar-ahmad-0b2935248/',
    twitter: '',
    whatsapp: 'https://wa.me/923328912706',
  },
};

export function mergeProfile(apiData, fallback = DEFAULT_PROFILE) {
  if (!apiData) return { ...fallback };
  return {
    ...fallback,
    ...apiData,
    profile_image_url: apiData.profile_image_url || fallback.profile_image_url,
    resume_url: (apiData.resume_url && apiData.resume_url !== '#') ? apiData.resume_url : fallback.resume_url,
    name: apiData.full_name || apiData.name || fallback.name,
    email: apiData.email_public || apiData.email || fallback.email,
    social_links: {
      ...fallback.social_links,
      github: apiData.github_url || fallback.social_links?.github || 'https://github.com/itskhizar',
      linkedin: apiData.linkedin_url || fallback.social_links?.linkedin || 'https://www.linkedin.com/in/khizar-ahmad-0b2935248/',
      twitter: apiData.twitter_url || fallback.social_links?.twitter || '',
      whatsapp: apiData.whatsapp_number
        ? (String(apiData.whatsapp_number).startsWith('http')
          ? apiData.whatsapp_number
          : `https://wa.me/${String(apiData.whatsapp_number).replace(/\D/g, '')}`)
        : fallback.social_links?.whatsapp || 'https://wa.me/923328912706',
    },
  };
}

/** Blog content field varies between API versions */
export function getBlogContent(post) {
  return post?.body_html || post?.content || '';
}

/** Review comment field mapping */
export function getReviewComment(review) {
  return review?.comment || review?.review_text || '';
}
