import { ScrollView, StyleSheet, View, Text, Button } from 'react-native';
import { Dimensions } from 'react-native';

import Header from '../components/header';
import DrawerList from '@/components/darwer';

import GlobalCss from '../assets/css/style';

export default function History({ navigation, route }: any) {

    const { setModalOpen, saveSetting, goal, cupSize, reminTime,
        modalOpen, activeTab, setActiveTab } = route.params;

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
    },
})