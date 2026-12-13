import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  SectionList,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { Header } from '../../components/organisms/Header';
import { IngredientItem } from '../../components/molecules/IngredientItem';
import { EmptyState } from '../../components/molecules/EmptyState';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import {
  getShoppingCounts,
  useShoppingStore,
} from '../../store/useShoppingStore';
import { useTheme } from '../../theme/ThemeContext';
import type { Ingredient, ShoppingItem } from '../../types';

type ShoppingSection = {
  title: string;
  data: ShoppingItem[];
};

export function ShoppingScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const items = useShoppingStore(state => state.items);
  const toggleItem = useShoppingStore(state => state.toggleItem);
  const removeChecked = useShoppingStore(state => state.removeChecked);
  const removeItem = useShoppingStore(state => state.removeItem);
  const clearAll = useShoppingStore(state => state.clearAll);
  const addIngredient = useShoppingStore(state => state.addIngredient);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pièce');
  const { checked: checkedCount, total: totalCount } = getShoppingCounts(items);

  const sections = useMemo(() => {
    const groups = new Map<string, ShoppingItem[]>();
    for (const item of items) {
      const current = groups.get(item.recipeId) ?? [];
      current.push(item);
      groups.set(item.recipeId, current);
    }

    return Array.from(groups, ([recipeId, data]) => ({
      title: data[0]?.recipeTitle ?? 'Autres',
      data,
      key: recipeId,
    }));
  }, [items]);

  const addManualItem = () => {
    const parsedQuantity = Number(quantity.replace(',', '.'));
    if (!name.trim() || !Number.isFinite(parsedQuantity) || parsedQuantity < 0) {
      Alert.alert('Vérifie l’ingrédient', 'Ajoute un nom et une quantité valide.');
      return;
    }

    const ingredient: Ingredient = {
      name: name.trim(),
      quantity: parsedQuantity,
      unit: unit.trim(),
    };
    addIngredient(ingredient);
    setName('');
    setQuantity('1');
    setUnit('pièce');
    setIsAdding(false);
  };

  const confirmClear = () => {
    Alert.alert('Vider la liste ?', 'Tous les articles seront supprimés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Tout vider', style: 'destructive', onPress: clearAll },
    ]);
  };

  return (
    <AppLayout
      title="Liste de courses"
      subtitle="Tout ce qu'il te faut pour cuisiner."
      onProfilePress={() => navigation.navigate('Profile')}
      scroll={false}
      contentStyle={styles.layout}
    >
      <Header
        title={`${checkedCount} / ${totalCount} achetés`}
        subtitle="Coche au fur et à mesure."
        rightLabel="+ Ajouter"
        onRightPress={() => setIsAdding(true)}
      />
      {items.length > 0 ? (
        <View style={styles.actions}>
          <AppButton
            label={`Supprimer cochés (${checkedCount})`}
            compact
            variant="secondary"
            disabled={checkedCount === 0}
            onPress={removeChecked}
          />
          <AppButton
            label="Tout vider"
            compact
            variant="quiet"
            onPress={confirmClear}
          />
        </View>
      ) : null}
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="Ta liste est vide"
            message="Ajoute les ingrédients depuis une recette ou crée un article manuellement."
            actionLabel="Ajouter un article"
            onAction={() => setIsAdding(true)}
          />
        }
        renderSectionHeader={({ section }) => (
          <AppText
            variant="caption"
            weight="700"
            style={[styles.sectionTitle, { color: palette.primary }]}
          >
            {section.title.toLocaleUpperCase('fr-FR')}
          </AppText>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <IngredientItem
              ingredient={item.ingredient}
              checked={item.checked}
              onToggle={() => toggleItem(item.id)}
            />
          <AppButton
            label="×"
            compact
            variant="quiet"
            accessibilityLabel={`Supprimer ${item.ingredient.name}`}
            onPress={() => removeItem(item.id)}
          />
          </View>
        )}
      />

      <Modal
        visible={isAdding}
        transparent
        animationType="slide"
        onRequestClose={() => setIsAdding(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modal, { backgroundColor: palette.surface }]}>
            <View style={styles.modalHeading}>
              <AppText variant="title">Ajouter un article</AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer"
                onPress={() => setIsAdding(false)}
              >
                <AppText variant="title" style={{ color: palette.textSecondary }}>
                  ×
                </AppText>
              </Pressable>
            </View>
            <AppInput
              label="Ingrédient"
              value={name}
              onChangeText={setName}
              placeholder="Ex. tomates"
              autoFocus
            />
            <View style={styles.quantityFields}>
              <AppInput
                label="Quantité"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="decimal-pad"
                style={styles.quantityInput}
              />
              <AppInput
                label="Unité"
                value={unit}
                onChangeText={setUnit}
                placeholder="g, ml, pièce…"
                style={styles.unitInput}
              />
            </View>
            <AppButton label="Ajouter à la liste" onPress={addManualItem} />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 6,
  },
  list: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  sectionTitle: {
    paddingTop: 16,
    paddingBottom: 7,
    letterSpacing: 0.8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    gap: 8,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  modal: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 36,
    gap: 16,
  },
  modalHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityFields: {
    flexDirection: 'row',
    gap: 10,
  },
  quantityInput: {
    width: 100,
  },
  unitInput: {
    flex: 1,
  },
});
