import React from 'react';
import { StyleSheet, Button, TextInput, View, Text } from 'react-native';
import { Formik } from 'formik';

export default function Submiter() {
    return (
        <View>
            <View style={styles.container}>
                <Formik
                    initialValues={{ cup: '', waterCC: '' }}
                    onSubmit={(value) => {
                        console.log(value)
                    }}
                >
                    {(props) => (
                        <View>
                            {/* How many cup */}
                            <TextInput
                                style={styles.textInput}
                                placeholder='How many cup you intake ?'
                                onChangeText={props.handleChange('cup')}
                                value={props.values.cup}
                            />

                            {/* How many CC */}
                            <TextInput
                                style={styles.textInput}
                                placeholder='How many cc you intake ?'
                                onChangeText={props.handleChange('waterCC')}
                                value={props.values.waterCC}
                            />
                            
                            {/* Submit */}
                            <Button
                                title='submit'
                                color='lightblue'
                                onPress={props.handleSubmit as any}
                            />
                        </View>
                    )
                    }
                </Formik>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 24
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        fontSize: 12,
        flexDirection: 'row',
    }
})
