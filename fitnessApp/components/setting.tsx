import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/text';
import { Formik } from 'formik';
import { Dimensions } from 'react-native';
import { Entypo } from '@expo/vector-icons';
<<<<<<< HEAD
import { Input, InputField } from '@/components/ui/input';
import { Button, ButtonIcon } from '@/components/ui/button';
import { CloseIcon, SettingsIcon } from '@/components/ui/icon';
import { Box } from '@/components/ui/box';
=======
import { useSetting } from './controlTool';
>>>>>>> parent of b914d02 (latest)

export default function Setting({ setModalOpen, saveSetting, goal, cupSize, reminTime }: any) {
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

              <Button
                variant="link"
                action="primary"
                onPress={() => setModalOpen(false)}
                className='flex justify-end mr-4'
              >
                <ButtonIcon as={CloseIcon} color='black' />
              </Button>


              <Text size='3xl' bold style={{ color: 'black' }} >Settings</Text>
              <Text size='xs' className='mt-4' style={{ color: 'gray' }} >Customize your hydration tracking preferences</Text>

              {/* Daily Goal */}
              <Text size='xl' bold style={{ color: 'black' }} >Daily Goal (ml)</Text>

              <Input className='m-2'>
                <InputField type="text" keyboardType="numeric"
                  onChangeText={props.handleChange('goal')}
                  value={String(props.values.goal)}
                  style={{ color: 'black' }}
                />
              </Input>

              <Text size='xs' className='mt-4' style={{ color: 'gray' }} >Recommended: 2000-3000ml (8-12 cups)</Text>

              {/* Default Cup Size */}
              <Text size='xl' bold style={{ color: 'black' }} >Default Cup Size (ml)</Text>

              <Input className='m-2'>
                <InputField type="text" keyboardType="numeric"
                  onChangeText={props.handleChange('cupSize')}
                  value={String(props.values.cupSize)}
                  style={{ color: 'black' }}
                />
              </Input>

              <Text size='xs' className='mt-4' style={{ color: 'gray' }} >Standard cup is 250ml (8 oz)</Text>

              {/* Reminder Interval */}
              <Text size='xl' bold style={{ color: 'black' }} >Reminder Interval (minutes)</Text>

              <Input className='m-2'>
                <InputField type="text" keyboardType="numeric"
                  onChangeText={props.handleChange('reminTime')}
                  value={String(props.values.reminTime)}
                  style={{ color: 'black' }}
                />
              </Input>

              <Text size='xs' className='mt-4' style={{ color: 'gray' }} >How often to remind you to drink water</Text>

              {/* Quick Presets */}
              <Text size='xl' bold style={{ color: 'black' }} >Quick Presets</Text>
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
