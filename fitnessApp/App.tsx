import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, Dimensions, ScrollView, StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, TouchableWithoutFeedback, Keyboard } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

import Setting from './components/setting';
import SubRecord from './components/subRecord';
import WaterType from './components/waterType';

export default function App() {

  const [modalOpen, setModalOpen] = useState<true | false>(false);
  const [waterIntake, setWaterIntake] = useState<number>(0);
  const [goal, setGoal] = useState<number>(2000);
  const [cupSize, setCupSize] = useState<number>(250);
  const [reminTime, setReimTime] = useState<number>(60); //minute
  const timestamp = Date.now();
  const date = new Date(timestamp);
  const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const radius = 50;
  const strokeWidth = 18;
  const diameter = radius * 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(waterIntake / goal, 1);
  const size = diameter + strokeWidth * 2;

  const [recordDate, setRecordDate] = useState<recordType[]>([]);

  interface recordType {
    id: number
    time: Date;
    quan: number;
  }

  const saveSetting = (setting: any) => {
    setGoal(setting.goal);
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
          style={styles.setting_icon}
          // hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <MaterialIcons name="settings-suggest" size={24} color="black" />
        </TouchableOpacity>

        <Modal visible={modalOpen} animationType='fade' transparent={true} >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalBackground}>
              <View style={styles.modalContainer}>
                <View>

                  <Setting saveSetting={saveSetting} setModalOpen={setModalOpen} 
                  goal={goal} cupSize={cupSize} reminTime={reminTime} />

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

              <Text style={{ alignItems: 'center', justifyContent: 'center' }}> {Math.max((waterIntake % goal) * 100, 100)}% compelete</Text>
            </View>
          </View>

          <WaterType addWater={addWater} customAmounts={customAmounts} recordDate={recordDate} setRecordDate={setRecordDate} />

          <SubRecord recordDate={recordDate} setRecordDate={setRecordDate} />

        </View>

        {/* <SubRecord /> */}

        <StatusBar style="auto" />
      </View >
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'lightblue',
    paddingTop: 5,
  },

  setting_icon: {
    flex: 1,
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
    // width: Dimensions.get('window').width * 0.7,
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
});