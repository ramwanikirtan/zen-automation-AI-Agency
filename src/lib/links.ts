import { contact } from '../content/home';
import { contactDetails } from '../content/site';
import type { Lang } from './i18n';

export const whatsappLink = (lang: Lang) =>
  `https://wa.me/${contactDetails.whatsapp}?text=${encodeURIComponent(contact.message[lang])}`;
export const mailLink = (lang: Lang) =>
  `mailto:${contactDetails.email}?subject=${encodeURIComponent(contact.subject[lang])}`;
