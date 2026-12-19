import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import type { TopicSlug } from '@/content/schema';

/** What the reader has on screen. The chat grounds its answers in this first. */
export type ReadingContext =
  | { screen: 'home' }
  | { screen: 'topic'; topicSlug: TopicSlug }
  | { screen: 'lesson'; topicSlug: TopicSlug; lessonSlug: string };

let current: ReadingContext = { screen: 'home' };
let currentKey = JSON.stringify(current);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getReadingContext(): ReadingContext {
  return current;
}

export function useReadingContext(): ReadingContext {
  const [snapshot, setSnapshot] = useState(getReadingContext);
  useEffect(() => subscribe(() => setSnapshot(getReadingContext())), []);
  return snapshot;
}

/** Call from a screen so the chat knows the reader is on it while it is focused. */
export function useReportReadingContext(context: ReadingContext) {
  const key = JSON.stringify(context);
  useFocusEffect(
    useCallback(() => {
      if (currentKey === key) return;
      currentKey = key;
      current = JSON.parse(key);
      listeners.forEach((listener) => listener());
    }, [key]),
  );
}
