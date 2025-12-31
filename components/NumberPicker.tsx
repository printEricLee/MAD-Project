import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';

interface NumberPickerProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  decimals?: number;
}

const ITEM_HEIGHT = 50;
const VISIBLE_ITEMS = 3;

export const NumberPicker: React.FC<NumberPickerProps> = ({
  value,
  onValueChange,
  min = 0,
  max = 99,
  step = 1,
  unit = '',
  decimals = 0,
}) => {
  const [selectedValue, setSelectedValue] = useState(value);
  const scrollViewRef = useRef<ScrollView>(null);
  const isScrollingRef = useRef(false);

  const generateNumbers = () => {
    const numbers: number[] = [];
    for (let i = min; i <= max; i += step) {
      numbers.push(i);
    }
    return numbers;
  };

  const numbers = generateNumbers();
  const selectedIndex = numbers.findIndex((n) => n === selectedValue);

  // Update selected value when scrolling - throttle for better performance
  const handleScroll = (event: any) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(numbers.length - 1, index));
    const newValue = numbers[clampedIndex];
    
    if (newValue !== selectedValue) {
      setSelectedValue(newValue);
      onValueChange(newValue);
    }
  };

  // Snap to nearest item when scrolling ends
  const handleScrollEnd = (event: any) => {
    isScrollingRef.current = false;
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(numbers.length - 1, index));
    
    // Ensure we snap to the exact position
    scrollViewRef.current?.scrollTo({
      y: clampedIndex * ITEM_HEIGHT,
      animated: true,
    });
    
    // Update value to ensure consistency
    const finalValue = numbers[clampedIndex];
    if (finalValue !== selectedValue) {
      setSelectedValue(finalValue);
      onValueChange(finalValue);
    }
  };

  // Initialize scroll position
  useEffect(() => {
    if (selectedIndex >= 0 && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }
  }, []);

  // Update when value prop changes externally
  useEffect(() => {
    const index = numbers.findIndex((n) => n === value);
    if (index >= 0 && index !== selectedIndex && !isScrollingRef.current && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: index * ITEM_HEIGHT,
        animated: true,
      });
      setSelectedValue(value);
    }
  }, [value]);

  const formatNumber = (num: number) => {
    if (isNaN(num) || num === null || num === undefined) {
      return '0';
    }
    if (decimals === 0) {
      return num.toString();
    }
    return num.toFixed(decimals);
  };

  return (
    <View style={styles.container}>
      <View style={styles.pickerContainer}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          snapToAlignment="center"
          decelerationRate="normal"
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onScrollBeginDrag={() => {
            isScrollingRef.current = true;
          }}
          onMomentumScrollEnd={handleScrollEnd}
          onScrollEndDrag={handleScrollEnd}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          nestedScrollEnabled={true}
        >
          {numbers.map((num, index) => {
            const isSelected = num === selectedValue;
            return (
              <View
                key={index}
                style={[styles.item, { height: ITEM_HEIGHT }]}
              >
                <Text
                  style={[
                    styles.itemText,
                    isSelected && styles.selectedText,
                    !isSelected && styles.unselectedText,
                  ]}
                >
                  {formatNumber(num)}
                </Text>
              </View>
            );
          })}
        </ScrollView>
        <View style={styles.selector} pointerEvents="none" />
      </View>
      {unit && <Text style={styles.unit}>{unit}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerContainer: {
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    overflow: 'hidden',
    position: 'relative',
  },
  scrollContent: {
    paddingVertical: ITEM_HEIGHT,
  },
  item: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontSize: 20,
    color: '#999',
    fontWeight: '400',
  },
  unselectedText: {
    fontSize: 18,
    color: '#CCC',
    fontWeight: '300',
  },
  selectedText: {
    fontSize: 28,
    color: '#000',
    fontWeight: 'bold',
  },
  selector: {
    position: 'absolute',
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E0E0E0',
  },
  unit: {
    fontSize: 18,
    color: '#000',
    marginLeft: 8,
    fontWeight: '500',
  },
});

