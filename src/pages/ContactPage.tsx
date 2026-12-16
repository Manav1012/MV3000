import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ContactChannel {
  id: string;
  label: string;
  handle: string;
  copyValue: string;
  href: string;
  external: boolean;
  actionLabel: string;
  note: string;
  fanAngle: number;
  fanOffsetX: number;
  fanOffsetY: number;
  icon: React.ComponentType<{ className?: string }>;
}

const CHANNELS: ContactChannel[] = [
  {
    id: 'email',
    label: 'Email',
    handle: 'manavvora06.mv@gmail.com',
    copyValue: 'manavvora06.mv@gmail.com',
    href: 'mailto:manavvora06.mv@gmail.com',
    external: false,
    actionLabel: 'Send Email',
    note: 'Direct inquiries, press kits, and custom merchandise collaborations.',
    fanAngle: -16,
    fanOffsetX: -240,
    fanOffsetY: 34,
    icon: Mail,
  },
  {
    id: 'phone',
    label: 'Phone',
    handle: '9022875271',
    copyValue: '9022875271',
    href: 'tel:9022875271',
    external: false,
    actionLabel: 'Call Directly',
    note: 'Direct voice line for urgent drop support and partnerships.',
    fanAngle: -8,
    fanOffsetX: -120,
    fanOffsetY: 10,
    icon: Phone,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: '9022875271',
    copyValue: '9022875271',
    href: 'https://wa.me/919022875271',
    external: true,
    actionLabel: 'Open WhatsApp',
    note: 'Fast messaging for sizing advice and real-time order updates.',
    fanAngle: 0,
    fanOffsetX: 0,
    fanOffsetY: 0,
    icon: MessageCircle,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@manav_10____',
    copyValue: 'https://www.instagram.com/manav_10____/',
    href: 'https://www.instagram.com/manav_10____/',
    external: true,
    actionLabel: 'Visit Profile',
    note: 'Behind-the-scenes concept drops, athlete visuals, and studio reels.',
    fanAngle: 8,
    fanOffsetX: 120,
    fanOffsetY: 10,
    icon: Instagram,
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: 'User 979423814331011123',
    copyValue: 'https://discord.com/users/979423814331011123',
    href: 'https://discord.com/users/979423814331011123',
    external: true,
    actionLabel: 'Connect on Discord',
    note: 'Live community chat, watch-alongs, and early drop feedback.',
    fanAngle: 16,
    fanOffsetX: 240,
    fanOffsetY: 34,
    icon: Users,
  },
];

