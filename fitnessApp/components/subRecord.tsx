import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, Text, View, FlatList, StyleSheet } from 'react-native';
import { Dimensions } from 'react-native';

export default function SubRecord({ cupSize }: any) {

    const [recordDate, setRecordDate] = useState<recordType[]>([
        { id: 1, time: new Date(), quan: 150 },
        { id: 2, time: new Date(), quan: 300 }
    ]);

    interface recordType {
        id: number
        time: Date;
        quan: number;
    }

    return (
        <ScrollView>
            <View style={style.background}>
                <Text style={{ marginLeft: 20, marginTop: 20, fontWeight: 'bold', fontSize: 15, }} >Today's Log</Text>
                <Text style={{ marginLeft: 20, marginBottom: 12, fontSize: 14, color: '#6b7280' }} >{recordDate.length} entries</Text>

                {
                    recordDate.map(item => (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginLeft: 20, marginRight: 20 }}>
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