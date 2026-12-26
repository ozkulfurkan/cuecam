import type { ReactNode } from 'react';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { useI18n } from '@/i18n/I18nProvider';
import type { Translate } from '@/i18n/translate';

import { describePermissions, type PermissionStep, type RecordingPermission } from './permissions';
import { useRecordingPermissions } from './useRecordingPermissions';

type Copy = { title: string; body: string };

function copyFor(
  step: Exclude<PermissionStep, 'ready'>,
  missing: RecordingPermission[],
  t: Translate,
): Copy {
  const names = describePermissions(missing, t);
  switch (step) {
    case 'request':
      return { title: t('permissions.requestTitle'), body: t('permissions.requestBody') };
    case 'open-settings':
      return {
        title: t('permissions.offTitle', { names }),
        body: t('permissions.offBody', { names }),
      };
    case 'restricted':
      return {
        title: t('permissions.restrictedTitle', { names }),
        body: t('permissions.restrictedBody', { names }),
      };
  }
}

type Props = {
  children: ReactNode;
};

/** Renders `children` only once camera and microphone are both granted. */
export function CameraPermissionGate({ children }: Props) {
  const { t } = useI18n();
  const { step, missing, request, openSettings } = useRecordingPermissions();

  if (step === 'ready') return children;

  const copy = copyFor(step, missing, t);

  return (
    <EmptyState
      icon={{ ios: 'video.badge.ellipsis', android: 'videocam' }}
      title={copy.title}
      body={copy.body}
    >
      {step === 'request' ? <Button label={t('permissions.allow')} onPress={request} /> : null}
      {step === 'open-settings' ? (
        <Button label={t('common.openSettings')} onPress={openSettings} />
      ) : null}
    </EmptyState>
  );
}
