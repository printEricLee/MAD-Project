import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


import GlobalCss from '../assets/css/style';

import { useWater } from '@/contexts/water-context';

const presets = [
    { label: 'Glass', amount: 250 },
    { label: 'Bottle', amount: 500 },
    { label: 'Large', amount: 750 },
]

export default function WaterType() {

    const {
        addWater,
        customAmounts,
    } = useWater();

    return (
        <View style={GlobalCss.background}>

            <View style={styles.addWatergrid}>
                {presets.map(({ label, amount }) => (
                    <TouchableOpacity
                        key={label}
                        style={styles.presetButton}
                        onPress={() => {
                            addWater(amount);
                        }}
                    >
                        <Text style={styles.presetLabel}>{label}</Text>
                        <Text style={styles.presetAmount}>{amount}ml</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.divider} />

            <Text style={styles.subTitle}>Personal Standards</Text>

            <View style={styles.customRow}>
                {
                    customAmounts.map((amount: number) => (
                        <TouchableOpacity key={amount} style={styles.customAmountButton} activeOpacity={0.7} onPress={() => {
                            addWater(amount);
                        }
                        }
                        >
                            <Text style={styles.customAmountText}>+{amount}ml</Text>
                        </TouchableOpacity>
                    ))}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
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
        justifyContent: 'space-between',
        marginTop: 20,
        marginLeft: 20,
        marginRight: 20,
        gap: 12,
    },
    presetButton: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e3e8f0',
        paddingVertical: 16,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 80,
    },
    emoji: {
        fontSize: 30,
        marginBottom: 6,
    },
    presetLabel: {
        fontWeight: 'bold',
        fontSize: 15,
        marginBottom: 4,
        color: '#111827',
    },
    presetAmount: {
        fontSize: 13,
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