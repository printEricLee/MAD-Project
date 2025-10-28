import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Dimensions } from 'react-native';
import { useEffect } from 'react';

import SubRecord from './subRecord';

const presets = [
    { label: 'Small', amount: 150, emoji: '🥤' },
    { label: 'Cup', amount: 250, emoji: '☕' },
    { label: 'Bottle', amount: 500, emoji: '🍼' },
    { label: 'Large', amount: 750, emoji: '🍾' },
]

export default function WaterType({ customAmounts, addWater }: any) {

    const [recordDate, setRecordDate] = useState<recordType[]>([]);

    interface recordType {
        id: number
        time: Date;
        quan: number;
    }

    return (
        <View style={styles.intakeSize}>
            <Text style={styles.addWatertitle}>Add Water</Text>
            <Text style={styles.addWatersubtitle}>Quick add preset amounts</Text>

            <View style={styles.addWatergrid}>
                {presets.map(({ label, amount, emoji }) => (
                    <TouchableOpacity
                        key={label}
                        style={styles.presetButton}
                        onPress={() => {
                            addWater(amount);
                            setRecordDate((currantRecordDate: any) => [
                                ...currantRecordDate,
                                {
                                    id: Math.random(),
                                    time: new Date(),
                                    quan: amount,
                                }
                            ]);
                        }}
                    >

                        <Text style={styles.emoji}>{emoji}</Text>
                        <Text style={styles.presetLabel}>{label}</Text>
                        <Text style={styles.presetAmount}>{amount}ml</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.divider} />

            <Text style={styles.subTitle}>Personal Standards</Text>

            <View style={styles.customRow}>
                <TouchableOpacity style={styles.customButton} activeOpacity={0.7} onPress={() => {
                    addWater(50);
                    setRecordDate((currantRecordDate: any) => [
                        ...currantRecordDate,
                        {
                            id: Math.random(),
                            time: new Date(),
                            quan: 50,
                        }
                    ])
                }
                }>
                    <Text style={styles.customPlus}>+</Text>
                </TouchableOpacity>
                {
                    customAmounts.map((amount: number) => (
                        <TouchableOpacity key={amount} style={styles.customAmountButton} activeOpacity={0.7} onPress={() => {
                            addWater(amount);
                            setRecordDate((currantRecordDate: any) => [
                                ...currantRecordDate,
                                {
                                    id: Math.random(),
                                    time: new Date(),
                                    quan: amount,
                                }
                            ])
                        }
                        }
                        >
                            <Text style={styles.customAmountText}>+{amount}ml</Text>
                        </TouchableOpacity>
                    ))}
            </View>

            <View style={{ display: 'none', }}>
                <SubRecord recordDate={recordDate} setRecordDate={setRecordDate} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    intakeSize: {
        backgroundColor: 'white',
        width: Dimensions.get('window').width * 0.7,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 20,
        margin: 'auto',
    },
    sizeBoxcircle: {
        width: Dimensions.get('window').height * 0.2,
        height: Dimensions.get('window').height * 0.2,
        borderRadius: (Dimensions.get('window').height * 0.2) * 2 / 2,
        backgroundColor: 'skyblue',
        margin: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sizeBoxheader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    sizeBoxtitle: {
        fontWeight: 'bold',
        fontSize: 18,
        marginTop: 10,
    },
    sizeBoxdate: {
        color: 'gray',
        fontSize: 14,
    },
    leftText: {
        width: 80,
        fontSize: 12,
        color: 'black',
    },
    addWatertitle: {
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 4,
        color: '#111827',
        marginLeft: 20,
        marginTop: 10,
    },
    addWatersubtitle: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 12,
        marginLeft: 20,
    },
    addWatergrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 20,
        marginLeft: 20,
        marginRight: 20,
    },
    presetButton: {
        width: '48%',
        backgroundColor: 'white',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e3e8f0',
        paddingVertical: 12,
        paddingHorizontal: 8,
        marginBottom: 12,
        alignItems: 'center',
    },
    emoji: {
        fontSize: 30,
        marginBottom: 6,
    },
    presetLabel: {
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 2,
        color: '#111827',
    },
    presetAmount: {
        fontSize: 12,
        color: '#6b7280',
    },
    divider: {
        height: 1,
        backgroundColor: '#e3e8f0',
        marginVertical: 12,
    },
    subTitle: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 8,
        marginLeft: 10,
    },
    customRow: {
        flexDirection: 'row',
        alignItems: 'center',
        margin: 10,
    },
    customButton: {
        width: 40,
        height: 40,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e3e8f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        backgroundColor: 'white',
    },
    customPlus: {
        fontSize: 24,
        color: '#6b7280',
        fontWeight: 'bold',
    },
    customAmountButton: {
        flex: 1,
        height: 40,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e3e8f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
        backgroundColor: 'white',
    },
    customAmountText: {
        fontSize: 14,
        color: '#6b7280',
        fontWeight: '600',
    },
})