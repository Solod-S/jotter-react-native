import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ConfirmDelete } from '../../../components/confirm-delete';
import { ErrorState } from '../../../components/error-state';
import { LoadingState } from '../../../components/loading-state';
import { NoteForm } from '../../../components/note-form';
import { colors, spacing, typography } from '../../../constants/theme';
import { useCategories } from '../../../hooks/use-categories';
import { useDeleteNote, useNote, useUpdateNote } from '../../../hooks/use-notes';
import { useCreateOrSelectTag, useTags } from '../../../hooks/use-tags';
import { useQueryClient } from '../../../lib/query/client';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const notes = queryClient.getQueryData(['notes']) || [];
  const initialNote = useMemo(
    () => notes.find((note) => String(note.id) === String(id)),
    [id, notes],
  );
  const note = useNote(id, initialNote);
  const categories = useCategories();
  const tags = useTags();
  const createOrSelectTag = useCreateOrSelectTag(tags);
  const updateNote = useUpdateNote(id);
  const deleteNote = useDeleteNote();
  const [error, setError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  async function save(payload) {
    setError('');
    setSavedMessage('');
    try {
      await updateNote.mutateAsync(payload);
      setSavedMessage('Saved');
    } catch (err) {
      setError(err.message || 'Could not save. Check your connection.');
    }
  }

  async function remove() {
    setError('');
    try {
      await deleteNote.mutateAsync(id);
      setConfirmingDelete(false);
      router.replace('/(app)/notes');
    } catch (err) {
      setError(err.message);
      setConfirmingDelete(false);
    }
  }

  if (note.isLoading || categories.isLoading || tags.isLoading) {
    return <LoadingState message="Loading note" />;
  }

  if (note.isError || categories.isError || tags.isError) {
    return (
      <ErrorState
        title="Could not open note"
        message={note.error?.message || categories.error?.message || tags.error?.message}
        onRetry={() => {
          note.refetch();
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
      <Text style={styles.screenTitle}>Edit note</Text>
      <NoteForm
        initialNote={note.data}
        categories={categories.data || []}
        tags={tags.data || []}
        submitTitle="Save changes"
        saving={updateNote.isPending}
        savedMessage={savedMessage}
        error={error}
        onSubmit={save}
        onCancel={() => router.back()}
        onDelete={() => setConfirmingDelete(true)}
        onCreateTag={createOrSelectTag.mutateAsync}
      />
      <ConfirmDelete
        visible={confirmingDelete}
        loading={deleteNote.isPending}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={remove}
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
