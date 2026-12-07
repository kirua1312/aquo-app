/**
 * Réglages d'affichage du modèle 3D (public/models/robot.glb).
 * Ajustez ici si le modèle importé est mal orienté ou mal dimensionné :
 * aucun composant à modifier.
 */
export const ROBOT_MODEL = {
  /** Chemin du modèle servi depuis /public. */
  path: '/models/robot.glb',
  /** Rotation de correction autour de l'axe vertical, en degrés (0 = l'avant du modèle regarde +Z). */
  rotationY: 0,
  /** Facteur d'échelle de correction appliqué après la mise à l'échelle automatique. */
  scale: 1,
  /** Taille cible (plus grande dimension) après normalisation, en unités three.js. */
  targetSize: 2.2,
  /** Décalage vertical de correction, en unités three.js. */
  yOffset: 0,
} as const
