import React from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { AuthStack } from './AuthStack';
import { AppTabs } from './AppTabs';
import { CategoryScreen } from '../screens/discover/CategoryScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { RecipeDetailScreen } from '../screens/recipes/RecipeDetailScreen';
import { RecipeFormScreen } from '../screens/recipes/RecipeFormScreen';
import { JournalDetailScreen } from '../screens/journal/JournalDetailScreen';
import { JournalFormScreen } from '../screens/journal/JournalFormScreen';
import { CameraScreen } from '../screens/camera/CameraScreen';
import { QRScannerScreen } from '../screens/camera/QRScannerScreen';
import { Loader } from '../components/atoms/Loader';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { palette, isDark } = useTheme();
  const user = useAuthStore(state => state.user);
  const hasHydrated = useAuthStore(state => state.hasHydrated);

  if (!hasHydrated) {
    return <Loader label="Ouverture de ton carnet…" />;
  }

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
      primary: palette.primary,
      notification: palette.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        key={user ? 'private' : 'public'}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
          animation: 'slide_from_right',
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={AppTabs} />
            <Stack.Screen name="Category" component={CategoryScreen} />
            <Stack.Screen
              name="RecipeDetail"
              component={RecipeDetailScreen}
              options={{ presentation: 'card' }}
            />
            <Stack.Screen
              name="RecipeForm"
              component={RecipeFormScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen
              name="JournalForm"
              component={JournalFormScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen
              name="JournalDetail"
              component={JournalDetailScreen}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen
              name="Camera"
              component={CameraScreen}
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen
              name="QRScanner"
              component={QRScannerScreen}
              options={{ presentation: 'fullScreenModal' }}
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
