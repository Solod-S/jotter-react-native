import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';
import { formatUpdatedDate } from '../lib/utils/dates';
import { stripHtml } from '../lib/utils/html';
import { StatusBadge } from './status-badge';
import { TagChip } from './tag-chip';

export function NoteCard({ note, onPress }) {
  const title = note.title?.trim() || 'Untitled';
  const preview = stripHtml(note.content) || 'No content';
  const tags = note.tags_detail || [];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        {note.is_pinned ? <Text style={styles.marker}>Pinned</Text> : null}
      </View>
      <Text numberOfLines={2} style={styles.preview}>{preview}</Text>
      <View style={styles.metaRow}>
        <StatusBadge status={note.status} />
        {note.is_archived ? <Text style={styles.archived}>Archived</Text> : null}
        {note.category_detail?.name ? (
          <Text numberOfLines={1} style={styles.metaText}>{note.category_detail.name}</Text>
        ) : null}
      </View>
      {tags.length ? (
        <View style={styles.tags}>
          {tags.slice(0, 3).map((tag) => (
            <TagChip key={tag.id} label={tag.name} />
          ))}
        </View>
      ) : null}
      <Text style={styles.updated}>{formatUpdatedDate(note.updated_at)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.72,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '700',
  },
  marker: {
    color: colors.primary,
    fontSize: typography.tiny,
    fontWeight: '700',
  },
  preview: {
    color: colors.textMuted,
    fontSize: typography.small,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaText: {
    color: colors.textMuted,
    fontSize: typography.tiny,
    maxWidth: 140,
  },
  archived: {
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    color: colors.textMuted,
    fontSize: typography.tiny,
    fontWeight: '700',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  updated: {
    color: colors.textSoft,
    fontSize: typography.tiny,
  },
});
