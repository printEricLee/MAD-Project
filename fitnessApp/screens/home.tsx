import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import Header from '../components/header';
import Setting from '../components/setting';
import Schedule from '../components/schedule';
import SubRecord from '../components/subRecord';
import WaterType from '../components/waterType';

export default function Home({ navigation }: any) {

  interface recordType {
    id: number
    time: Date;
    quan: number;
  }

  const [modalOpen, setModalOpen] = useState(false);
  const [waterIntake, setWaterIntake] = useState<number>(0);
  const [goal, setGoal] = useState<number>(2000);
  const [cupSize, setCupSize] = useState<number>(250);
  const [reminTime, setReimTime] = useState<number>(60); //minute
  const [recordDate, setRecordDate] = useState<recordType[]>([]);
  const [activeTab, setActiveTab] = useState('Today');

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

        <View style={{ width: Dimensions.get('window').width * 0.8, paddingTop: 5 }}>

          <Header setModalOpen={setModalOpen} saveSetting={saveSetting} modalOpen={modalOpen} goal={goal} cupSize={cupSize} reminTime={reminTime} />

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'Today' && styles.activeTab]}
              onPress={() => setActiveTab('Today')}
            >
              <Text style={activeTab === 'Today' ? styles.activeTabText : styles.tabText}>Today</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'History' && styles.activeTab]}
              onPress={() => {
                setActiveTab('History');
              }}
            >
              <Text style={activeTab === 'History' ? styles.activeTabText : styles.tabText}>History</Text>
            </TouchableOpacity>
          </View>

          <Schedule goal={goal} waterIntake={waterIntake} />

          <WaterType addWater={addWater} customAmounts={customAmounts} recordDate={recordDate} setRecordDate={setRecordDate} />

          <SubRecord recordDate={recordDate} setRecordDate={setRecordDate} />

        </View >

      </View>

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


  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#e4e9f0',
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 20,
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