import { BRAND } from '../config/brand'

export const USER = {
  firstName: 'Camille',
  lastName: 'Martin',
  since: 'mars 2025',
  serial: 'AQ1-2503-0417',
  warrantyUntil: '2030-03-12',
  renewal: '2027-01-07',
}

export type PlanId = 'essential' | 'care' | 'premium'

export const PLANS: Array<{ id: PlanId; name: string; price: string; perks: string[] }> = [
  {
    id: 'essential',
    name: BRAND.plans.essential,
    price: '4,90',
    perks: ['Garantie 2 ans', 'SAV par email', 'Mises à jour logicielles'],
  },
  {
    id: 'care',
    name: BRAND.plans.care,
    price: '9,90',
    perks: ['Garantie étendue 5 ans', 'SAV prioritaire 7 j/7', '1 paire de brosses offerte par an', 'Diagnostic à distance'],
  },
  {
    id: 'premium',
    name: BRAND.plans.premium,
    price: '14,90',
    perks: ['Tous les avantages Care+', 'Intervention à domicile sous 48 h', 'Robot de prêt pendant réparation', 'Révision annuelle incluse'],
  },
]

export const ISSUE_TYPES = [
  'Ne démarre pas',
  'Ne grimpe plus aux parois',
  'Bruit anormal',
  'Chenille ou brosse abîmée',
  'Application / connexion',
  'Autre',
]

export interface Ticket {
  id: string
  subject: string
  date: string
  status: 'open' | 'resolved'
}

export const PAST_TICKETS: Ticket[] = [
  { id: '4791', subject: 'Remplacement des brosses', date: '2026-10-14', status: 'resolved' },
  { id: '4652', subject: 'Ne grimpe plus aux parois', date: '2026-07-02', status: 'resolved' },
]
