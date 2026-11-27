import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/components/ui';
import { GopuramIcon } from '@/components/common';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <GopuramIcon className="h-20 w-20 text-temple-gold/50" />
      <p className="font-display text-5xl text-maroon">404</p>
      <p className="max-w-sm text-sm text-slate">{t('common.noResults')}</p>
      <ButtonLink to="/">{t('nav.home')}</ButtonLink>
    </div>
  );
}
