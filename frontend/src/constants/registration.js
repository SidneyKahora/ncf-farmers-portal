/** Option lists for the registration wizard. Keep in sync with backend/constants/registration.js */

export const COUNTIES = [
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa', 'Homa Bay', 'Isiolo', 'Kajiado',
  'Kakamega', 'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia',
  'Lamu', 'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa', "Murang'a", 'Nairobi',
  'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua', 'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River',
  'Tharaka-Nithi', 'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot',
];

export const GENDERS = ['Male', 'Female', 'Prefer not to say'];

export const WATER_SOURCES = ['Rain-fed only', 'Borehole', 'River or stream', 'Irrigation scheme', 'Dam or water pan', 'Piped water', 'Other'];

export const PARTNERSHIP_TYPES = [
  { value: 'Supply fresh produce', hint: 'Sell what you harvest to the factory' },
  { value: 'Contract farming', hint: 'Grow agreed crops under a contract' },
  { value: 'Both', hint: 'Supply produce and farm under contract' },
];

export const CONTACT_METHODS = ['Phone call', 'WhatsApp', 'SMS', 'Email'];

export const HEARD_ABOUT = [
  'Radio',
  'Farmer referral',
  'Social media',
  'Agricultural extension officer',
  'Cooperative or farmer group',
  'Field day or exhibition',
  'Njoro Canning staff',
  'Other',
];
