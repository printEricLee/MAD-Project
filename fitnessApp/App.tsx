import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, Dimensions, ScrollView, StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, TouchableWithoutFeedback, Keyboard } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

import Setting from './components/setting';
import Schedule from './components/schedule';
import SubRecord from './components/subRecord';
import WaterType from './components/waterType';

export default function App() {

  interface recordType {
    id: number
    time: Date;
    quan: number;
  }

  const [modalOpen, setModalOpen] = useState<true | false>(false);
  const [waterIntake, setWaterIntake] = useState<number>(0);
  const [goal, setGoal] = useState<number>(2000);
  const [cupSize, setCupSize] = useState<number>(250);
  const [reminTime, setReimTime] = useState<number>(60); //minute
  const [recordDate, setRecordDate] = useState<recordType[]>([]);
  const [activeTab, setActiveTab] = useState<'Today' | 'History'>('Today');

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

        <View style={{ width: Dimensions.get('window').width * 0.8, justifyContent: 'center', paddingTop: 5 }}>
          <View style={styles.topTitle} >

            <View style={{ marginLeft: 60 }}>
              <FontAwesome6
                name="glass-water"
                size={50}
                color="black"
              />

              <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Hydration Tracker</Text>

              <Text style={{ color: '#666', marginTop: 4 }}>Stay healthy, stay hydrated</Text>

            </View>

            <TouchableOpacity
              onPress={() => { setModalOpen(true); console.log("setModal=true"); }}
              style={{ marginTop: 10, }}
            >
              <MaterialIcons name="settings-suggest" size={24} color="black" />
            </TouchableOpacity>

            <Modal visible={modalOpen} animationType='fade' transparent={true} >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.modalBackground}>
                  <View>
                    <View>

                      <Setting saveSetting={saveSetting} setModalOpen={setModalOpen}
                        goal={goal} cupSize={cupSize} reminTime={reminTime} />

                    </View>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </Modal>

          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'Today' && styles.activeTab]}
              onPress={() => setActiveTab('Today')}
            >
              <Text style={activeTab === 'Today' ? styles.activeTabText : styles.tabText}>Today</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'History' && styles.activeTab]}
              onPress={() => setActiveTab('History')}
            >
              <Text style={activeTab === 'History' ? styles.activeTabText : styles.tabText}>History</Text>
            </TouchableOpacity>
          </View>

          <Schedule goal={goal} waterIntake={waterIntake} />

          <WaterType addWater={addWater} customAmounts={customAmounts} recordDate={recordDate} setRecordDate={setRecordDate} />

          <SubRecord recordDate={recordDate} setRecordDate={setRecordDate} />
          <StatusBar style="auto" />
        </View >

      </View> {/* container */}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: 'lightblue',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },

  topTitle: {
    flexDirection: 'row',
    margin: 20,
    justifyContent: 'space-between'
  },



  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#e4e9f0',
    borderRadius: 20,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: 'white',
  },
  tabText: {
    color: 'gray',
    fontWeight: '700',
  },
  activeTabText: {
    color: 'black',
    fontWeight: '700',
  },
});