import { useState } from 'react';
import Icon from '../components/Icon';
import MagneticButton from '../components/MagneticButton';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';

const CONTACT_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/portfolio$/, '/contact')
  : '/api/contact';

const EMPTY = { name: '', email: '', subject: '', message: '', company: '' };

export default function Contact({ profile, contact }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const [serverNote, setServerNote] = useState('');

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // Mirror the server's rules so users get feedback before the round trip.
  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'Enter a valid email';
    if (form.message.trim().length < 10) next.message = 'At least 10 characters, please';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    if (!validate()) return;

    setState('sending');
    setServerNote('');

    try {
      const res = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setState('sent');
        setServerNote(data.message || 'Message received.');
        setForm(EMPTY);
      } else if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        setState('error');
        setServerNote(data.error || 'Please fix the highlighted fields.');
      } else {
        setState('error');
        setServerNote(data.error || 'Something went wrong. Try emailing me directly.');
      }
    } catch {
      setState('error');
      setServerNote('Could not reach the server. Email me directly and I will reply.');
    }
  };

  return (
    <section className="section contact" id="contact">
      <div className="shell">
        <div className="contact__grid">
          {/* Left: pitch + direct channels */}
          <div className="contact__intro">
            <SectionHeader eyebrow="Contact" title={contact.heading} />
            <Reveal dir="up" delay={120}>
              <p className="contact__blurb lead">{contact.blurb}</p>
            </Reveal>

            <Reveal dir="up" delay={200}>
              <ul className="contact__channels">
                <li>
                  <a className="contact__channel glass" href={`mailto:${profile.email}`}>
                    <span className="contact__channel-icon">
                      <Icon name="mail" size={18} />
                    </span>
                    <span className="contact__channel-body">
                      <span className="contact__channel-label mono">Email</span>
                      <span className="contact__channel-value">{profile.email}</span>
                    </span>
                    <Icon name="arrow" size={16} className="contact__channel-arrow" />
                  </a>
                </li>
                <li>
                  <a className="contact__channel glass" href={`tel:${profile.phone.replace(/\s/g, '')}`}>
                    <span className="contact__channel-icon">
                      <Icon name="phone" size={18} />
                    </span>
                    <span className="contact__channel-body">
                      <span className="contact__channel-label mono">Phone</span>
                      <span className="contact__channel-value">{profile.phone}</span>
                    </span>
                    <Icon name="arrow" size={16} className="contact__channel-arrow" />
                  </a>
                </li>
                {profile.socials
                  .filter((s) => s.icon !== 'mail')
                  .map((s) => (
                    <li key={s.label}>
                      <a
                        className="contact__channel glass"
                        href={s.url}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        <span className="contact__channel-icon">
                          <Icon name={s.icon} size={18} />
                        </span>
                        <span className="contact__channel-body">
                          <span className="contact__channel-label mono">{s.label}</span>
                          <span className="contact__channel-value">{s.handle}</span>
                        </span>
                        <Icon name="external" size={15} className="contact__channel-arrow" />
                      </a>
                    </li>
                  ))}
              </ul>
            </Reveal>

            <Reveal dir="up" delay={280}>
              <p className="contact__response mono">
                <span className="contact__response-dot" />
                {contact.responseTime}
              </p>
            </Reveal>
          </div>

          {/* Right: form */}
          <Reveal dir="right" delay={160} className="contact__form-wrap">
            <form className="contact__form glass glass--lit" onSubmit={onSubmit} noValidate>
              {state === 'sent' ? (
                <div className="contact__success" role="status">
                  <span className="contact__success-mark">
                    <Icon name="check" size={26} />
                  </span>
                  <h3 className="contact__success-title">Message sent</h3>
                  <p className="contact__success-text">{serverNote}</p>
                  <button type="button" className="contact__again" onClick={() => setState('idle')}>
                    Send another
                  </button>
                </div>
              ) : (
                <>
                  <div className="contact__row">
                    <label className="field">
                      <span className="field__label">Name</span>
                      <input
                        className={`field__input ${errors.name ? 'has-error' : ''}`}
                        type="text"
                        value={form.name}
                        onChange={update('name')}
                        placeholder="Your name"
                        autoComplete="name"
                      />
                      {errors.name && <span className="field__error">{errors.name}</span>}
                    </label>

                    <label className="field">
                      <span className="field__label">Email</span>
                      <input
                        className={`field__input ${errors.email ? 'has-error' : ''}`}
                        type="email"
                        value={form.email}
                        onChange={update('email')}
                        placeholder="you@example.com"
                        autoComplete="email"
                      />
                      {errors.email && <span className="field__error">{errors.email}</span>}
                    </label>
                  </div>

                  <label className="field">
                    <span className="field__label">Subject</span>
                    <input
                      className="field__input"
                      type="text"
                      value={form.subject}
                      onChange={update('subject')}
                      placeholder="What is this about?"
                    />
                  </label>

                  <label className="field">
                    <span className="field__label">Message</span>
                    <textarea
                      className={`field__input field__textarea ${errors.message ? 'has-error' : ''}`}
                      value={form.message}
                      onChange={update('message')}
                      placeholder="Tell me a little about it…"
                      rows={5}
                    />
                    {errors.message && <span className="field__error">{errors.message}</span>}
                  </label>

                  {/* Honeypot — hidden from people, catches naive bots. */}
                  <input
                    className="field__honeypot"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company}
                    onChange={update('company')}
                    aria-hidden="true"
                  />

                  {state === 'error' && serverNote && (
                    <p className="contact__form-error" role="alert">
                      {serverNote}
                    </p>
                  )}

                  <MagneticButton type="submit" variant="primary" className="contact__submit">
                    {state === 'sending' ? 'Sending…' : 'Send message'}
                    <Icon name="send" size={16} />
                  </MagneticButton>
                </>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
