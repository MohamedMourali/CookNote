import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from './types';
import { DiscoverScreen } from '../screens/discover/DiscoverScreen';
import { MyRecipesScreen } from '../screens/recipes/MyRecipesScreen';
import { ShoppingScreen } from '../screens/shopping/ShoppingScreen';
import { JournalScreen } from '../screens/journal/JournalScreen';
import { useTheme } from '../theme/ThemeContext';

const Tabs = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<keyof MainTabParamList, string> = {
  Discover: '⌕',
  MyRecipes: '♡',
  Shopping: '□',
  Journal: '▤',
};

const tabLabels: Record<keyof MainTabParamList, string> = {
  Discover: 'Découvrir',
  MyRecipes: 'Mes recettes',
  Shopping: 'Courses',
  Journal: 'Carnet',
};

export function AppTabs() {
  const { palette } = useTheme();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textSecondary,
        tabBarLabel: tabLabels[route.name],
        tabBarIcon: ({ color, focused }) => (
          <Text
            style={{
              color,
              fontSize: focused ? 23 : 21,
              fontWeight: focused ? '800' : '500',
            }}
          >
            {tabIcons[route.name]}
          </Text>
        ),
        tabBarStyle: {
          height: 68,
          paddingTop: 7,
          paddingBottom: 8,
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      })}
    >
      <Tabs.Screen name="Discover" component={DiscoverScreen} />
      <Tabs.Screen name="MyRecipes" component={MyRecipesScreen} />
      <Tabs.Screen name="Shopping" component={ShoppingScreen} />
      <Tabs.Screen name="Journal" component={JournalScreen} />
    </Tabs.Navigator>
  );
}
