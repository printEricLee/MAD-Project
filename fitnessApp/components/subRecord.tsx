import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, Text, View, FlatList, StyleSheet } from 'react-native';
import { Dimensions } from 'react-native';
import { useEffect } from 'react';

const ITEM_HEIGHT = 70;

export default function SubRecord({ recordDate = [], setRecordDate }: any) {

    return (
        <View style={styles.background}>
            <Text
                style={{ marginLeft: 20, marginTop: 20, fontWeight: 'bold', fontSize: 15, }}
            >
                Today's Log
            </Text>
            <Text
                style={{ marginLeft: 20, marginBottom: 12, fontSize: 14, color: '#6b7280' }} >
                {recordDate.length} entries
            </Text>
            <Text style={{ position: 'absolute', right: 10, margin: 20, }} >{recordDate.length} record(s)</Text>

            <FlatList
                data={recordDate}
                keyExtractor={(item) => item.id}

                renderItem={({ item }) => (
                    <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.record}>
                            {item.time.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                        <Text style={styles.record}>
                            +{item.quan}ml
                        </Text>
                    </View>
                )}

                style={{ maxHeight: ITEM_HEIGHT * 5 }}
                showsVerticalScrollIndicator={true}
            />
        </View>
    );
}

const styles = StyleSheet.create({

    background: {
        backgroundColor: 'white',
        width: Dimensions.get('window').width * 0.7,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 20,
        margin: 'auto',
    },

    record: {
        fontSize: 18,
        // backgroundColor: 'lightblue',
        margin: 10,
        borderRadius: 10,
        paddingVertical: 14,
        paddingHorizontal: 20,
    },
})