import { create } from 'zustand';

type MediaTarget = 'recipe' | 'journal';

type PendingPhoto = {
  target: MediaTarget;
  uri: string;
};

type MediaState = {
  pendingPhoto: PendingPhoto | null;
  setPendingPhoto: (photo: PendingPhoto) => void;
  consumePendingPhoto: (target: MediaTarget) => string | undefined;
};

export const useMediaStore = create<MediaState>(set => ({
  pendingPhoto: null,
  setPendingPhoto: pendingPhoto => set({ pendingPhoto }),
  consumePendingPhoto: target => {
    let uri: string | undefined;
    set(state => {
      if (state.pendingPhoto?.target === target) {
        uri = state.pendingPhoto.uri;
        return { pendingPhoto: null };
      }
      return state;
    });
    return uri;
  },
}));
