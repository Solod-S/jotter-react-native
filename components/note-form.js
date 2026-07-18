import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';
import { normalizeEditorHtml } from '../lib/utils/editor-html';
import { Button } from './button';
import { RichHtmlEditor } from './rich-html-editor';
import { TagPicker } from './tag-picker';

const statuses = ['draft', 'active', 'completed', 'archived'];
const statusCopy = {
  draft: 'Draft notes are private working copies.',
  active: 'Active notes are part of your current workspace.',
  completed: 'Completed notes are kept for reference.',
  archived: 'Archived notes are hidden from your current workspace.',
};
function SelectBox({ label, value, placeholder, open, onToggle, children }) {
  return (
    <View style={styles.selectWrap}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onToggle}
        style={({ pressed }) => [styles.selectBox, pressed && styles.pressed]}
      >
        <Text numberOfLines={1} style={[styles.selectText, !value && styles.placeholder]}>
          {value || placeholder}
        </Text>
        <Text style={styles.chevron}>{open ? '⌃' : '⌄'}</Text>
      </Pressable>
      {open ? <View style={styles.menu}>{children}</View> : null}
    </View>
  );
}

function MenuItem({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}>
      <Text style={[styles.menuItemText, selected && styles.menuItemSelected]}>
        {selected ? '✓ ' : ''}{label}
      </Text>
    </Pressable>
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
  onCreateTag,
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState(() => normalizeEditorHtml(initialNote?.content || '<p></p>'));
  const [editorRevision, setEditorRevision] = useState(0);
  const [status, setStatus] = useState('draft');
  const [category, setCategory] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  useEffect(() => {
    if (!initialNote) return;
    setTitle(initialNote.title || '');
    setContent(normalizeEditorHtml(initialNote.content || '<p></p>'));
    setEditorRevision((value) => value + 1);
    setStatus(initialNote.status || 'draft');
    setCategory(initialNote.category ?? null);
    setSelectedTags(initialNote.tags || []);
  }, [initialNote]);

  const selectedCategory = categories.find((item) => item.id === category);

  function submit() {
    const archived = status === 'archived';
    onSubmit({
      title: title.trim() || 'Untitled',
      content: normalizeEditorHtml(content),
      status,
      is_pinned: false,
      is_archived: archived,
      category,
      tags: selectedTags,
    });
  }

  return (
    <View style={styles.form}>
      <View style={styles.topBar}>
        <Text style={styles.editing}>Editing</Text>
        <Button title="Save changes" loading={saving} onPress={submit} style={styles.topSave} />
      </View>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Untitled"
        placeholderTextColor={colors.textSoft}
        style={styles.titleInput}
      />

      <RichHtmlEditor key={editorRevision} value={content} onChange={setContent} />

      <View style={styles.section}>
        <Text style={styles.detailsTitle}>Details</Text>
        <View style={styles.detailsGrid}>
          <View style={styles.detailColumn}>
            <SelectBox
              label="Category"
              placeholder="Select category"
              value={selectedCategory?.name}
              open={categoryOpen}
              onToggle={() => {
                setCategoryOpen((value) => !value);
                setStatusOpen(false);
              }}
            >
              <MenuItem
                label="No category"
                selected={category === null}
                onPress={() => {
                  setCategory(null);
                  setCategoryOpen(false);
                }}
              />
              {categories.map((item) => (
                <MenuItem
                  key={item.id}
                  label={item.name}
                  selected={category === item.id}
                  onPress={() => {
                    setCategory(item.id);
                    setCategoryOpen(false);
                  }}
                />
              ))}
            </SelectBox>
            {categories.length === 0 ? <Text style={styles.helper}>No categories yet.</Text> : null}
          </View>

          <View style={styles.detailColumn}>
            <TagPicker
              tags={tags}
              selectedTagIds={selectedTags}
              onChange={setSelectedTags}
              onCreateTag={onCreateTag}
            />
          </View>

          <View style={styles.detailColumn}>
            <SelectBox
              label="Status"
              placeholder="Select status"
              value={status}
              open={statusOpen}
              onToggle={() => {
                setStatusOpen((value) => !value);
                setCategoryOpen(false);
              }}
            >
              {statuses.map((value) => (
                <MenuItem
                  key={value}
                  label={value}
                  selected={status === value}
                  onPress={() => {
                    setStatus(value);
                    setStatusOpen(false);
                  }}
                />
              ))}
            </SelectBox>
            <Text style={styles.statusPill}>{status}</Text>
            <Text style={styles.helper}>{statusCopy[status]}</Text>
          </View>
        </View>
      </View>

      {error ? <Text selectable style={styles.error}>{error}</Text> : null}
      {savedMessage ? <Text style={styles.saved}>{savedMessage}</Text> : null}

      <View style={styles.actions}>
        <Button title="Cancel" variant="secondary" onPress={onCancel} style={styles.cancelAction} />
        <Button title={submitTitle || 'Save changes'} loading={saving} onPress={submit} style={styles.saveAction} />
      </View>
      {onDelete ? <Button title="Delete" variant="danger" onPress={onDelete} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.lg,
  },
  editing: {
    color: colors.textSoft,
    fontSize: typography.body,
  },
  topSave: {
    minWidth: 150,
  },
  titleInput: {
    minHeight: 70,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    color: colors.text,
    fontSize: 42,
    fontWeight: '800',
    paddingVertical: spacing.md,
  },
  section: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xl,
    gap: spacing.lg,
  },
  detailsTitle: {
    color: colors.text,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  detailsGrid: {
    gap: spacing.xl,
  },
  detailColumn: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.small,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  selectWrap: {
    gap: spacing.sm,
  },
  selectBox: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  selectText: {
    flex: 1,
    color: colors.text,
    fontSize: typography.body,
    textTransform: 'capitalize',
  },
  placeholder: {
    color: colors.textMuted,
    textTransform: 'none',
  },
  chevron: {
    color: colors.textMuted,
    fontSize: typography.subtitle,
  },
  menu: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  menuItem: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  menuItemText: {
    color: colors.text,
    fontSize: typography.body,
    textTransform: 'capitalize',
  },
  menuItemSelected: {
    color: colors.primary,
    fontWeight: '800',
  },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    backgroundColor: '#D8F6E5',
    color: '#039855',
    fontSize: typography.small,
    fontWeight: '800',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    textTransform: 'capitalize',
  },
  helper: {
    color: colors.textSoft,
    fontSize: typography.small,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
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
  cancelAction: {
    flex: 1,
  },
  saveAction: {
    flex: 1,
  },
});
