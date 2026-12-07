/**
 * Identité de marque centralisée.
 * Pour renommer l'app : changez uniquement BRAND_NAME ci-dessous.
 */
const BRAND_NAME = 'AQUO'

const slug = BRAND_NAME.toLowerCase().replace(/[^a-z0-9]+/g, '')

export const BRAND = {
  name: BRAND_NAME,
  robot: `${BRAND_NAME} One`,
  tagline: 'Votre piscine, toujours limpide.',
  description: `Pilotez votre robot de piscine ${BRAND_NAME} One : mesures de l'eau, programmation, alarme et SAV.`,
  plans: {
    essential: `${BRAND_NAME} Essentiel`,
    care: `${BRAND_NAME} Care+`,
    premium: `${BRAND_NAME} Premium`,
  },
  support: {
    phone: '01 00 00 00 00',
    phoneHref: 'tel:+33100000000',
    email: `sav@${slug}.fr`,
    chat: '06 00 00 00 00',
    hours: 'Lun–Ven 9h–19h · Sam 9h–13h',
  },
  storagePrefix: `${slug}:v1:`,
} as const
