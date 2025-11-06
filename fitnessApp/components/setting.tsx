import React from 'react';
import { StyleSheet, Button, TextInput, View, Text, TouchableOpacity } from 'react-native';
import { Formik } from 'formik';
import { Dimensions } from 'react-native';
import { Entypo } from '@expo/vector-icons';

interface HeaderProps {
  setModalOpen: (open: boolean) => void;
  saveSetting: (settings: any) => void;
  goal: number;
  cupSize: number;
  reminTime: number;
}

export default function Setting({ setModalOpen, saveSetting, goal, cupSize, reminTime }: HeaderProps) {

  return (
    <View>
      <View style={styles.background}>
        <Formik
          initialValues={{ goal, cupSize, reminTime }}
          onSubmit={(values) => {
            console.log(values),
              saveSetting(values)
          }}
        >
          {(props) => (
            <>

              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.close_icon}
              >
                <Entypo name="cross" size={24} color="black" />
              </TouchableOpacity>

              <Text style={styles.Title}>Settings</Text>
              <Text style={styles.note}>Customize your hydration tracking preferences</Text>

              {/* Daily Goal */}
              <Text style={styles.label}>Daily Goal (ml)</Text>
              <TextInput
                style={styles.box}
                keyboardType="numeric"
                onChangeText={props.handleChange('goal')}
                value={String(props.values.goal)}
              />
              <Text style={styles.note}>Recommended: 2000-3000ml (8-12 cups)</Text>

              {/* Default Cup Size */}
              <Text style={styles.label}>Default Cup Size (ml)</Text>
              <TextInput
                style={styles.box}
                keyboardType="numeric"
                onChangeText={props.handleChange('cupSize')}
                value={String(props.values.cupSize)}
              />
              <Text style={styles.note}>Standard cup is 250ml (8 oz)</Text>

              {/* Reminder Interval */}
              <Text style={styles.label}>Reminder Interval (minutes)</Text>
              <TextInput
                style={styles.box}
                keyboardType="numeric"
                onChangeText={props.handleChange('reminTime')}
                value={String(props.values.reminTime)}
              />
              <Text style={styles.note}>How often to remind you to drink water</Text>

              {/* Quick Presets */}
              <Text style={styles.label}>Quick Presets</Text>
              <View style={styles.quickPresetContainer}>
                <TouchableOpacity style={styles.quickPresetButton} onPress={() => {
                  props.setFieldValue('goal', '2000');
                  props.setFieldValue('cupSize', '250');
                  props.setFieldValue('reminTime', '60');
                }}>
                  <Text style={{ fontWeight: 'bold', color: '#000', }}>Standard</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickPresetButton} onPress={() => {
                  props.setFieldValue('goal', '3000');
                  props.setFieldValue('cupSize', '300');
                  props.setFieldValue('reminTime', '45');
                }}>
                  <Text style={{ fontWeight: 'bold', color: '#000', }}>Athletic</Text>
                </TouchableOpacity>
              </View>

              {/* Buttons */}
              <TouchableOpacity style={styles.saveButton} onPress={props.handleSubmit as any}>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16, }}>Save Changes</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalOpen(false)}>
                <Text style={{ color: '#000', fontSize: 16, }}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
        </Formik>

      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  background: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    alignSelf: 'center',
    width: Dimensions.get('window').width * 0.95,
  },

  Title: {
    fontSize: 20,
    fontWeight: 'bold',
    alignItems: 'center',
  },
  note: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },

  label: {
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 4,
  },

  box: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
  },

  close_icon: {
    alignSelf: 'flex-end',
  },

  saveButton: {
    backgroundColor: '#000014',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },

  cancelButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },

  quickPresetContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
  },

  quickPresetButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: 'white',
  },
});
