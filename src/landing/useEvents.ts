import { useEffect, useState } from 'react';
import type { EventItem } from './EventsSection';

// Расписание грузим один раз на странице: им пользуются и первый экран (ближайшая игра), и список дат
export function useEvents() {
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch('/api/events')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('bad'))))
      .then((data) => alive && setEvents(Array.isArray(data?.events) ? data.events : []))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);
  return { events, error };
}
