import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View, Text, TouchableOpacity } from 'react-native';

import Header from '../components/header';
import Schedule from '../components/schedule';
import SubRecord from '../components/subRecord';
import WaterType from '../components/waterType';
import DrawerList from '@/components/darwer';

import GlobalCss from '../assets/css/style';

export default function Home({ navigation }: any) {

  interface recordType {
    id: number
    time: Date;
    quan: number;
  }

  const [modalOpen, setModalOpen] = useState<boolean>(false);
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

  const addWaterRecord = (values: number) => {
    setRecordDate((currantRecordDate: any) => [
      {
        id: Math.random(),
        time: new Date(),
        quan: values,
      },
      ...currantRecordDate
    ]);
    setWaterIntake(values);
    console.log("Water intake save successful.");
  };

  const customAmounts = [100, 200];

  return (
    <ScrollView>
      <View style={GlobalCss.container}>

        <DrawerList setModalOpen={setModalOpen} saveSetting={saveSetting} modalOpen={modalOpen} goal={goal} cupSize={cupSize}
            reminTime={reminTime} activeTab={activeTab} setActiveTab={setActiveTab}
            navigation={navigation} />

        <View style={{ width: Dimensions.get('window').width * 0.8, paddingTop: 5 }}>

          <Header setModalOpen={setModalOpen} saveSetting={saveSetting} modalOpen={modalOpen} goal={goal} cupSize={cupSize}
            reminTime={reminTime} activeTab={activeTab} setActiveTab={setActiveTab}
            navigation={navigation} />

          <Schedule goal={goal} waterIntake={waterIntake} />

          <WaterType addWaterRecord={addWaterRecord} customAmounts={customAmounts} recordDate={recordDate} setRecordDate={setRecordDate} />

          <SubRecord recordDate={recordDate} setRecordDate={setRecordDate} />

        </View >

      </View>

    </ScrollView>
  );
}