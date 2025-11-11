import { useState } from 'react';
import { Dimensions, ScrollView, View} from 'react-native';

import Header from '../components/header';
import Schedule from '../components/schedule';
import SubRecord from '../components/subRecord';
import WaterType from '../components/waterType';

import GlobalCss from '../assets/css/style';
import { useSetting } from '../components/controlTool';

export default function Home({ navigation }: any) {

  const { modalOpen, setModalOpen } = useSetting();
  const { activeTab, setActiveTab } = useSetting();

  const {waterIntake, setWaterIntake} = useSetting();
  const {goal, setGoal} = useSetting();
  const {cupSize, setCupSize} = useSetting();
  const {reminTime, setReimTime} = useSetting(); //minute
  const {recordDate, setRecordDate} = useSetting();

  const addWater = (values: number) => {
    setWaterIntake(currentIntake => currentIntake + values);
  };

  const customAmounts = [100, 200];

  const { saveSetting } = useSetting();

  return (
    <ScrollView>
      <View style={GlobalCss.container}>

        <View style={{ width: Dimensions.get('window').width * 0.8, paddingTop: 5 }}>

          <Header setModalOpen={setModalOpen} saveSetting={saveSetting} modalOpen={modalOpen} goal={goal} cupSize={cupSize}
            reminTime={reminTime} activeTab={activeTab} setActiveTab={setActiveTab}
            navigation={navigation} />

          <Schedule goal={goal} waterIntake={waterIntake} />

          <WaterType addWater={addWater} customAmounts={customAmounts} recordDate={recordDate} setRecordDate={setRecordDate} />

          <SubRecord recordDate={recordDate} setRecordDate={setRecordDate} />

        </View >

      </View>

    </ScrollView>
  );
}