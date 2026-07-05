import { StyleSheet, View } from 'react-native';

import { EntityList } from '../../components/entity-list';
import { colors, spacing } from '../../constants/theme';
import { useCreateTag, useDeleteTag, useTags, useUpdateTag } from '../../hooks/use-tags';

export default function TagsScreen() {
  return (
    <View style={styles.container}>
      <EntityList
        itemName="tag"
        query={useTags()}
        createMutation={useCreateTag()}
        updateMutation={useUpdateTag()}
        deleteMutation={useDeleteTag()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
});
