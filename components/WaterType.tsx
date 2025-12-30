import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWaterStore } from '../stores/waterStore';
import { useTranslation } from '../utils/i18n';

const { width } = Dimensions.get('window');

export const WaterType: React.FC = () => {
  const { t } = useTranslation();
  const { addRecord, settings } = useWaterStore();

  const handleAddWater = (amount: number) => {
    addRecord({
      amount,
      time: new Date(),
      type: 'water',
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => handleAddWater(settings.cupSize)}
      >
        <Ionicons name="add-circle" size={24} color="#3b82f6" />
        <Text style={styles.buttonText}>{`+ ${settings.cupSize} ${t('ml')}`}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#3b82f6',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 24,
    minWidth: width * 0.3,
  },
  buttonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#3b82f6',
  },
});

