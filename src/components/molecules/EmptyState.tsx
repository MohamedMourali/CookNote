import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '../atoms/AppButton';
import { AppText } from '../atoms/AppText';

type EmptyStateProps = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <AppText style={styles.emoji}>🍽️</AppText>
      <AppText variant="title">{title}</AppText>
      <AppText muted style={styles.message}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <AppButton label={actionLabel} compact onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 28,
  },
  emoji: {
    fontSize: 42,
  },
  message: {
    textAlign: 'center',
    marginBottom: 4,
  },
});
