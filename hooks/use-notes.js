import { useMutation, useQuery, useQueryClient } from '../lib/query/client';

import { createNote, deleteNote, getNote, getNotes, updateNote } from '../lib/api/notes';

export function useNotes() {
  return useQuery({
    queryKey: ['notes'],
    queryFn: getNotes,
  });
}

export function useNote(id, initialData) {
  return useQuery({
    queryKey: ['notes', String(id)],
    queryFn: () => getNote(id),
    enabled: Boolean(id),
    initialData,
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}

export function useUpdateNote(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => updateNote(id, payload),
    onSuccess: (note) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.setQueryData(['notes', String(id)], note);
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteNote,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.removeQueries({ queryKey: ['notes', String(id)] });
    },
  });
}
