import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TextField } from '@/components/TextField';
import { ScriptRow } from '@/features/scripts/ScriptRow';
import { searchScripts } from '@/features/scripts/scripts';
import { scriptStore, useScripts } from '@/features/scripts/scriptStore';
import { usePrompterSettings } from '@/features/prompter/usePrompterSettings';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing, textStyles, useTheme } from '@/theme';

export default function ScriptsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useI18n();
  const scripts = useScripts();
  const [query, setQuery] = useState('');
  const visible = searchScripts(scripts, query);
  // Estimates use the speed the prompter will start at.
  const { speed } = usePrompterSettings();

  const openEditor = (id: string) => router.push({ pathname: '/script/[id]', params: { id } });
  const createAndOpen = () => openEditor(scriptStore.create().id);
  const record = (scriptId: string) => router.push({ pathname: '/record', params: { scriptId } });

  return (
    <Screen padded={false}>
      <ScreenHeader
        title={t('scripts.title')}
        subtitle={scripts.length > 0 ? t('scripts.count', { count: scripts.length }) : undefined}
        action={
          <IconButton
            icon={{ ios: 'plus', android: 'add' }}
            accessibilityLabel={t('scripts.new')}
            variant="accent"
            onPress={createAndOpen}
          />
        }
      />

      {scripts.length === 0 ? (
        <EmptyState
          icon={{ ios: 'doc.text', android: 'description' }}
          title={t('scripts.emptyTitle')}
          body={t('scripts.emptyBody')}
        >
          <Button
            label={t('scripts.new')}
            icon={{ ios: 'plus', android: 'add' }}
            onPress={createAndOpen}
          />
          {/* Lets a first-time user try the prompter with the sample text. */}
          <Button
            label={t('scripts.tryRecorder')}
            variant="secondary"
            onPress={() => router.push('/record')}
          />
        </EmptyState>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(script) => script.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <TextField
              value={query}
              onChangeText={setQuery}
              placeholder={t('scripts.search')}
              icon={{ ios: 'magnifyingglass', android: 'search' }}
              style={styles.search}
              accessibilityLabel={t('scripts.search')}
              autoCorrect={false}
              clearButtonMode="while-editing"
              returnKeyType="search"
            />
          }
          ListEmptyComponent={
            <Text style={[textStyles.body, styles.center, { color: colors.textMuted }]}>
              {t('scripts.noResults', { query: query.trim() })}
            </Text>
          }
          renderItem={({ item }) => (
            <ScriptRow
              script={item}
              speed={speed}
              onOpen={() => openEditor(item.id)}
              onRecord={() => record(item.id)}
            />
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  center: { textAlign: 'center' },
  search: { marginBottom: spacing.xs },
});
