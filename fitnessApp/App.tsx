import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import HomeStack from './rotues/homeStack';
import Home from './screens/home';

export default function App() {

  return (

    // <HomeStack></HomeStack>
    <Home></Home>

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: 'lightblue',
    justifyContent: 'center',
    flexDirection: 'row',
  },

});