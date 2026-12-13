import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JournalEntry } from '../types';
import { createId } from '../utils/formatters';
import { createPersistedStorage } from './storage';

type JournalEntryInput = Omit<JournalEntry, 'id'>;

type JournalState = {
  entries: JournalEntry[];
  addEntry: (entry: JournalEntryInput) => string;
  updateEntry: (id: string, entry: JournalEntryInput) => boolean;
  deleteEntry: (id: string) => void;
};

export function getAverageRating(entries: readonly JournalEntry[]): number {
  if (entries.length === 0) {
    return 0;
  }

  const total = entries.reduce((sum, entry) => sum + entry.rating, 0);
  return Math.round((total / entries.length) * 10) / 10;
}

export const useJournalStore = create<JournalState>()(
  persist(
    set => ({
      entries: [],
      addEntry: entry => {
        const id = createId('journal');
        set(state => ({
          entries: [{ ...entry, id }, ...state.entries],
        }));
        return id;
      },
      updateEntry: (id, entry) => {
        let updated = false;
        set(state => ({
          entries: state.entries.map(current => {
            if (current.id !== id) {
              return current;
            }
            updated = true;
            return { ...entry, id };
          }),
        }));
        return updated;
      },
      deleteEntry: id =>
        set(state => ({
          entries: state.entries.filter(entry => entry.id !== id),
        })),
    }),
    {
      name: 'cooknote-journal',
      storage: createPersistedStorage(),
    },
  ),
);
