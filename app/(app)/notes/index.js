import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { EmptyState } from '../../../components/empty-state';
import { ErrorState } from '../../../components/error-state';
import { LoadingState } from '../../../components/loading-state';
import { NoteCard } from '../../../components/note-card';
import { TextField } from '../../../components/text-field';
import { colors, spacing, typography } from '../../../constants/theme';
import { useNotes } from '../../../hooks/use-notes';
import { stripHtml } from '../../../lib/utils/html';

export default function NotesScreen() {
  const router = useRouter();
  const notes = useNotes();
  const [search, setSearch] = useState('');

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const data = notes.data || [];
    if (!query) return data;
    return data.filter((note) => {
      const title = note.title || '';
      const content = stripHtml(note.content || '');
      return `${title} ${content}`.toLowerCase().includes(query);
    });
  }, [notes.data, search]);

  if (notes.isLoading) {
    return <LoadingState message="Loading notes" />;
  }

  if (notes.isError) {
    return <ErrorState message={notes.error.message} onRetry={notes.refetch} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.topActions}>
        <Pressable onPress={() => router.push('/(app)/categories')} style={styles.navButton}>
          <Text style={styles.navText}>Categories</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(app)/tags')} style={styles.navButton}>
          <Text style={styles.navText}>Tags</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/(app)/settings')} style={styles.navButton}>
          <Text style={styles.navText}>Settings</Text>
        </Pressable>
      </View>
      <View style={styles.searchRow}>
        <TextField
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Search notes"
        />
        <Pressable onPress={() => router.push('/(app)/notes/new')} style={styles.newButton}>
          <Text style={styles.newText}>New note</Text>
        </Pressable>
      </View>
      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => String(item.id)}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={<RefreshControl refreshing={notes.isRefetching} onRefresh={notes.refetch} />}
        ListEmptyComponent={
          search.trim() ? (
            <EmptyState title="No matching notes" />
          ) : (
            <EmptyState
              title="No notes yet"
              message="Create your first note"
              actionTitle="New note"
              onAction={() => router.push('/(app)/notes/new')}
            />
          )
        }
        renderItem={({ item }) => (
          <NoteCard note={item} onPress={() => router.push(`/(app)/notes/${item.id}`)} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  topActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  navButton: {
    minHeight: 36,
    justifyContent: 'center',
  },
  navText: {
    color: colors.teal,
    fontSize: typography.small,
    fontWeight: '700',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  search: {
    flex: 1,
  },
  newButton: {
    minHeight: 46,
    justifyContent: 'center',
  },
  newText: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: '800',
  },
});