export function ContactPage() {
  const { submitInquiry, pushToast, reducedMotion, user } = useApp();
  const [activeId, setActiveId] = useState<string | null>('whatsapp');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleCopy = async (e: React.MouseEvent, channel: ContactChannel) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(channel.copyValue);
      setCopiedId(channel.id);
      pushToast(`Copied ${channel.label} details`, 'lime');
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      pushToast('Clipboard unavailable in this browser', 'neutral');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSentSuccess(false);

    if (name.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setFormError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({ name, email, subject, message });
      setSubject('');
      setMessage('');
      setSentSuccess(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#08080A] text-[#F8F9FA] pt-24 pb-24 min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-20">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-mono text-[#D2FF00] tracking-wider">
            Contact Us · Interactive 3D Fan Deck
          </p>
          <h1
            className="font-display font-extrabold tracking-tight text-white leading-[0.95]"
            style={{ fontSize: 'clamp(2.75rem, 6vw, 5rem)' }}
          >
            Direct Channels. Zero Friction.
          </h1>
          <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
            Click any card in the fan below to bring it forward along the Z-axis and launch directly, or send an inquiry via the cloud-backed form.
          </p>
        </div>

        {/* Five Overlapping Tilted Contact Cards in a Fan-Shaped Composition */}
        <section aria-label="Direct Contact Channels" className="space-y-6">
          {/* Desktop / Tablet 3D Fan Composition */}
          <div className="hidden md:flex relative h-[430px] items-center justify-center perspective-1600">
            <div className="relative w-full h-full flex items-center justify-center preserve-3d">
              {CHANNELS.map((channel, idx) => {
                const Icon = channel.icon;
                const isActive = activeId === channel.id;
                const hasSelection = activeId !== null;

                const transformStr = isActive
                  ? 'translateX(0px) translateY(-18px) translateZ(120px) rotate(0deg) scale(1.1)'
                  : `translateX(${channel.fanOffsetX}px) translateY(${channel.fanOffsetY + (hasSelection ? 22 : 0)}px) translateZ(${hasSelection ? -50 : idx * 4}px) rotate(${channel.fanAngle}deg) scale(${hasSelection ? 0.92 : 1})`;

                return (
                  <div
                    key={channel.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveId(channel.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveId(channel.id);
                      }
                    }}
                    aria-pressed={isActive}
                    className={`absolute w-[290px] h-[330px] rounded-2xl p-6 flex flex-col justify-between border cursor-pointer select-none ${
                      isActive
                        ? 'bg-[#16181E] border-[#D2FF00] shadow-[0_32px_80px_rgba(210,255,0,0.16)]'
                        : 'bg-[#111216] border-white/12 shadow-[0_24px_50px_rgba(0,0,0,0.65)] hover:border-white/30'
                    }`}
                    style={{
                      transform: reducedMotion
                        ? `translateX(${(idx - 2) * 230}px)`
                        : transformStr,
                      opacity: hasSelection && !isActive ? 0.52 : 1,
                      zIndex: isActive ? 40 : 10 + idx,
                      transition:
                        'transform 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 350ms ease, border-color 250ms ease, box-shadow 350ms ease',
                    }}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                            isActive
                              ? 'bg-[#D2FF00] text-[#08080A] border-[#D2FF00]'
                              : 'bg-[#1A1C22] text-[#D2FF00] border-white/10'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-mono text-[#9CA3AF]">0{idx + 1}</span>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-mono text-[#D2FF00]">{channel.label}</p>
                        <h2 className="font-display text-2xl font-bold text-white break-all leading-tight">
                          {channel.handle}
                        </h2>
                      </div>

                      <p className="text-xs text-[#9CA3AF] leading-relaxed">{channel.note}</p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center gap-2">
                      <a
                        href={channel.href}
                        target={channel.external ? '_blank' : undefined}
                        rel={channel.external ? 'noopener noreferrer' : undefined}
                        onClick={(e) => e.stopPropagation()}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold rounded-lg transition-colors ${
                          isActive
                            ? 'bg-[#D2FF00] text-[#08080A] hover:bg-[#e0ff4d]'
                            : 'bg-white/8 text-white hover:bg-white/15'
                        }`}
                      >
                        <span>{channel.actionLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={(e) => void handleCopy(e, channel)}
                        aria-label={`Copy ${channel.label}`}
                        className="w-10 h-10 rounded-lg border border-white/12 flex items-center justify-center text-white/80 hover:border-[#D2FF00] hover:text-[#D2FF00] transition-colors cursor-pointer shrink-0"
                      >
                        {copiedId === channel.id ? (
                          <Check className="w-4 h-4 text-[#D2FF00]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Touch-Friendly Stacked Fan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {CHANNELS.map((channel) => {
              const Icon = channel.icon;
              const isActive = activeId === channel.id;
              return (
                <div
                  key={channel.id}
                  onClick={() => setActiveId(channel.id)}
                  className={`rounded-2xl p-5 border transition-all space-y-4 ${
                    isActive
                      ? 'bg-[#16181E] border-[#D2FF00] scale-[1.01]'
                      : 'bg-[#111216] border-white/10 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-[#D2FF00]" />
                      <span className="font-display text-2xl font-bold text-white">
                        {channel.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => void handleCopy(e, channel)}
                      aria-label={`Copy ${channel.label}`}
                      className="p-2 text-[#9CA3AF] hover:text-[#D2FF00]"
                    >
                      {copiedId === channel.id ? (
                        <Check className="w-4 h-4 text-[#D2FF00]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-sm font-mono text-white break-all">{channel.handle}</p>
                  <a
                    href={channel.href}
                    target={channel.external ? '_blank' : undefined}
                    rel={channel.external ? 'noopener noreferrer' : undefined}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 text-xs font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg"
                  >
                    <span>{channel.actionLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>

          {/* Quick Fan Selector Pills (interactive buttons) */}
          <div className="hidden md:flex items-center justify-center gap-2">
            {CHANNELS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  activeId === c.id
                    ? 'bg-[#D2FF00] text-[#08080A] border-[#D2FF00] font-semibold'
                    : 'bg-[#121316] text-[#9CA3AF] border-white/10 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </section>

        {/* Contact Inquiry Form */}
        <section
          aria-labelledby="contact-form-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 border-t border-white/8 items-start"
        >
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-mono text-[#D2FF00]">Send a Message</p>
            <h2
              id="contact-form-heading"
              className="font-display text-4xl md:text-5xl font-bold tracking-tight text-white leading-none"
            >
              Start a Conversation With MV3000
            </h2>
            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              Submit your inquiry below—stored securely in Firestore with instant confirmation. Ideal for custom apparel requests, media features, or creative collaborations.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl bg-[#121316] border border-white/10 p-6 md:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="text-xs font-medium text-[#D1D5DB]">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="text-xs font-medium text-[#D1D5DB]">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="text-xs font-medium text-[#D1D5DB]">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Merchandise inquiry, collaboration, or feedback"
                className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="text-xs font-medium text-[#D1D5DB]">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                minLength={10}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full bg-[#0A0B0E] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
              />
            </div>

            {formError && <p className="text-xs text-red-400">{formError}</p>}

            {sentSuccess && (
              <p className="text-xs text-[#D2FF00] bg-[#D2FF00]/10 border border-[#D2FF00]/30 rounded-lg px-4 py-3">
                Thank you—your inquiry has been logged securely. You can also reach us immediately via Email, Phone, WhatsApp, Instagram, or Discord above.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] disabled:opacity-50 transition-colors cursor-pointer min-h-[44px]"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending Inquiry...' : 'Send Message'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
