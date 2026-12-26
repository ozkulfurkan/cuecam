import Constants from 'expo-constants';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { ListItem } from '@/components/ListItem';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Section } from '@/components/Section';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Slider } from '@/components/Slider';
import { qualityLabel } from '@/features/camera/videoQuality';
import { onboardingStore } from '@/features/onboarding/onboardingStore';
import { FONT_SIZE_RANGE, lineHeightFor, SPEED_RANGE } from '@/features/prompter/scroll';
import { usePrompterSettings } from '@/features/prompter/usePrompterSettings';
import { useI18n } from '@/i18n/I18nProvider';
import type { LanguagePreference } from '@/i18n/translate';
import { privacyPolicyUrl, supportUrl } from '@/lib/links';
import {
  loadVideoQuality,
  saveVideoQuality,
  VIDEO_QUALITIES,
  type VideoQuality,
} from '@/storage/appSettings';
import { radius, spacing, textStyles, useTheme } from '@/theme';

// Mirroring the recorded video (PRM-11) is deferred, so it has no setting here.
export default function SettingsScreen() {
  const { colors } = useTheme();
  const { t, language, preference, setPreference } = useI18n();
  const prompter = usePrompterSettings();
  const [quality, setQuality] = useState<VideoQuality>(loadVideoQuality);
  const [crash, setCrash] = useState(false);

  // Throwing during render goes through React's error path, which the Sentry
  // error boundary reports — the same path a real rendering bug would take.
  if (crash) throw new Error('Sentry test crash (dev only)');

  const label = [textStyles.label, { color: colors.text }];

  const languages: { value: LanguagePreference; label: string }[] = [
    { value: 'system', label: t('settings.languageSystem') },
    // Language names are always shown in their own language.
    { value: 'en', label: 'English' },
    { value: 'tr', label: 'Türkçe' },
  ];

  return (
    <Screen padded={false}>
      <ScreenHeader title={t('settings.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <Section title={t('settings.prompter')} footer={t('settings.prompterHint')}>
          <Text style={label}>{t('prompter.speed', { value: prompter.speed })}</Text>
          <Slider
            value={prompter.speed}
            min={SPEED_RANGE.min}
            max={SPEED_RANGE.max}
            step={SPEED_RANGE.step}
            onChange={prompter.setSpeed}
            accessibilityLabel={t('prompter.speedLabel')}
          />
          <Text style={label}>{t('prompter.size', { value: prompter.fontSize })}</Text>
          <Slider
            value={prompter.fontSize}
            min={FONT_SIZE_RANGE.min}
            max={FONT_SIZE_RANGE.max}
            step={FONT_SIZE_RANGE.step}
            onChange={prompter.setFontSize}
            accessibilityLabel={t('prompter.sizeLabel')}
          />
          {/* Live preview of the chosen size, on the same backing as in the recorder. */}
          <Text
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            numberOfLines={2}
            style={[
              styles.preview,
              {
                fontSize: prompter.fontSize,
                lineHeight: lineHeightFor(prompter.fontSize),
                color: colors.onScrim,
                backgroundColor: colors.scrim,
              },
            ]}
          >
            {t('settings.sizePreview')}
          </Text>
        </Section>

        <Section title={t('settings.video')} footer={t('settings.qualityHint')}>
          <Text style={label}>{t('settings.quality')}</Text>
          <SegmentedControl
            options={VIDEO_QUALITIES.map((value) => ({ value, label: qualityLabel(value) }))}
            value={quality}
            onChange={(value) => {
              setQuality(value);
              saveVideoQuality(value);
            }}
            accessibilityLabel={t('settings.quality')}
          />
        </Section>

        <Section title={t('settings.language')}>
          <SegmentedControl
            options={languages}
            value={preference}
            onChange={setPreference}
            accessibilityLabel={t('settings.language')}
          />
        </Section>

        <Section
          title={t('settings.about')}
          footer={t('settings.version', { version: Constants.expoConfig?.version ?? '—' })}
        >
          <ListItem
            label={t('settings.showIntro')}
            icon={{ ios: 'sparkles', android: 'auto_awesome' }}
            onPress={onboardingStore.restart}
          />
          <ListItem
            label={t('settings.privacyPolicy')}
            icon={{ ios: 'hand.raised', android: 'privacy_tip' }}
            trailing="external"
            onPress={() => Linking.openURL(privacyPolicyUrl(language))}
          />
          <ListItem
            label={t('settings.contact')}
            icon={{ ios: 'questionmark.circle', android: 'help' }}
            trailing="external"
            onPress={() => Linking.openURL(supportUrl(language))}
          />
        </Section>

        {__DEV__ ? (
          <Section title={t('settings.developer')}>
            <Button
              label={t('settings.testCrash')}
              variant="record"
              accessibilityHint={t('settings.testCrashHint')}
              onPress={() => setCrash(true)}
            />
          </Section>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  preview: {
    marginTop: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    overflow: 'hidden',
    fontWeight: '600',
    textAlign: 'center',
  },
});
