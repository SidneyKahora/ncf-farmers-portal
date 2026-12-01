/**
 * Njoro Canning's sourcing list. Keep in sync with backend/constants/crops.js,
 * which rejects any crop that is not on this list.
 */
export const CROPS = [
  'Cabbage',
  'Carrots',
  'Chillies',
  'Coriander',
  'Garlic',
  'Gherkins',
  'Green Maize',
  'Potatoes',
  'Rosemary',
  'White Beans',
  'Sweet Corn',
];

/**
 * Crop -> local image served from frontend/public/crops/.
 * Picking a crop in the admin form attaches its path to the tender automatically.
 * To change a picture, replace the file with the same name (see frontend/CROP_IMAGES.md).
 */
export const CROP_IMAGES = {
  Cabbage: '/crops/cabbage.jpg',
  Carrots: '/crops/carrots.jpg',
  Chillies: '/crops/chillies.jpg',
  Coriander: '/crops/coriander.jpg',
  Garlic: '/crops/garlic.jpg',
  Gherkins: '/crops/gherkins.jpg',
  'Green Maize': '/crops/green-maize.jpg',
  Potatoes: '/crops/potatoes.jpg',
  Rosemary: '/crops/rosemary.jpg',
  'White Beans': '/crops/white-beans.jpg',
  'Sweet Corn': '/crops/sweet-corn.jpg',
};
