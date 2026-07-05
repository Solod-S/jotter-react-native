import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../constants/theme';
import { Button } from './button';
import { EmptyState } from './empty-state';
import { ErrorState } from './error-state';
import { LoadingState } from './loading-state';
import { TextField } from './text-field';

export function EntityList({
  itemName,
  query,
  createMutation,
  updateMutation,
  deleteMutation,
}) {
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [formError, setFormError] = useState('');

  async function create() {
    setFormError('');
    try {
      await createMutation.mutateAsync({ name: name.trim() });
      setName('');
    } catch (error) {
      setFormError(error.message);
    }
  }

  async function saveEdit(id) {
    setFormError('');
    try {
      await updateMutation.mutateAsync({ id, payload: { name: editingName.trim() } });
      setEditingId(null);
      setEditingName('');
    } catch (error) {
      setFormError(error.message);
    }
  }

  async function remove(id) {
    setFormError('');
    try {
      await deleteMutation.mutateAsync(id);
    } catch (error) {
      setFormError(error.message);
    }
  }

  if (query.isLoading) {
    return <LoadingState message={`Loading ${itemName}s`} />;
  }

  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={query.refetch} />;
  }

  const data = query.data || [];

  return (
    <View style={styles.wrap}>
      <View style={styles.formRow}>
        <TextField
          style={styles.field}
          label={`New ${itemName}`}
          value={name}
          onChangeText={setName}
          placeholder={`${itemName} name`}
        />
        <Button
          title="Create"
          loading={createMutation.isPending}
          disabled={!name.trim()}
          onPress={create}
          style={styles.createButton}
        />
      </View>
      {formError ? <Text selectable style={styles.error}>{formError}</Text> : null}
      {data.length === 0 ? <EmptyState title={`No ${itemName}s yet`} /> : null}
      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const editing = editingId === item.id;
          return (
            <View style={styles.row}>
              {editing ? (
                <TextField
                  style={styles.editField}
                  value={editingName}
                  onChangeText={setEditingName}
                  autoFocus
                />
              ) : (
                <View style={styles.itemText}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.slug}>{item.slug}</Text>
                </View>
              )}
              {editing ? (
                <View style={styles.rowActions}>
                  <Pressable onPress={() => saveEdit(item.id)} style={styles.textButton}>
                    <Text style={styles.link}>Save</Text>
                  </Pressable>
                  <Pressable onPress={() => setEditingId(null)} style={styles.textButton}>
                    <Text style={styles.muted}>Cancel</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.rowActions}>
                  <Pressable
                    onPress={() => {
                      setEditingId(item.id);
                      setEditingName(item.name);
                    }}
                    style={styles.textButton}
                  >
                    <Text style={styles.link}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => remove(item.id)} style={styles.textButton}>
                    <Text style={styles.delete}>Delete</Text>
                  </Pressable>
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: spacing.lg,
  },
  formRow: {
    gap: spacing.md,
  },
  field: {
    flex: 1,
  },
  createButton: {
    alignSelf: 'stretch',
  },
  error: {
    color: colors.danger,
    fontSize: typography.small,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  itemText: {
    gap: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '700',
  },
  slug: {
    color: colors.textSoft,
    fontSize: typography.small,
  },
  editField: {
    flex: 1,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  textButton: {
    minHeight: 36,
    justifyContent: 'center',
  },
  link: {
    color: colors.primary,
    fontSize: typography.small,
    fontWeight: '700',
  },
  muted: {
    color: colors.textMuted,
    fontSize: typography.small,
    fontWeight: '700',
  },
  delete: {
    color: colors.danger,
    fontSize: typography.small,
    fontWeight: '700',
  },
});
