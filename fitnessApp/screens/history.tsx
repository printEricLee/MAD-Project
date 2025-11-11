import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View, Text, Button } from 'react-native';
import { useEffect } from 'react';
import GlobalCss from '../assets/css/style';

import { useSetting } from '../components/controlTool';

import Header from '../components/header';

export default function History({ navigation, route }: any) {

    const { modalOpen, setModalOpen } = useSetting();
    const { activeTab, setActiveTab } = useSetting();

    const { waterIntake, setWaterIntake } = useSetting();
    const { goal, setGoal } = useSetting();
    const { cupSize, setCupSize } = useSetting();
    const { reminTime, setReimTime } = useSetting(); //minute
    const { recordDate, setRecordDate } = useSetting();
    const saveSetting = useSetting();

    // useEffect(() => {
    //     console.log(goal, cupSize, reminTime);
    // }, [goal, cupSize, reminTime]);

    return (
        <ScrollView>
            <View style={GlobalCss.container}>
                <Header setModalOpen={setModalOpen} saveSetting={saveSetting} modalOpen={modalOpen} goal={goal} cupSize={cupSize}
                    reminTime={reminTime} activeTab={activeTab} setActiveTab={setActiveTab}
                    navigation={navigation} />
            </View>
        </ScrollView>
    );
}