import React from 'react';
import { EmptyState } from './EmptyState';

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      title="Oups, ça n'a pas marché"
      message={message}
      actionLabel="Réessayer"
      onAction={onRetry}
    />
  );
}
