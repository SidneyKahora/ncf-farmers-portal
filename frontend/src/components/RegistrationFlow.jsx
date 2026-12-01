import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Handshake, Loader2, Sprout, UserRound } from 'lucide-react';
import api, { getErrorMessage } from '../api.js';
import { CROPS } from '../constants/crops.js';
import {
  CONTACT_METHODS,
  COUNTIES,
  GENDERS,
  HEARD_ABOUT,
  PARTNERSHIP_TYPES,
  WATER_SOURCES,
} from '../constants/registration.js';
import { Reveal, SectionHeading } from './Reveal.jsx';

const STEPS = [
  { id: 1, title: 'About you', icon: UserRound },
  { id: 2, title: 'Your farm', icon: Sprout },
  { id: 3, title: 'Partnership', icon: Handshake },
];

const INITIAL = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  nationalId: '',
  gender: '',
  county: '',
  subCounty: '',
  village: '',
  totalFarmAcres: '',
  acresForNjoro: '',
  yearsFarming: '',
  waterSource: '',
  cooperative: '',
  crops: [],
  otherCrops: '',
  partnershipType: '',
  preferredContact: '',
  heardAboutUs: '',
  notes: '',
  consent: false,
  website: '', // honeypot, always empty for real users
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalisePhone(raw) {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0')) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return digits;
}

/** Returns { field: message } for the given step. Empty object = valid. */
function validate(step, d) {
  const e = {};
  if (step === 1) {
    if (!d.firstName.trim()) e.firstName = 'Enter your first name.';
    if (!d.lastName.trim()) e.lastName = 'Enter your last name.';
    if (!/^254[71]\d{8}$/.test(normalisePhone(d.phone))) e.phone = 'Enter a valid number, e.g. 0712 345 678.';
    if (d.email.trim() && !EMAIL_RE.test(d.email.trim())) e.email = 'Enter a valid email address.';
    if (!/^\d{6,10}$/.test(d.nationalId.trim())) e.nationalId = 'Enter your ID number (digits only).';
    if (!d.gender) e.gender = 'Select an option.';
    if (!d.county) e.county = 'Select your county.';
    if (!d.subCounty.trim()) e.subCounty = 'Enter your sub-county.';
    if (!d.village.trim()) e.village = 'Enter your village or location.';
  }
  if (step === 2) {
    const total = Number(d.totalFarmAcres);
    const forUs = Number(d.acresForNjoro);
    const years = Number(d.yearsFarming);
    if (!(total > 0)) e.totalFarmAcres = 'Enter your farm size in acres.';
    if (!(forUs > 0)) e.acresForNjoro = 'Enter the acres you can give us.';
    else if (total > 0 && forUs > total) e.acresForNjoro = 'This cannot be more than your total farm size.';
    if (d.yearsFarming === '' || !Number.isInteger(years) || years < 0 || years > 80) e.yearsFarming = 'Enter a whole number of years.';
    if (!d.waterSource) e.waterSource = 'Select a water source.';
    if (d.crops.length === 0 && !d.otherCrops.trim()) e.crops = 'Select at least one crop, or list it under other crops.';
  }
  if (step === 3) {
    if (!d.partnershipType) e.partnershipType = 'Choose one option.';
    if (!d.preferredContact) e.preferredContact = 'Choose one option.';
    else if (d.preferredContact === 'Email' && !d.email.trim()) e.preferredContact = 'You picked email, so add your email address in step 1.';
    if (!d.heardAboutUs) e.heardAboutUs = 'Select one.';
    if (!d.consent) e.consent = 'Please tick the box to continue.';
  }
  return e;
}

/* ------------------------------------------------------------------ */
/* Small form pieces                                                   */
/* ------------------------------------------------------------------ */

const inputCls = (err) => `input ${err ? '!border-red-400 focus:!ring-red-200' : ''}`;

