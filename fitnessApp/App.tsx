import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ImageBackground, Modal, Button, Settings, Vibration } from 'react-native';
import { Dimensions } from 'react-native';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';

import Setting from './components/setting';

export default function App() {

  const [modalOpen, setModalOpen] = useState(false);

  const [waterIntake, setWaterIntake] = useState(0);

  return (
    <View style={styles.container}>

      <TouchableOpacity
        onPress={() => { setModalOpen(true); console.log("setModal=true"); }}
        style={styles.setting}
        hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }} >
        <MaterialIcons name="settings-suggest" size={24} color="black" />
      </TouchableOpacity>

      <Modal visible={modalOpen} animationType='fade' transparent={true} >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <View>

              <Setting setModalOpen={setModalOpen} />

            </View>
          </View>
        </View>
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

        {/* <View>
          <Card containerStyle={{height: 300}} >
            <View></View>
          </Card>
        </View>

        <View>
          <View style={{ flexDirection: 'row' }}>

            <TouchableOpacity>
              <Card
                containerStyle={{ alignItems: 'center', width: Dimensions.get('window').width * 0.5 }}>
                <Entypo name="cup" size={24} color="black" />
                <Text>cup</Text>
                <Text>250 ml</Text>
              </Card>
            </TouchableOpacity>

            <TouchableOpacity>
              <Card
                containerStyle={{ alignItems: 'center', width: Dimensions.get('window').width * 0.5 }}>
                <Entypo name="cup" size={24} color="black" />
                <Text>Glass</Text>
                <Text>300 ml</Text>
              </Card>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity>
              <Card
                containerStyle={{ alignItems: 'center', width: Dimensions.get('window').width * 0.5 }}>
                <Entypo name="cup" size={24} color="black" />
                <Text>bottle</Text>
                <Text>750 ml</Text>
              </Card>
            </TouchableOpacity>

            <TouchableOpacity>
              <Card
                containerStyle={{ alignItems: 'center', width: Dimensions.get('window').width * 0.5 }}>
                <Entypo name="cup" size={24} color="black" />
                <Text>Canteen</Text>
                <Text>1000 ml</Text>
              </Card>
            </TouchableOpacity>
          </View>
        </View> */}

      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'lightblue',
    justifyContent: 'space-between',
    paddingTop: 40,
  },
  setting: {
    position: 'absolute',
    right: 10,
    top: 50,
    padding: 20,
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
    flex: 1,
    // right: '100%',
    // width: Dimensions.get('window').width,
    flexDirection: 'row',
    margin: 20,
  },
  tabContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#e4e9f0',
    borderRadius: 20,
    overflow: 'hidden',
    // width: Dimensions.get('window').width,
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
  typeOfWater: {

  },
});
