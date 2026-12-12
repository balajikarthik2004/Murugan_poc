import { DarshanLabel } from '@/components/temple/DarshanOptions';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Clock, MapPin, Ticket, Users } from 'lucide-react';
import { cancelToken } from '@/lib/services';
import { useBookingStore } from '@/store/bookingStore';
import { useLiveCrowd, useLocalisedField } from '@/hooks';
import { Badge, Button, ButtonLink, Card, CardTitle, EmptyState, Modal } from '@/components/ui';
import { PageHeader } from '@/components/common';
import { cn } from '@/lib/cn';
import { dateLocale } from '@/i18n';

export default function TokenStatusPage() {
  const { t } = useTranslation();
  const localised = useLocalisedField();
  const navigate = useNavigate();
  const token = useBookingStore((s) => s.activeToken);
  const setToken = useBookingStore((s) => s.setToken);
  const { snapshot } = useLiveCrowd();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [position, setPosition] = useState(token?.queuePosition ?? 0);

  // The queue moves while the devotee watches.
  useEffect(() => {
    if (!token) return;
    const id = setInterval(() => {
      setPosition((p) => (p > 1 ? p - Math.ceil(Math.random() * 3) : p));
    }, 5000);
    return () => clearInterval(id);
  }, [token]);

  if (!token) {
    return (
      <>
        <PageHeader title={t('darshan.statusTitle')} subtitle={t('darshan.statusSubtitle')} />
        <div className="container-page py-10">
          <EmptyState
            icon={<Ticket className="h-10 w-10" />}
            title={t('darshan.noToken')}
            body={t('darshan.noTokenBody')}
            action={<ButtonLink to="/darshan">{t('common.bookNow')}</ButtonLink>}
          />
        </div>
      </>
    );
  }

  const safePosition = Math.max(1, position);
  const etaMin = Math.max(2, Math.round(safePosition / 3));

  async function onCancel() {
    setCancelling(true);
    try {
      await cancelToken(token!.tokenNumber);
      setToken(null);
      toast.success(t('darshan.cancelled'));
      navigate('/darshan');
    } finally {
      setCancelling(false);
      setConfirmOpen(false);
    }
  }

  return (
    <>
      <PageHeader title={t('darshan.statusTitle')} subtitle={t('darshan.statusSubtitle')} />

      <div className="container-page grid gap-6 py-8 lg:grid-cols-[22rem_1fr]">
        {/* The token itself */}
        <Card className="space-y-5 bg-maroon-gradient text-ivory">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-temple-gold">
                {t('darshan.tokenNumber')}
              </p>
              <p className="code text-lg font-bold tracking-tight">{token.tokenNumber}</p>
            </div>
            <Badge tone="gold">{statusLabel(token.status, t)}</Badge>
          </div>

          <div className="mx-auto w-fit rounded-xl bg-white p-3">
            <QRCodeSVG value={token.qrCode} size={168} level="M" />
          </div>

          {token.darshanKind && <DarshanLabel kind={token.darshanKind} />}
          <dl className="space-y-2.5 text-sm">
            <Row label={t('darshan.name')} value={token.devotee.name} />
            <Row label={t('darshan.slotTime')} value={token.slotTime} />
            <Row label={t('darshan.devotees')} value={String(token.devotee.count)} />
            <Row label={t('darshan.priority')} value={priorityLabel(token.priority, t)} />
          </dl>

          <p className="rounded-lg bg-ivory/10 p-2.5 text-center text-xs text-ivory/80">
            {t('darshan.confirmedBody')}
          </p>
        </Card>

        {/* Live position */}
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-slate">
                <Users className="h-4 w-4" aria-hidden />
                <span className="text-sm">{t('darshan.queuePosition')}</span>
              </div>
              <p className="font-display text-4xl text-maroon">{safePosition}</p>
              <p className="text-xs text-slate">
                {snapshot.zones.find((z) => z.id === 'queue-corridor')?.currentCount ?? 0}{' '}
                {t('darshan.waitingNow')}
              </p>
            </Card>

            <Card className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-slate">
                <Clock className="h-4 w-4" aria-hidden />
                <span className="text-sm">{t('darshan.estimatedEntry')}</span>
              </div>
              <p className="font-display text-4xl text-maroon">
                ~{etaMin}
                <span className="ml-1 text-base font-normal text-slate">{t('common.minutes')}</span>
              </p>
              <p className="text-xs text-slate">
                {new Date(Date.now() + etaMin * 60000).toLocaleTimeString(dateLocale, {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </Card>
          </div>

          <Card className="space-y-4">
            <CardTitle>{t('crowd.mapTitle')}</CardTitle>
            <ol className="space-y-3">
              {['entry-gate', 'hilltop-steps', 'queue-corridor', 'sanctum'].map((zoneId, index) => {
                const zone = snapshot.zones.find((z) => z.id === zoneId);
                if (!zone) return null;
                return (
                  <li key={zoneId} className="flex items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-maroon/10 num text-xs font-bold text-maroon">
                      {index + 1}
                    </span>
                    <span className="flex-1 text-sm text-ink">{localised(zone, 'name')}</span>
                    <span
                      className={cn(
                        'num text-xs font-semibold',
                        zone.densityLevel === 'critical'
                          ? 'text-temple-crimson'
                          : zone.densityLevel === 'high'
                            ? 'text-temple-saffron'
                            : 'text-temple-green',
                      )}
                    >
                      {zone.currentCount}
                    </span>
                  </li>
                );
              })}
            </ol>
            <ButtonLink
              to="/crowd"
              variant="outline"
              fullWidth
              leftIcon={<MapPin className="h-4 w-4" />}
            >
              {t('crowd.title')}
            </ButtonLink>
          </Card>

          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            {t('darshan.cancelToken')}
          </Button>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('darshan.cancelToken')}
        closeLabel={t('common.close')}
      >
        <p className="mb-5 text-sm text-slate">{t('darshan.cancelConfirm')}</p>
        <div className="flex gap-3">
          <Button variant="ghost" fullWidth onClick={() => setConfirmOpen(false)}>
            {t('common.back')}
          </Button>
          <Button variant="danger" fullWidth loading={cancelling} onClick={onCancel}>
            {t('common.confirm')}
          </Button>
        </div>
      </Modal>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-ivory/10 pb-2">
      <dt className="text-ivory/60">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function statusLabel(status: string, t: (key: string) => string): string {
  return status === 'booked' ? t('darshan.confirmed') : status;
}

function priorityLabel(priority: string, t: (key: string) => string): string {
  return {
    regular: t('darshan.priorityRegular'),
    senior: t('darshan.prioritySenior'),
    'differently-abled': t('darshan.priorityDisabled'),
    vip: t('darshan.priorityVip'),
  }[priority] ?? priority;
}