function Field({ label, error, optional = false, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-800">
        {label}
        {optional && <span className="font-medium normal-case tracking-normal text-forest-900/40">optional</span>}
      </span>
      {children}
      {error && <span role="alert" className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

function ChoiceChips({ options, value, onChange, error }) {
  return (
    <div>
      <div role="radiogroup" className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition duration-300 ${
              value === o ? 'border-forest-900 bg-forest-900 text-white shadow-soft' : 'border-forest-900/10 bg-white/70 text-forest-800 hover:bg-white'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {error && <span role="alert" className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>}
    </div>
  );
}

function Select({ value, onChange, options, placeholder, error }) {
  return (
    <select value={value} onChange={onChange} className={inputCls(error)}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function Stepper({ step }) {
  return (
    <ol className="mb-8 flex items-center">
      {STEPS.map((s, i) => {
        const done = step > s.id;
        const active = step === s.id;
        const Icon = s.icon;
        return (
          <li key={s.id} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition duration-500 ${
                  done
                    ? 'bg-forest-800 text-gold-300'
                    : active
                      ? 'bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 shadow-glow'
                      : 'bg-forest-900/5 text-forest-900/40'
                }`}
                aria-current={active ? 'step' : undefined}
              >
                {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
              </span>
              <span className={`hidden text-sm font-semibold sm:block ${active || done ? 'text-forest-950' : 'text-forest-900/40'}`}>
                <span className="block text-[10px] font-medium uppercase tracking-widest text-forest-900/50">Step {s.id}</span>
                {s.title}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span className="mx-3 h-0.5 flex-1 overflow-hidden rounded-full bg-forest-900/10 sm:mx-5">
                <span className={`block h-full bg-gold-400 transition-all duration-700 ${done ? 'w-full' : 'w-0'}`} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* The wizard                                                          */
/* ------------------------------------------------------------------ */

export default function RegistrationFlow() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(null); // { name, contact } once submitted

  const cardRef = useRef(null);
  const firstRender = useRef(true);

  // Keep the card in view when moving between steps (no page reload, no jump to the top)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step, done]);

  const set = (key) => (e) => {
    const value = e.target.value;
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const setValue = (key, value) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const toggleCrop = (crop) => {
    setData((d) => ({ ...d, crops: d.crops.includes(crop) ? d.crops.filter((c) => c !== crop) : [...d.crops, crop] }));
    if (errors.crops) setErrors((er) => ({ ...er, crops: undefined }));
  };

  const next = () => {
    const found = validate(step, data);
    setErrors(found);
    if (Object.keys(found).length) return;
    setServerError('');
    setStep((s) => s + 1);
  };

  const back = () => {
    setErrors({});
    setServerError('');
    setStep((s) => s - 1);
  };

  const submit = async () => {
    const found = validate(3, data);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      await api.post('/public/register', {
        ...data,
        totalFarmAcres: Number(data.totalFarmAcres),
        acresForNjoro: Number(data.acresForNjoro),
        yearsFarming: Number(data.yearsFarming),
      });
      setDone({ name: data.firstName.trim(), contact: data.preferredContact });
      setData(INITIAL);
      setStep(1);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault(); // never reload the page
    if (step < 3) next();
    else submit();
  };

  return (
    <section id="register" className="relative overflow-hidden bg-gradient-to-br from-forest-900 via-forest-950 to-forest-950 px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-forest-500/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl">
        <Reveal>
          <SectionHeading
            light
            eyebrow="Join our farmer network"
            title="Register your farm with Njoro Canning"
            text="Three short steps. Our team reviews every registration and contacts you about the crops that suit your land."
          />
        </Reveal>

        <Reveal delay={150}>
          <div
            ref={cardRef}
            className="scroll-mt-28 rounded-3xl border border-white/30 bg-white/85 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-10"
          >
            {done ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center" role="status">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-11 w-11" />
                </div>
                <h3 className="font-display text-3xl font-semibold text-forest-950">Registration received</h3>
                <p className="max-w-md text-sm text-forest-900/65">
                  Thank you, {done.name}. Our team will review your details and reach you by {done.contact.toLowerCase()}.
                </p>
                <button type="button" onClick={() => setDone(null)} className="btn-gold mt-2">
                  Register another farmer
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <Stepper step={step} />

                {/* Honeypot: hidden from people and assistive tech */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label>
                    Website
                    <input type="text" tabIndex={-1} autoComplete="off" value={data.website} onChange={set('website')} />
                  </label>
                </div>

                {/* ---------- Step 1 ---------- */}
                {step === 1 && (
                  <div className="grid animate-fade-up gap-5 sm:grid-cols-2">
                    <Field label="First name" error={errors.firstName}>
                      <input type="text" autoComplete="given-name" value={data.firstName} onChange={set('firstName')} className={inputCls(errors.firstName)} />
                    </Field>
                    <Field label="Last name" error={errors.lastName}>
                      <input type="text" autoComplete="family-name" value={data.lastName} onChange={set('lastName')} className={inputCls(errors.lastName)} />
                    </Field>
                    <Field label="Phone number" error={errors.phone}>
                      <input type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={data.phone} onChange={set('phone')} className={inputCls(errors.phone)} />
                    </Field>
                    <Field label="Email" optional error={errors.email}>
                      <input type="email" autoComplete="email" value={data.email} onChange={set('email')} className={inputCls(errors.email)} />
                    </Field>
                    <Field label="National ID number" error={errors.nationalId}>
                      <input type="text" inputMode="numeric" maxLength={10} value={data.nationalId} onChange={set('nationalId')} className={inputCls(errors.nationalId)} />
                    </Field>
                    <Field label="Gender" error={errors.gender}>
                      <Select value={data.gender} onChange={set('gender')} options={GENDERS} placeholder="Select…" error={errors.gender} />
                    </Field>
                    <Field label="County" error={errors.county}>
                      <Select value={data.county} onChange={set('county')} options={COUNTIES} placeholder="Select your county…" error={errors.county} />
                    </Field>
                    <Field label="Sub-county" error={errors.subCounty}>
                      <input type="text" value={data.subCounty} onChange={set('subCounty')} className={inputCls(errors.subCounty)} />
                    </Field>
                    <Field label="Village / location" error={errors.village} className="sm:col-span-2">
                      <input type="text" value={data.village} onChange={set('village')} className={inputCls(errors.village)} />
                    </Field>
                  </div>
                )}

                {/* ---------- Step 2 ---------- */}
                {step === 2 && (
                  <div className="grid animate-fade-up gap-5 sm:grid-cols-2">
                    <Field label="Total farm size (acres)" error={errors.totalFarmAcres}>
                      <input type="number" min="0" step="any" inputMode="decimal" value={data.totalFarmAcres} onChange={set('totalFarmAcres')} className={inputCls(errors.totalFarmAcres)} />
                    </Field>
                    <Field label="Acres available for us" error={errors.acresForNjoro}>
                      <input type="number" min="0" step="any" inputMode="decimal" value={data.acresForNjoro} onChange={set('acresForNjoro')} className={inputCls(errors.acresForNjoro)} />
                    </Field>
                    <Field label="Years farming" error={errors.yearsFarming}>
                      <input type="number" min="0" max="80" step="1" inputMode="numeric" value={data.yearsFarming} onChange={set('yearsFarming')} className={inputCls(errors.yearsFarming)} />
                    </Field>
                    <Field label="Main water source" error={errors.waterSource}>
                      <Select value={data.waterSource} onChange={set('waterSource')} options={WATER_SOURCES} placeholder="Select…" error={errors.waterSource} />
                    </Field>
                    <Field label="Cooperative / farmer group" optional className="sm:col-span-2">
                      <input type="text" value={data.cooperative} onChange={set('cooperative')} className="input" />
                    </Field>

                    <div className="sm:col-span-2">
                      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">Crops you grow</span>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="Crops you grow">
                        {CROPS.map((crop) => {
                          const on = data.crops.includes(crop);
                          return (
                            <button
                              key={crop}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggleCrop(crop)}
                              className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition duration-300 ${
                                on
                                  ? 'border-forest-900 bg-forest-900 text-white shadow-soft'
                                  : 'border-forest-900/10 bg-white/70 text-forest-800 hover:-translate-y-0.5 hover:bg-white'
                              }`}
                            >
                              {crop}
                              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${on ? 'bg-gold-400 text-forest-950' : 'border border-forest-900/15'}`}>
                                {on && <Check className="h-3.5 w-3.5" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.crops && <span role="alert" className="mt-1.5 block text-xs font-medium text-red-600">{errors.crops}</span>}
                    </div>

                    <Field label="Other crops" optional className="sm:col-span-2">
                      <input type="text" placeholder="e.g. Kale, Spinach" value={data.otherCrops} onChange={set('otherCrops')} className="input" />
                    </Field>
                  </div>
                )}

                {/* ---------- Step 3 ---------- */}
                {step === 3 && (
                  <div className="animate-fade-up space-y-6">
                    <div>
                      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">Partnership type</span>
                      <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
                        {PARTNERSHIP_TYPES.map((p) => {
                          const on = data.partnershipType === p.value;
                          return (
                            <button
                              key={p.value}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              onClick={() => setValue('partnershipType', p.value)}
                              className={`rounded-2xl border p-4 text-left transition duration-300 ${
                                on ? 'border-forest-900 bg-forest-900 text-white shadow-soft' : 'border-forest-900/10 bg-white/70 text-forest-800 hover:-translate-y-0.5 hover:bg-white'
                              }`}
                            >
                              <span className="block text-sm font-semibold">{p.value}</span>
                              <span className={`mt-1 block text-xs ${on ? 'text-white/70' : 'text-forest-900/55'}`}>{p.hint}</span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.partnershipType && <span role="alert" className="mt-1.5 block text-xs font-medium text-red-600">{errors.partnershipType}</span>}
                    </div>

                    <div>
                      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-forest-800">Best way to reach you</span>
                      <ChoiceChips options={CONTACT_METHODS} value={data.preferredContact} onChange={(v) => setValue('preferredContact', v)} error={errors.preferredContact} />
                    </div>

                    <Field label="How did you hear about us?" error={errors.heardAboutUs}>
                      <Select value={data.heardAboutUs} onChange={set('heardAboutUs')} options={HEARD_ABOUT} placeholder="Select…" error={errors.heardAboutUs} />
                    </Field>

                    <Field label="Notes" optional>
                      <textarea rows={3} maxLength={1000} placeholder="Anything else we should know about your farm?" value={data.notes} onChange={set('notes')} className="input resize-none" />
                    </Field>

                    <div>
                      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-forest-900/10 bg-white/60 p-4">
                        <input
                          type="checkbox"
                          checked={data.consent}
                          onChange={(e) => setValue('consent', e.target.checked)}
                          className="mt-0.5 h-5 w-5 shrink-0 rounded border-forest-900/30 accent-forest-800"
                        />
                        <span className="text-sm text-forest-900/75">
                          I agree that Njoro Canning Factory may store my details and contact me about supplying produce and contract farming. I can ask for my details to be removed at any time.
                        </span>
                      </label>
                      {errors.consent && <span role="alert" className="mt-1.5 block text-xs font-medium text-red-600">{errors.consent}</span>}
                    </div>
                  </div>
                )}

                {serverError && (
                  <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {serverError}
                  </div>
                )}
                {Object.values(errors).some(Boolean) && (
                  <p className="mt-6 text-sm font-medium text-red-600">Please fix the highlighted fields to continue.</p>
                )}

                <div className="mt-8 flex items-center justify-between gap-3">
                  {step > 1 ? (
                    <button type="button" onClick={back} disabled={submitting} className="inline-flex items-center gap-2 rounded-2xl border border-forest-900/10 bg-white px-5 py-3 text-sm font-semibold text-forest-800 transition hover:bg-forest-50 disabled:opacity-60">
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                  ) : (
                    <span />
                  )}
                  <button type="submit" disabled={submitting} className="btn-gold">
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                      </>
                    ) : step < 3 ? (
                      <>
                        Continue <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Submit registration <Check className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
