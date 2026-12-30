import { pbkdf2, randomBytes } from 'react-native-quick-crypto';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, UserAccount } from '../types';
import { createId } from '../utils/formatters';
import { isEmail } from '../utils/guards';
import { createPersistedStorage } from './storage';

const PBKDF2_ITERATIONS = 310_000;
const DERIVED_KEY_LENGTH = 32;

type AuthState = {
  accounts: UserAccount[];
  user: AuthUser | null;
  hasHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  register: (
    name: string,
    email: string,
    password: string,
    confirmation: string,
  ) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  updateProfile: (name: string, email: string) => boolean;
  logout: () => void;
  clearError: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
};

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function derivePasswordHash(password: string, salt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    pbkdf2(
      password,
      salt,
      PBKDF2_ITERATIONS,
      DERIVED_KEY_LENGTH,
      'sha256',
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }
        if (!derivedKey) {
          reject(new Error('Le calcul du mot de passe n’a retourné aucun résultat.'));
          return;
        }

        resolve(bytesToHex(derivedKey));
      },
    );
  });
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function messageFromError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Une erreur inattendue est survenue.';
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: [],
      user: null,
      hasHydrated: false,
      isLoading: false,
      error: null,

      register: async (name, email, password, confirmation) => {
        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLocaleLowerCase('fr-FR');

        if (normalizedName.length < 2) {
          set({ error: 'Le nom doit contenir au moins deux caractères.' });
          return false;
        }
        if (!isEmail(normalizedEmail)) {
          set({ error: 'Saisis une adresse e-mail valide.' });
          return false;
        }
        if (password.length < 8) {
          set({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
          return false;
        }
        if (password !== confirmation) {
          set({ error: 'Les mots de passe ne correspondent pas.' });
          return false;
        }
        if (get().accounts.some(account => account.email === normalizedEmail)) {
          set({ error: 'Un compte existe déjà avec cette adresse e-mail.' });
          return false;
        }

        set({ isLoading: true, error: null });
        try {
          const passwordSalt = randomBytes(16).toString('hex');
          const passwordHash = await derivePasswordHash(password, passwordSalt);
          const account: UserAccount = {
            id: createId('user'),
            name: normalizedName,
            email: normalizedEmail,
            passwordHash,
            passwordSalt,
            createdAt: new Date().toISOString(),
          };

          set({
            accounts: [...get().accounts, account],
            user: { id: account.id, name: account.name, email: account.email },
            isLoading: false,
          });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: `Impossible de créer le compte : ${messageFromError(error)}`,
          });
          return false;
        }
      },

      login: async (email, password) => {
        const normalizedEmail = email.trim().toLocaleLowerCase('fr-FR');
        set({ isLoading: true, error: null });

        try {
          const account = get().accounts.find(
            candidate => candidate.email === normalizedEmail,
          );
          if (!account) {
            set({
              isLoading: false,
              error: 'Adresse e-mail ou mot de passe incorrect.',
            });
            return false;
          }

          const passwordHash = await derivePasswordHash(
            password,
            account.passwordSalt,
          );
          if (!constantTimeEqual(passwordHash, account.passwordHash)) {
            set({
              isLoading: false,
              error: 'Adresse e-mail ou mot de passe incorrect.',
            });
            return false;
          }

          set({
            user: {
              id: account.id,
              name: account.name,
              email: account.email,
            },
            isLoading: false,
          });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: `Impossible de se connecter : ${messageFromError(error)}`,
          });
          return false;
        }
      },

      updateProfile: (name, email) => {
        const user = get().user;
        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLocaleLowerCase('fr-FR');

        if (!user) {
          set({ error: 'Connecte-toi pour modifier ton profil.' });
          return false;
        }
        if (!get().accounts.some(account => account.id === user.id)) {
          set({ error: 'Le compte local est introuvable. Reconnecte-toi.' });
          return false;
        }
        if (normalizedName.length < 2) {
          set({ error: 'Le nom doit contenir au moins deux caractères.' });
          return false;
        }
        if (!isEmail(normalizedEmail)) {
          set({ error: 'Saisis une adresse e-mail valide.' });
          return false;
        }
        if (
          get().accounts.some(
            account =>
              account.id !== user.id && account.email === normalizedEmail,
          )
        ) {
          set({ error: 'Un compte existe déjà avec cette adresse e-mail.' });
          return false;
        }

        const updatedUser = {
          ...user,
          name: normalizedName,
          email: normalizedEmail,
        };
        set(state => ({
          user: updatedUser,
          accounts: state.accounts.map(account =>
            account.id === user.id
              ? { ...account, name: normalizedName, email: normalizedEmail }
              : account,
          ),
          error: null,
        }));
        return true;
      },

      logout: () => set({ user: null, error: null }),
      clearError: () => set({ error: null }),
      setHasHydrated: hasHydrated => set({ hasHydrated }),
    }),
    {
      name: 'cooknote-auth',
      storage: createPersistedStorage(),
      partialize: state => ({
        accounts: state.accounts,
        user: state.user,
      }),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
