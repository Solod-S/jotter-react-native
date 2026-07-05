import { StyleSheet, View } from 'react-native';

import { EntityList } from '../../components/entity-list';
import { colors, spacing } from '../../constants/theme';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../../hooks/use-categories';

export default function CategoriesScreen() {
  return (
    <View style={styles.container}>
      <EntityList
        itemName="category"
        query={useCategories()}
        createMutation={useCreateCategory()}
        updateMutation={useUpdateCategory()}
        deleteMutation={useDeleteCategory()}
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
