import { db } from '../db.js';
import { normalisePhone } from './authController.js';
import { CROPS } from '../constants/crops.js';
import { CONTACT_METHODS, GENDERS, HEARD_ABOUT, PARTNERSHIP_TYPES, WATER_SOURCES } from '../constants/registration.js';
import { sendRegistrationEmails } from '../utils/emailService.js';

const MAX_REGISTRATIONS_PER_PHONE_PER_DAY = 3;
const THANKS = 'Thank you! Your registration has been received. Our team will contact you soon.';

const NAME_RE = /^[\p{L}][\p{L}\p{M}\s'.-]{0,59}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trim, collapse whitespace and cap length. */
const clean = (value, max) =>
  String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, max);

/** GET /api/public/tenders - open tenders for the landing page. Deliberately no prices. */
export async function getPublicTenders(_req, res, next) {
  try {
    const [rows] = await db.query(
      `SELECT PostID, CropName, ExpectedDurationDays, ImageURL
       FROM PostedContracts
       WHERE Status = 'Open'
       ORDER BY CreatedAt DESC`
    );

    res.set('Cache-Control', 'public, max-age=60');
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

/** POST /api/public/register - the 3-step farmer registration wizard */
export async function registerFarmer(req, res, next) {
  try {
    const b = req.body || {};

    // Honeypot: real users never see or fill this field. Pretend success so bots learn nothing.
    if (b.website) return res.status(201).json({ message: THANKS });

    const bad = (message) => res.status(400).json({ message });

    /* ---- Step 1 ---- */
    const firstName = clean(b.firstName, 60);
    const lastName = clean(b.lastName, 60);
    const phone = normalisePhone(b.phone);
    const email = clean(b.email, 150) || null;
    const nationalId = clean(b.nationalId, 20);
    const gender = clean(b.gender, 30);
    const county = clean(b.county, 80);
    const subCounty = clean(b.subCounty, 100);
    const village = clean(b.village, 150);

    if (!NAME_RE.test(firstName)) return bad('Enter your first name.');
    if (!NAME_RE.test(lastName)) return bad('Enter your last name.');
    if (!/^254[71]\d{8}$/.test(phone)) return bad('Enter a valid Kenyan phone number, e.g. 0712 345 678.');
    if (email && !EMAIL_RE.test(email)) return bad('Enter a valid email address, or leave it blank.');
    if (!/^\d{6,10}$/.test(nationalId)) return bad('Enter your National ID number (digits only).');
    if (!GENDERS.includes(gender)) return bad('Select your gender.');
    if (county.length < 3) return bad('Select your county.');
    if (subCounty.length < 2) return bad('Enter your sub-county.');
    if (village.length < 2) return bad('Enter your village or location.');

    /* ---- Step 2 ---- */
    const totalFarmAcres = Number(b.totalFarmAcres);
    const acresForNjoro = Number(b.acresForNjoro);
    const yearsFarming = Number(b.yearsFarming);
    const waterSource = clean(b.waterSource, 40);
    const cooperative = clean(b.cooperative, 120) || null;
    const otherCrops = clean(b.otherCrops, 200) || null;
    const crops = Array.isArray(b.crops) ? [...new Set(b.crops.map((c) => String(c)))] : [];

    if (!Number.isFinite(totalFarmAcres) || totalFarmAcres <= 0 || totalFarmAcres > 100000) {
      return bad('Enter your total farm size in acres.');
    }
    if (!Number.isFinite(acresForNjoro) || acresForNjoro <= 0 || acresForNjoro > totalFarmAcres) {
      return bad('Acres available for us must be more than zero and no more than your total farm size.');
    }
    if (!Number.isInteger(yearsFarming) || yearsFarming < 0 || yearsFarming > 80) {
      return bad('Enter how many years you have been farming.');
    }
    if (!WATER_SOURCES.includes(waterSource)) return bad('Select your main water source.');
    if (!crops.every((c) => CROPS.includes(c))) return bad('Choose crops from the list provided.');
    if (crops.length === 0 && !otherCrops) return bad('Select at least one crop you grow, or list it under other crops.');

    /* ---- Step 3 ---- */
    const partnershipType = clean(b.partnershipType, 30);
    const preferredContact = clean(b.preferredContact, 20);
    const heardAboutUs = clean(b.heardAboutUs, 60);
    const notes = clean(b.notes, 1000) || null;

    if (!PARTNERSHIP_TYPES.includes(partnershipType)) return bad('Choose how you would like to partner with us.');
    if (!CONTACT_METHODS.includes(preferredContact)) return bad('Choose the best way to reach you.');
    if (preferredContact === 'Email' && !email) return bad('You chose email as your contact method, so please enter your email address.');
    if (!HEARD_ABOUT.includes(heardAboutUs)) return bad('Tell us how you heard about us.');
    if (b.consent !== true) return bad('Please tick the consent box so we can store your details and contact you.');

    /* ---- Abuse guard on top of the per-IP rate limit ---- */
    const [recent] = await db.execute(
      'SELECT COUNT(*) AS n FROM FarmerRegistrations WHERE Phone = ? AND CreatedAt > (NOW() - INTERVAL 24 HOUR)',
      [phone]
    );
    if (Number(recent[0].n) >= MAX_REGISTRATIONS_PER_PHONE_PER_DAY) {
      return res.status(429).json({ message: 'This number was used for several registrations today. Please try again tomorrow.' });
    }

    await db.execute(
      `INSERT INTO FarmerRegistrations
         (FirstName, LastName, Phone, Email, NationalID, Gender, County, SubCounty, Village,
          TotalFarmAcres, AcresForNjoro, YearsFarming, WaterSource, Cooperative, CropsGrown, OtherCrops,
          PartnershipType, PreferredContact, HeardAboutUs, Notes, ConsentGiven)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        firstName, lastName, phone, email, nationalId, gender, county, subCounty, village,
        totalFarmAcres, acresForNjoro, yearsFarming, waterSource, cooperative, crops.join(', '), otherCrops,
        partnershipType, preferredContact, heardAboutUs, notes,
      ]
    );

    // Trigger automated emails in the background
    sendRegistrationEmails({
      firstName,
      lastName,
      phone,
      email,
      county,
      subCounty,
      totalAcres: totalFarmAcres,
      availableAcres: acresForNjoro,
      crops: crops.join(', '),
      partnershipType
    });

    res.status(201).json({ message: THANKS });
  } catch (err) {
    next(err);
  }
}