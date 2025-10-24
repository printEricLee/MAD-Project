import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, TouchableWithoutFeedback, Keyboard } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

import Setting from './components/setting';

export default function App() {

  const [modalOpen, setModalOpen] = useState<true | false>(false);

  const [waterIntake, setWaterIntake] = useState<number>(200);

  const [goal, setGoal] = useState<number>(2000);

  const [cupSize, setCupSize] = useState<number>(250);

  const [reminTime, setReimTime] = useState<number>(60); //minute

  const timestamp = Date.now();

  const date = new Date(timestamp);

  const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const presets = [
    { label: 'Small', amount: 150, emoji: '🥤' },
    { label: 'Cup', amount: 250, emoji: '☕' },
    { label: 'Bottle', amount: 500, emoji: '🍼' },
    { label: 'Large', amount: 750, emoji: '🍾' },
  ];

  const radius = 50;
  const strokeWidth = 18;
  const diameter = radius * 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(waterIntake / goal, 1);
  const size = diameter + strokeWidth * 2;

  const saveSetting = (setting: any) => {
    setGoal(setting.dailyGoal);
    setCupSize(setting.cupSize);
    setReimTime(setting.reminTime);
    setModalOpen(false);
  }

  const addWater = (values: number) => {
    setWaterIntake(currentIntake => currentIntake + values);
  };

  const customAmounts = [100, 200];

  return (
    <ScrollView>
      <View style={styles.container}>

        <TouchableOpacity
          onPress={() => { setModalOpen(true); console.log("setModal=true"); }}
          style={styles.setting}
          hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
        >
          <MaterialIcons name="settings-suggest" size={24} color="black" />
        </TouchableOpacity>

        <Modal visible={modalOpen} animationType='fade' transparent={true} >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <View>

                  <Setting saveSetting={saveSetting} setModalOpen={setModalOpen} />

                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        <View>
          <View style={styles.logoIcon}>

            <FontAwesome6
              name="glass-water"
              size={50}
              color="black"
            />

            <View style={{ marginLeft: 60 }}>
              <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Hydration Tracker</Text>
              <Text style={{ color: '#666', marginTop: 4 }}>Stay healthy, stay hydrated</Text>
            </View>

          </View>

          <View style={styles.tabContainer}>

            <TouchableOpacity style={[styles.tab, styles.activeTab]}>
              <Text style={styles.activeTabText}>Today</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tab}>
              <Text style={styles.tabText}>History</Text>
            </TouchableOpacity>

          </View>

          <View style={styles.intakeSize}>

            <View style={styles.sizeBoxheader}>
              <Text style={styles.sizeBoxtitle}>Daily Progress</Text>
              <Text style={styles.sizeBoxdate}>{
                formattedDate
              }</Text>
            </View>

            <View style={{ justifyContent: 'center', alignItems: 'center', margin: 10, }}>
              <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <Circle
                  r={radius}
                  cx={radius + strokeWidth}
                  cy={radius + strokeWidth}
                  fill="transparent"
                  stroke="#e0e0e0"
                  strokeWidth={strokeWidth}
                />

                <Circle
                  r={radius}
                  cx={radius + strokeWidth}
                  cy={radius + strokeWidth}
                  fill="transparent"
                  stroke="skyblue"
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  strokeLinecap="round"
                  rotation="-90"
                  origin={`${radius + strokeWidth}, ${radius + strokeWidth}`}
                />
              </Svg>

              <Text style={{ margin: 10, fontSize: 13, color: 'rgba(0, 0, 0, 0.7)' }} >of {goal}ml goal</Text>

              <Text style={{ alignItems: 'center', justifyContent: 'center' }}> Drinked: {waterIntake} ml</Text>

              <Text style={{ alignItems: 'center', justifyContent: 'center' }}> {(waterIntake / goal) * 100}% compelete</Text>
            </View>

          </View>

          <View style={styles.intakeSize}>
            <Text style={styles.addWatertitle}>Add Water</Text>
            <Text style={styles.addWatersubtitle}>Quick add preset amounts</Text>

            <View style={styles.addWatergrid}>
              {presets.map(({ label, amount, emoji }) => (
                <TouchableOpacity key={label} style={styles.presetButton} onPress={() => addWater(amount)}>
                  <Text style={styles.emoji}>{emoji}</Text>
                  <Text style={styles.presetLabel}>{label}</Text>
                  <Text style={styles.presetAmount}>{amount}ml</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.divider} />

            <Text style={styles.subTitle}>Personal Standards</Text>

            <View style={styles.customRow}>
              <TouchableOpacity style={styles.customButton} activeOpacity={0.7} onPress={() => addWater(50)}>
                <Text style={styles.customPlus}>+</Text>
              </TouchableOpacity>
              {customAmounts.map(amount => (
                <TouchableOpacity key={amount} style={styles.customAmountButton} activeOpacity={0.7} onPress={() => addWater(amount)}>
                  <Text style={styles.customAmountText}>+{amount}ml</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <StatusBar style="auto" />
      </View >
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'lightblue',
    justifyContent: 'space-between',
    paddingTop: 20,
  },
  setting: {
    alignItems: 'flex-end',
    right: 10,
    top: 50,
    marginRight: 20,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    height: Dimensions.get('window').height,
  },
  modalContainer: {
    justifyContent: 'space-between',
  },
  modalSetting: {
    position: 'absolute',
    marginTop: 10,
    right: 10,
    alignSelf: 'flex-end',
  },
  logoIcon: {
    flexDirection: 'row',
    margin: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#e4e9f0',
    borderRadius: 20,
    overflow: 'hidden',
    marginLeft: 20,
    marginRight: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: 'white',
  },
  tabText: {
    color: '#555',
    fontWeight: '600',
  },
  activeTabText: {
    color: 'black',
    fontWeight: '700',
  },
  intakeSize: {
    backgroundColor: 'white',
    width: Dimensions.get('window').width * 0.7,
    // height: Dimensions.get('window').height * 0.4,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 20,
    margin: 'auto',
  },
  sizeBoxcircle: {
    width: Dimensions.get('window').height * 0.2,
    height: Dimensions.get('window').height * 0.2,
    borderRadius: (Dimensions.get('window').height * 0.2) * 2 / 2,
    backgroundColor: 'skyblue',
    margin: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sizeBoxheader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  sizeBoxtitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 10,
  },
  sizeBoxdate: {
    color: 'gray',
    fontSize: 14,
  },
  leftText: {
    width: 80,
    fontSize: 12,
    color: 'black',
  },
  addWatertitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 4,
    color: '#111827',
    marginLeft: 20,
    marginTop: 10,
  },
  addWatersubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 12,
    marginLeft: 20,
  },
  addWatergrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 20,
    marginLeft: 20,
    marginRight: 20,
  },
  presetButton: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e3e8f0',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 30,
    marginBottom: 6,
  },
  presetLabel: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 2,
    color: '#111827',
  },
  presetAmount: {
    fontSize: 12,
    color: '#6b7280',
  },
  divider: {
    height: 1,
    backgroundColor: '#e3e8f0',
    marginVertical: 12,
  },
  subTitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    marginLeft: 10,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 10,
  },
  customButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e3e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: 'white',
  },
  customPlus: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  customAmountButton: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e3e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: 'white',
  },
  customAmountText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
});