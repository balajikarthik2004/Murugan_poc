import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Bus, Clock, ExternalLink, Mail, MapPin, Phone, Train } from 'lucide-react';
import { DIRECTIONS, TEMPLE } from '@shared/index';
import { Badge, Button, Card, CardTitle, Input, Textarea } from '@/components/ui';
import { PageHeader, PrototypeNote, SectionTitle } from '@/components/common';
import { cn } from '@/lib/cn';

interface FormValues {
  name: string;
  phone: string;
  message: string;
}

export default function ContactPage() {
  const { t } = useTranslation();
  const [sending, setSending] = useState(false);
  const form = useForm<FormValues>({ defaultValues: { name: '', phone: '', message: '' } });

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${TEMPLE.coordinates.lat},${TEMPLE.coordinates.lng}`;
  const embedUrl = `https://www.google.com/maps?q=${TEMPLE.coordinates.lat},${TEMPLE.coordinates.lng}&hl=en&z=15&output=embed`;

  async function onSubmit() {
    setSending(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setSending(false);
    form.reset();
    toast.success(t('contact.messageSent'));
  }

  return (
    <>
      <PageHeader title={t('contact.title')} subtitle={t('contact.subtitle')} />

      <div className="container-page space-y-10 py-8">
        {/* Map + address */}
        <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="overflow-hidden rounded-xl border border-maroon/10 bg-white">
            <iframe
              title={t('contact.addressTitle')}
              src={embedUrl}
              className="h-[22rem] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-temple-gold" aria-hidden />
                <CardTitle>{t('contact.addressTitle')}</CardTitle>
              </div>
              <address className="not-italic text-sm leading-relaxed text-slate">
                {TEMPLE.name}
                <br />
                {TEMPLE.address.line1}
                <br />
                {TEMPLE.address.line2} — {TEMPLE.address.pincode}
                <br />
                {TEMPLE.address.district} District, {TEMPLE.address.state}
              </address>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-temple-crimson hover:underline"
              >
                {t('contact.openInMaps')}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </Card>

            <Card className="space-y-3">
              <CardTitle>{t('contact.officeTitle')}</CardTitle>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                  <a
                    href={`tel:${TEMPLE.phone.replace(/\s/g, '')}`}
                    className="text-charcoal hover:text-temple-crimson"
                  >
                    {TEMPLE.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                  <a
                    href={`tel:${TEMPLE.altPhone.replace(/\s/g, '')}`}
                    className="text-charcoal hover:text-temple-crimson"
                  >
                    {TEMPLE.altPhone}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                  <a
                    href={`mailto:${TEMPLE.email}`}
                    className="text-charcoal hover:text-temple-crimson"
                  >
                    {TEMPLE.email}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-temple-gold" aria-hidden />
                  <span className="text-charcoal">
                    {TEMPLE.timings.morning.open} – {TEMPLE.timings.evening.close}
                  </span>
                </li>
              </ul>
            </Card>
          </div>
        </section>

        {/* Directions */}
        <section className="space-y-5">
          <SectionTitle title={t('contact.directionsTitle')} align="left" />
          <div className="grid gap-4 sm:grid-cols-2">
            {DIRECTIONS.map((route) => (
              <Card key={route.from} className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg text-maroon">
                    {t('contact.distanceFrom')} {route.from}
                  </h3>
                  <div className="flex gap-2">
                    <Badge tone="neutral" className="font-mono">
                      {route.distanceKm} km
                    </Badge>
                    <Badge tone="gold" className="font-mono">
                      ~{Math.round(route.durationMin / 60)}h
                    </Badge>
                  </div>
                </div>
                <ul className="space-y-2">
                  {route.routes.map((leg) => (
                    <li key={leg} className="flex gap-2 text-sm text-slate">
                      <Icon leg={leg} />
                      {leg}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        {/* Feedback */}
        <section className="mx-auto w-full max-w-xl">
          <Card className="space-y-4">
            <CardTitle>{t('contact.feedbackTitle')}</CardTitle>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Input
                label={t('contact.yourName')}
                required
                error={form.formState.errors.name?.message}
                {...form.register('name', { required: t('common.required') })}
              />
              <Input
                label={t('contact.yourPhone')}
                inputMode="numeric"
                required
                error={form.formState.errors.phone?.message}
                {...form.register('phone', {
                  required: t('common.required'),
                  pattern: { value: /^[6-9]\d{9}$/, message: t('darshan.phonePlaceholder') },
                })}
              />
              <Textarea
                label={t('contact.yourMessage')}
                required
                error={form.formState.errors.message?.message}
                {...form.register('message', { required: t('common.required') })}
              />
              <Button type="submit" fullWidth loading={sending}>
                {t('contact.sendMessage')}
              </Button>
              <PrototypeNote />
            </form>
          </Card>
        </section>
      </div>
    </>
  );
}

function Icon({ leg }: { leg: string }) {
  const className = 'mt-0.5 h-3.5 w-3.5 shrink-0 text-temple-saffron';
  if (/train|railway/i.test(leg)) return <Train className={className} aria-hidden />;
  if (/bus|bmtc|ksrtc|tnstc/i.test(leg)) return <Bus className={className} aria-hidden />;
  return <MapPin className={cn(className)} aria-hidden />;
}
