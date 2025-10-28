import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, Text, View, FlatList, StyleSheet } from 'react-native';
import { Dimensions } from 'react-native';

import WaterType from './waterType';

const [recordDate, setRecordDate] = useState([]);

// interface recordType {
//     id: number
//     time: Date;
//     quan: number;
// }

export default function SubRecord() {

    return (
        <ScrollView>

            <View style={{display: 'none'}}>
                <WaterType recordDate={recordDate} setRecordDate={setRecordDate} />
            </View>

            <View style={style.background}>
                <Text style={{ marginLeft: 20, marginTop: 20, fontWeight: 'bold', fontSize: 15, }} >Today's Log</Text>
                <Text style={{ marginLeft: 20, marginBottom: 12, fontSize: 14, color: '#6b7280' }} >{recordDate.length} entries</Text>

                {
                    recordDate.map((item: any) => (
                        <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginLeft: 20, marginRight: 20 }}>
                            <Text>
                                {item.time.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Text>
                                {item.quan}
                            </Text>
                        </View>
                    ))
                }
            </View>
        </ScrollView>
    );
}

const style = StyleSheet.create({
    background: {
        backgroundColor: 'white',
        width: Dimensions.get('window').width * 0.7,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 20,
        margin: 'auto',
    },
})