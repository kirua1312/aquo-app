import { BRAND } from '../config/brand'

export type ArticleArt = 'sun' | 'ph' | 'moon' | 'update' | 'brush' | 'drop'

export interface Article {
  id: string
  title: string
  summary: string
  date: string
  readMinutes: number
  tag: string
  art: ArticleArt
  body: string[]
}

export const ARTICLES: Article[] = [
  {
    id: 'preparer-ete',
    title: 'Préparer sa piscine pour l’été en 5 étapes',
    summary: 'Remise en route, nettoyage, équilibre de l’eau : la check-list pour une saison sereine.',
    date: '2026-11-28',
    readMinutes: 4,
    tag: 'Conseils',
    art: 'sun',
    body: [
      'Avant la première baignade, commencez par retirer la bâche d’hivernage, la rincer et la laisser sécher à plat avant de la ranger. Profitez-en pour vérifier l’état des skimmers et de la ligne d’eau : c’est là que se concentrent les dépôts accumulés pendant l’hiver.',
      'Remettez ensuite le niveau d’eau à mi-hauteur des skimmers, puis relancez la filtration en continu pendant 48 heures. Un lavage du filtre (contre-lavage pour un filtre à sable) au bout de la première journée évite qu’il ne se colmate trop vite.',
      `C’est le bon moment pour programmer un premier cycle « Complet » sur votre ${BRAND.robot} : fond, parois et ligne d’eau. Pendant la remise en route, deux cycles par jour pendant trois jours suffisent généralement à retrouver une eau limpide.`,
      'Terminez par l’équilibre de l’eau : ajustez d’abord le pH (idéalement entre 7,2 et 7,6), puis le chlore libre (entre 1 et 3 mg/L). Inutile de surdoser : un pH bien réglé rend le chlore beaucoup plus efficace.',
    ],
  },
  {
    id: 'comprendre-ph',
    title: 'Bien comprendre le pH de votre eau',
    summary: 'Pourquoi 7,2 – 7,6 ? Ce que le pH change au confort de baignade et à l’efficacité du chlore.',
    date: '2026-11-14',
    readMinutes: 3,
    tag: 'Qualité de l’eau',
    art: 'ph',
    body: [
      'Le pH mesure l’acidité de l’eau sur une échelle de 0 à 14. Pour une piscine, la zone de confort se situe entre 7,2 et 7,6 : c’est proche du pH des larmes, ce qui évite les yeux rouges et les peaux qui tiraillent.',
      'Au-delà de 7,8, le chlore perd une grande partie de son pouvoir désinfectant et l’eau a tendance à devenir trouble et entartrante. En dessous de 7,0, elle devient agressive pour les équipements et les joints.',
      `Votre application ${BRAND.name} affiche la mesure en continu et vous prévient dès que la valeur sort de la zone recommandée. La carte « État de l’eau » passe alors en orange avec la raison précise.`,
      'Pour corriger, ajoutez du pH moins ou du pH plus par petites doses, filtration en marche, puis attendez quelques heures avant de mesurer à nouveau. La règle d’or : toujours corriger le pH avant le chlore.',
    ],
  },
  {
    id: 'heures-creuses',
    title: 'Heures creuses : nettoyer plus, payer moins',
    summary: 'Programmer les cycles la nuit peut réduire sensiblement la facture d’électricité liée au bassin.',
    date: '2026-10-30',
    readMinutes: 3,
    tag: 'Économies',
    art: 'moon',
    body: [
      'Si votre contrat d’électricité propose des heures creuses, le plus simple est d’y caler la filtration et les cycles de nettoyage. La nuit, l’eau est aussi plus calme : le robot travaille sans être gêné par les baigneurs.',
      `Dans l’onglet Programmation, le préréglage « Heures creuses été » lance votre ${BRAND.robot} chaque soir à 22:00 jusqu’à 6:00. En hiver, le préréglage dédié espace les cycles à trois nuits par semaine.`,
      'Pensez à adapter la durée du cycle à la saison : 2 h 30 en plein été suffisent largement pour un bassin familial, 1 h 30 à 2 h en demi-saison.',
      'Combinée à une filtration réglée sur la température de l’eau (température divisée par deux, en heures), cette organisation limite la consommation sans compromis sur la propreté.',
    ],
  },
  {
    id: 'mise-a-jour-2-4',
    title: `${BRAND.robot} : nouveautés de la mise à jour 2.4`,
    summary: 'Cartographie du bassin plus rapide, mode ligne d’eau amélioré et alarme de présence.',
    date: '2026-10-12',
    readMinutes: 2,
    tag: 'Produit',
    art: 'update',
    body: [
      `La version 2.4 du logiciel ${BRAND.robot} est disponible et s’installe automatiquement lors de la prochaine recharge. Aucune action n’est nécessaire de votre part.`,
      'Au programme : une cartographie du bassin 30 % plus rapide au premier passage, et un mode « Ligne d’eau » qui maintient désormais le robot plus longtemps à la surface pour décoller les dépôts gras.',
      'La grande nouveauté est l’alarme de présence : une fois armée depuis l’application, elle surveille les mouvements dans l’eau et déclenche une sirène et une notification si quelqu’un entre dans le bassin.',
      'Comme toujours, vos réglages de programmation sont conservés après la mise à jour.',
    ],
  },
  {
    id: 'entretien-brosses',
    title: 'Entretenir les brosses de son robot',
    summary: 'Un geste de 5 minutes par mois pour garder une aspiration et une adhérence optimales.',
    date: '2026-09-25',
    readMinutes: 3,
    tag: 'Entretien',
    art: 'brush',
    body: [
      'Les brosses en mousse sont la pièce qui travaille le plus : elles décollent les dépôts et assurent l’adhérence du robot sur les parois. Une brosse usée glisse, grimpe moins bien et nettoie moins finement.',
      'Une fois par mois, sortez le robot de l’eau, laissez-le s’égoutter et rincez les brosses à l’eau claire, sans détergent. Retirez les cheveux et fibres qui s’enroulent autour des axes.',
      'Vérifiez ensuite l’usure : si les rainures sont lisses ou si la mousse est déchirée, il est temps de les remplacer. Avec la formule Care+, une paire de brosses de rechange est incluse chaque année.',
      'Profitez-en pour vider et rincer le panier filtrant : un panier encrassé réduit fortement l’aspiration et la qualité du nettoyage.',
    ],
  },
  {
    id: 'eau-verte',
    title: 'Eau trouble ou verte : les bons réflexes',
    summary: 'Diagnostic rapide et plan d’action en 48 heures pour retrouver une eau cristalline.',
    date: '2026-09-08',
    readMinutes: 4,
    tag: 'Qualité de l’eau',
    art: 'drop',
    body: [
      'Une eau qui verdit est presque toujours le signe d’un manque de désinfection, souvent après une forte chaleur, un orage ou une grosse fréquentation. Premier réflexe : mesurer le pH et le chlore.',
      'Corrigez d’abord le pH pour le ramener vers 7,2, puis réalisez une chloration choc en soirée, filtration en marche continue. Brossez les parois pour remettre les algues en suspension.',
      `Le lendemain, lancez un cycle « Complet » sur votre ${BRAND.robot} et nettoyez le filtre. Il faut parfois deux cycles et un second lavage du filtre pour retrouver une eau parfaitement claire.`,
      'Pour éviter que cela se reproduise, gardez un œil sur la carte « État de l’eau » de l’application : elle vous prévient dès que le chlore devient insuffisant.',
    ],
  },
]
