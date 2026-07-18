import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { ErrorState } from '../../../components/error-state';
import { LoadingState } from '../../../components/loading-state';
import { NoteForm } from '../../../components/note-form';
import { colors, spacing, typography } from '../../../constants/theme';
import { useCategories } from '../../../hooks/use-categories';
import { useCreateNote } from '../../../hooks/use-notes';
import { useCreateOrSelectTag, useTags } from '../../../hooks/use-tags';

export default function NewNoteScreen() {
  const router = useRouter();
  const categories = useCategories();
  const tags = useTags();
  const createNote = useCreateNote();
  const createOrSelectTag = useCreateOrSelectTag(tags);
  const [error, setError] = useState('');

  async function save(payload) {
    setError('');
    try {
      const note = await createNote.mutateAsync(payload);
      router.replace(`/(app)/notes/${note.id}`);
    } catch (err) {
      setError(err.message || 'Could not save. Check your connection.');
    }
  }

  if (categories.isLoading || tags.isLoading) {
    return <LoadingState message="Loading editor" />;
  }

  if (categories.isError || tags.isError) {
    return (
      <ErrorState
        message={categories.error?.message || tags.error?.message}
        onRetry={() => {
          categories.refetch();
          tags.refetch();
        }}
      />
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <Text style={styles.screenTitle}>New note</Text>
      <NoteForm
        categories={categories.data || []}
        tags={tags.data || []}
        submitTitle="Save changes"
        saving={createNote.isPending}
        error={error}
        onSubmit={save}
        onCancel={() => router.back()}
        onCreateTag={createOrSelectTag.mutateAsync}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  screenTitle: {
    color: colors.text,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
});
