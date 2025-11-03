import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, Dimensions, ScrollView, StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, TouchableWithoutFeedback, Keyboard } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

export default function Schedule({ waterIntake, goal }: any) {

    const radius = 50;
    const strokeWidth = 18;
    const diameter = radius * 2;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(waterIntake / goal, 1);
    const size = diameter + strokeWidth * 2;

    const timestamp = Date.now();
    const date = new Date(timestamp);
    const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <View style={styles.background}>

            <View style={{ alignItems: 'center', marginBottom: 20, margin: 10 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Daily Progress</Text>
                <Text style={{ color: 'gray', fontSize: 14, }}> {formattedDate} </Text>
            </View>

            <View style={{ justifyContent: 'center', alignItems: 'center', margin: 10, }}>
                <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                    <Circle
                        r={radius}
                        cx={radius + strokeWidth}
                        cy={radius + strokeWidth}
                        fill="transparent"
                        stroke="#e0e0e0"
                        strokeWidth={strokeWidth}
                    />

                    <Circle
                        r={radius}
                        cx={radius + strokeWidth}
                        cy={radius + strokeWidth}
                        fill="transparent"
                        stroke="skyblue"
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - progress)}
                        strokeLinecap="round"
                        rotation="-90"
                        origin={`${radius + strokeWidth}, ${radius + strokeWidth}`}
                    />
                </Svg>

                <Text style={{ margin: 10, fontSize: 13, color: 'rgba(0, 0, 0, 0.7)' }} >of {goal}ml goal</Text>

                <Text style={{ alignItems: 'center', justifyContent: 'center' }}> Drinked: {waterIntake} ml</Text>

                <Text style={{ alignItems: 'center', justifyContent: 'center' }}> {Math.floor(Math.min((waterIntake / goal) * 100, 100))}% compelete</Text>
            </View>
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

    sizeBoxtitle: {
        fontWeight: 'bold',
        fontSize: 18,
        marginTop: 10,
    },
});