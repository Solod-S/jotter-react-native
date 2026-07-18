import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const QueryContext = createContext(null);

function serializeKey(queryKey) {
  return JSON.stringify(queryKey);
}

export class QueryClient {
  constructor() {
    this.cache = new Map();
    this.listeners = new Set();
  }

  getQueryData(queryKey) {
    return this.cache.get(serializeKey(queryKey))?.data;
  }

  setQueryData(queryKey, data) {
    this.cache.set(serializeKey(queryKey), { data, stale: false });
    this.notify();
  }

  removeQueries({ queryKey }) {
    this.cache.delete(serializeKey(queryKey));
    this.notify();
  }

  invalidateQueries({ queryKey }) {
    const prefix = serializeKey(queryKey).slice(0, -1);
    for (const [key, entry] of this.cache.entries()) {
      if (key.startsWith(prefix)) {
        this.cache.set(key, { ...entry, stale: true });
      }
    }
    this.notify();
  }

  clear() {
    this.cache.clear();
    this.notify();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export function QueryClientProvider({ client, children }) {
  return (
    <QueryContext.Provider value={client}>
      {children}
    </QueryContext.Provider>
  );
}

export function useQueryClient() {
  const client = useContext(QueryContext);
  if (!client) {
    throw new Error('useQueryClient must be used inside QueryClientProvider');
  }
  return client;
}

export function useQuery({ queryKey, queryFn, enabled = true, initialData }) {
  const client = useQueryClient();
  const key = serializeKey(queryKey);
  const [, forceRender] = useState(0);
  const [state, setState] = useState(() => ({
    data: client.getQueryData(queryKey) ?? initialData,
    error: null,
    isLoading: enabled && client.getQueryData(queryKey) === undefined && initialData === undefined,
    isError: false,
    isRefetching: false,
  }));
  const mountedRef = useRef(true);

  const load = useCallback(async ({ refetching = false } = {}) => {
    if (!enabled) return;
    setState((current) => ({
      ...current,
      isLoading: !current.data && !refetching,
      isRefetching: refetching,
      error: null,
      isError: false,
    }));
    try {
      const data = await queryFn();
      client.setQueryData(queryKey, data);
      if (mountedRef.current) {
        setState({ data, error: null, isLoading: false, isError: false, isRefetching: false });
      }
      return data;
    } catch (error) {
      if (mountedRef.current) {
        setState((current) => ({
          ...current,
          error,
          isLoading: false,
          isError: true,
          isRefetching: false,
        }));
      }
      throw error;
    }
  }, [client, enabled, key, queryFn]);

  useEffect(() => {
    mountedRef.current = true;
    const unsubscribe = client.subscribe(() => forceRender((value) => value + 1));
    load();
    return () => {
      mountedRef.current = false;
      unsubscribe();
    };
  }, [client, key, load]);

  const cachedData = client.getQueryData(queryKey);

  return {
    ...state,
    data: cachedData ?? state.data,
    refetch: () => load({ refetching: true }),
  };
}

export function useMutation({ mutationFn, onSuccess }) {
  const [state, setState] = useState({ isPending: false, error: null });

  const mutateAsync = useCallback(async (variables) => {
    setState({ isPending: true, error: null });
    try {
      const data = await mutationFn(variables);
      if (onSuccess) {
        await onSuccess(data, variables);
      }
      setState({ isPending: false, error: null });
      return data;
    } catch (error) {
      setState({ isPending: false, error });
      throw error;
    }
  }, [mutationFn, onSuccess]);

  return {
    ...state,
    mutateAsync,
  };
}
