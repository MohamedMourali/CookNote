import React, { type PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { Header } from '../organisms/Header';

type AppLayoutProps = PropsWithChildren<{
  title?: string;
  subtitle?: string;
  onProfilePress?: () => void;
  onBackPress?: () => void;
  scroll?: boolean;
  scrollProps?: ScrollViewProps;
  contentStyle?: object;
}>;

export function AppLayout({
  children,
  title,
  subtitle,
  onProfilePress,
  onBackPress,
  scroll = true,
  scrollProps,
  contentStyle,
}: AppLayoutProps) {
  const { palette } = useTheme();
  const content = scroll ? (
    <ScrollView
      {...scrollProps}
      contentContainerStyle={[styles.content, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.flex, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: palette.background }]}
      edges={['top', 'left', 'right']}
    >
      {title ? (
        <View style={styles.header}>
          <Header
            title={title}
            subtitle={subtitle}
            onProfilePress={onProfilePress}
            onBackPress={onBackPress}
          />
        </View>
      ) : null}
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 18,
  },
  flex: {
    flex: 1,
  },
});
