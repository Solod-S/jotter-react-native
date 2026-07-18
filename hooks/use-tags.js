import { useMutation, useQuery, useQueryClient } from '../lib/query/client';

import { createTag, deleteTag, getTags, updateTag } from '../lib/api/tags';
import { createOrSelectTag } from '../lib/utils/tags';

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: getTags,
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTag,
    onSuccess: (tag) => {
      const currentTags = queryClient.getQueryData(['tags']) || [];
      if (tag?.id && !currentTags.some((item) => item.id === tag.id)) {
        queryClient.setQueryData(['tags'], [...currentTags, tag]);
      } else {
        queryClient.invalidateQueries({ queryKey: ['tags'] });
      }
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useCreateOrSelectTag(tagsQuery) {
  const createTagMutation = useCreateTag();

  return {
    ...createTagMutation,
    mutateAsync: (name) => createOrSelectTag({
      name,
      tags: tagsQuery.data || [],
      createTag: (tagName) => createTagMutation.mutateAsync({ name: tagName }),
      refetchTags: tagsQuery.refetch,
    }),
  };
}

export function useUpdateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateTag(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
