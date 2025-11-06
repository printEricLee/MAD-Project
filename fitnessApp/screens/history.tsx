import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, Button } from 'react-native';
import { useEffect } from 'react';

import Header from '../components/header';

export default function History({ navigation, routes }: any) {

    return (
        <View style={styles.container}>
            <Header></Header>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'lightblue',
        justifyContent: 'center',
    },
})