import { Dimensions, ScrollView, StyleSheet, View, Text, TouchableOpacity, Modal, TouchableWithoutFeedback, Keyboard } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

import Setting from './setting';

export default function Header({ setModalOpen, saveSetting, goal, cupSize, reminTime, modalOpen }: any) {
    return (
        <View style={styles.topTitle} >
            <View style={{ flexDirection: 'row' }}>

                <FontAwesome6
                    name="glass-water"
                    size={50}
                    color="black"
                />

                <View style={{ marginHorizontal: 20, }}>
                    <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Hydration Tracker</Text>
                    <Text style={{ color: '#666' }}>Stay healthy, stay hydrated</Text>
                </View>
            </View>

            <TouchableOpacity
                onPress={() => { setModalOpen(true); console.log("setting is opend"); }}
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
        marginTop: 60,
        justifyContent: 'space-between'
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