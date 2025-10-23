import React from 'react';
import { StyleSheet, Button, TextInput, View, Text, TouchableOpacity } from 'react-native';
import { Formik } from 'formik';
import NumericInput from 'react-native-numeric-input';
import { Dimensions } from 'react-native';
import Entypo from '@expo/vector-icons/Entypo';

export default function Setting({ setModalOpen }: any) {
  return (
    <View>
      <View style={styles.container}>
        <Formik
          initialValues={{ dailyGoal: '2000', cupSize: '250', reminderInterval: '60' }}
          onSubmit={(values) => {
            console.log(values);
          }}
        >
          {(props) => (
            <View style={styles.container}>

              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.modalSetting}
                hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
              >
                <Entypo name="cross" size={24} color="black" />
              </TouchableOpacity>

              <Text style={styles.modalTitle}>Settings</Text>
              <Text style={styles.note}>Customize your hydration tracking preferences</Text>

              {/* Daily Goal */}
              <Text style={styles.label}>Daily Goal (ml)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                onChangeText={props.handleChange('dailyGoal')}
                onBlur={props.handleBlur('dailyGoal')}
                value={props.values.dailyGoal}
              />
              <Text style={styles.note}>Recommended: 2000-3000ml (8-12 cups)</Text>

              {/* Default Cup Size */}
              <Text style={styles.label}>Default Cup Size (ml)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                onChangeText={props.handleChange('cupSize')}
                onBlur={props.handleBlur('cupSize')}
                value={props.values.cupSize}
              />
              <Text style={styles.note}>Standard cup is 250ml (8 oz)</Text>

              {/* Reminder Interval */}
              <Text style={styles.label}>Reminder Interval (minutes)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                onChangeText={props.handleChange('reminderInterval')}
                onBlur={props.handleBlur('reminderInterval')}
                value={props.values.reminderInterval}
              />
              <Text style={styles.note}>How often to remind you to drink water</Text>

              {/* Quick Presets */}
              <Text style={styles.label}>Quick Presets</Text>
              <View style={styles.quickPresetContainer}>
                <TouchableOpacity style={styles.quickPresetButton} onPress={() => {
                  props.setFieldValue('dailyGoal', '2000');
                  props.setFieldValue('cupSize', '250');
                  props.setFieldValue('reminderInterval', '60');
                }}>
                  <Text style={styles.quickPresetText}>Standard</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickPresetButton} onPress={() => {
                  props.setFieldValue('dailyGoal', '3000');
                  props.setFieldValue('cupSize', '300');
                  props.setFieldValue('reminderInterval', '45');
                }}>
                  <Text style={styles.quickPresetText}>Athletic</Text>
                </TouchableOpacity>
              </View>

              {/* Buttons */}
              <TouchableOpacity style={styles.saveButton} onPress={() => {
                props.handleSubmit,
                  setModalOpen(false)
              }
              }
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalOpen(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </Formik>

      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    alignSelf: 'center',
    width: Dimensions.get('window').width * 0.95,
    // height: Dimensions.get('window').height * 0.5,
  },
  label: {
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
  },
  note: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  modalSetting: {
    position: 'absolute',
    marginTop: 10,
    marginRight: 10,
    right: 10,
    alignSelf: 'flex-end',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#000014',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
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
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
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
    backgroundColor: '#fff',
  },
  quickPresetText: {
    fontWeight: 'bold',
    color: '#000',
  },
});
