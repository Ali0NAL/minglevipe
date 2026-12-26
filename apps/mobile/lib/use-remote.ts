import type { Result } from '@minglevipe/core';
import type { MessageKey } from '@minglevipe/i18n';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Veriyi açılışta okur, ekran her öne geldiğinde yeniler. load, useCallback ile sabitlenmelidir. */
export function useRemote<T>(load: () => Promise<Result<T>>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<MessageKey | null>(null);
  const latest = useRef(0);
  const loaded = useRef(false);
  const [refreshing, setRefreshing] = useState(false);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    const result = await load();
    if (request !== latest.current) return; // daha yeni bir istek var
    loaded.current = true;
    if (result.ok) setData(result.data);
    setError(result.ok ? null : result.error);
  }, [load]);

  // Girişten hemen sonra açılan ekran odak olayı almayabilir; ilk yükleme ona bağlı değildir.
  useEffect(() => {
    void reload();
  }, [reload]);

  useFocusEffect(
    useCallback(() => {
      if (loaded.current) void reload();
    }, [reload]),
  );

  /** Ekranı aşağı çekerek yenileme */
  const refresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  return { data, error, reload, refresh, refreshing };
}
