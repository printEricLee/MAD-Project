import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, Button } from 'react-native';
import { useEffect } from 'react';
import GlobalCss from '../assets/css/style';

import Header from '../components/header';

export default function History({ navigation, routes }: any) {

    return (
        <View style={GlobalCss.container}>
            <Header></Header>
        </View>
    );
}