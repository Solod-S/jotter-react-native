import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';
import { findTagByName } from '../lib/utils/tags';
import { TextField } from './text-field';

function SelectedChip({ label, onRemove }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onRemove}
      style={({ pressed }) => [styles.selectedChip, pressed && styles.pressed]}
    >
      <Text numberOfLines={1} style={styles.selectedChipText}>{label}</Text>
      <Text style={styles.removeText}>×</Text>
    </Pressable>
  );
}

function TagChoice({ label, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        selected && styles.choiceSelected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export function TagPicker({ tags = [], selectedTagIds = [], onChange, onCreateTag }) {
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const selectedSet = useMemo(() => new Set(selectedTagIds), [selectedTagIds]);
  const selectedTags = tags.filter((tag) => selectedSet.has(tag.id));
  const normalizedQuery = query.trim().toLowerCase();
  const exactTag = findTagByName(tags, query);
  const filteredTags = useMemo(() => {
    if (!normalizedQuery) return tags;
    return tags.filter((tag) => tag.name.toLowerCase().includes(normalizedQuery));
  }, [normalizedQuery, tags]);

  function toggleTag(id) {
    if (selectedSet.has(id)) {
      onChange(selectedTagIds.filter((tagId) => tagId !== id));
      return;
    }
    onChange([...selectedTagIds, id]);
  }

  function selectTag(tag) {
    if (!tag?.id) return;
    if (!selectedSet.has(tag.id)) {
      onChange([...selectedTagIds, tag.id]);
    }
    setQuery('');
    setError('');
  }

  async function createTagFromQuery() {
    const name = query.trim();
    if (!name || !onCreateTag) return;

    setCreating(true);
    setError('');
    try {
      const tag = await onCreateTag(name);
      selectTag(tag);
    } catch (err) {
      setError(err.message || 'Could not create tag.');
    } finally {
      setCreating(false);
    }
  }

  const canCreate = query.trim() && !exactTag && onCreateTag;
  const canSelectExact = query.trim() && exactTag;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Tags</Text>

      {selectedTags.length > 0 ? (
        <View style={styles.selectedList}>
          {selectedTags.map((tag) => (
            <SelectedChip key={tag.id} label={tag.name} onRemove={() => toggleTag(tag.id)} />
          ))}
        </View>
      ) : null}

      <TextField
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setError('');
        }}
        placeholder="Search or create tag..."
        autoCapitalize="none"
        autoCorrect={false}
      />

      {canSelectExact ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => selectTag(exactTag)}
          style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
        >
          <Text style={styles.actionText}>
            {selectedSet.has(exactTag.id) ? `Selected: "${exactTag.name}"` : `Select existing tag: "${exactTag.name}"`}
          </Text>
        </Pressable>
      ) : null}

      {canCreate ? (
        <Pressable
          accessibilityRole="button"
          disabled={creating}
          onPress={createTagFromQuery}
          style={({ pressed }) => [styles.actionRow, pressed && styles.pressed, creating && styles.disabled]}
        >
          {creating ? <ActivityIndicator color={colors.teal} /> : (
            <Text style={styles.actionText}>Create new tag: "{query.trim()}"</Text>
          )}
        </Pressable>
      ) : null}

      {error ? <Text selectable style={styles.error}>{error}</Text> : null}

      <View style={styles.choices}>
        {filteredTags.map((tag) => (
          <TagChoice
            key={tag.id}
            label={tag.name}
            selected={selectedSet.has(tag.id)}
            onPress={() => toggleTag(tag.id)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: '700',
  },
  selectedList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selectedChip: {
    minHeight: 36,
    maxWidth: '100%',
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  selectedChipText: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: '800',
  },
  removeText: {
    color: colors.primary,
    fontSize: typography.body,
    fontWeight: '800',
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  choice: {
    minHeight: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  choiceSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  choiceText: {
    color: colors.textMuted,
    fontSize: typography.small,
  },
  choiceTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  actionRow: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  actionText: {
    color: colors.teal,
    fontSize: typography.body,
    fontWeight: '800',
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
  error: {
    color: colors.danger,
    fontSize: typography.small,
  },
  pressed: {
    opacity: 0.72,
  },
});
