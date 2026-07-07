import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';
import { getEditableHtmlContent, normalizeHtmlContent } from '../lib/utils/note-content';
import { Button } from './button';
import { TextField } from './text-field';

const statuses = ['draft', 'active', 'completed', 'archived'];

function Choice({ label, selected, onPress }) {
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

function SwitchRow({ label, value, onValueChange }) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.label}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

export function NoteForm({
  initialNote,
  categories = [],
  tags = [],
  submitTitle,
  saving,
  savedMessage,
  error,
  onSubmit,
  onCancel,
  onDelete,
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('draft');
  const [category, setCategory] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [isPinned, setIsPinned] = useState(false);
  const [isArchived, setIsArchived] = useState(false);

  useEffect(() => {
    if (!initialNote) return;
    setTitle(initialNote.title || '');
    setContent(getEditableHtmlContent(initialNote));
    setStatus(initialNote.status || 'draft');
    setCategory(initialNote.category ?? null);
    setSelectedTags(initialNote.tags || []);
    setIsPinned(Boolean(initialNote.is_pinned));
    setIsArchived(Boolean(initialNote.is_archived));
  }, [initialNote]);

  const selectedTagSet = useMemo(() => new Set(selectedTags), [selectedTags]);

  function toggleTag(id) {
    setSelectedTags((current) => (
      current.includes(id) ? current.filter((tagId) => tagId !== id) : [...current, id]
    ));
  }

  function submit() {
    onSubmit({
      title: title.trim() || 'Untitled',
      content: normalizeHtmlContent(content),
      status,
      is_pinned: isPinned,
      is_archived: isArchived,
      category,
      tags: selectedTags,
    });
  }

  return (
    <View style={styles.form}>
      <TextField label="Title" value={title} onChangeText={setTitle} placeholder="New note" />
      <TextField
        label="Content HTML"
        value={content}
        onChangeText={setContent}
        placeholder="<p>Start writing...</p>"
        multiline
      />

      <View style={styles.section}>
        <Text style={styles.label}>Status</Text>
        <View style={styles.choices}>
          {statuses.map((value) => (
            <Choice
              key={value}
              label={value}
              selected={status === value}
              onPress={() => setStatus(value)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.choices}>
          <Choice label="None" selected={category === null} onPress={() => setCategory(null)} />
          {categories.map((item) => (
            <Choice
              key={item.id}
              label={item.name}
              selected={category === item.id}
              onPress={() => setCategory(item.id)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Tags</Text>
        <View style={styles.choices}>
          {tags.length === 0 ? <Text style={styles.muted}>No tags yet</Text> : null}
          {tags.map((tag) => (
            <Choice
              key={tag.id}
              label={tag.name}
              selected={selectedTagSet.has(tag.id)}
              onPress={() => toggleTag(tag.id)}
            />
          ))}
        </View>
      </View>

      <SwitchRow label="Pinned" value={isPinned} onValueChange={setIsPinned} />
      <SwitchRow label="Archived" value={isArchived} onValueChange={setIsArchived} />

      {error ? <Text selectable style={styles.error}>{error}</Text> : null}
      {savedMessage ? <Text style={styles.saved}>{savedMessage}</Text> : null}

      <View style={styles.actions}>
        <Button title={submitTitle} loading={saving} onPress={submit} style={styles.action} />
        <Button title="Cancel" variant="secondary" onPress={onCancel} style={styles.action} />
      </View>
      {onDelete ? <Button title="Delete" variant="danger" onPress={onDelete} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: '700',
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
    textTransform: 'capitalize',
  },
  choiceTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  switchRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  muted: {
    color: colors.textMuted,
    fontSize: typography.small,
  },
  error: {
    color: colors.danger,
    fontSize: typography.small,
  },
  saved: {
    color: colors.teal,
    fontSize: typography.small,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  action: {
    flex: 1,
  },
});
