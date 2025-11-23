import { FontAwesome6 } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';


export default function Header() {

    return (
        <View>
            <View style={styles.topTitle} >
                <View style={{ flexDirection: 'row' }}>

                    <FontAwesome6
                        name="glass-water"
                        size={50}
                        color="black"
                    />

                    <View style={{ marginHorizontal: 20, }}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Hydration Tracker</Text>
                        <Text style={{ color: '#666' }}>Stay healthy, stay hydrated</Text>
                    </View>
                </View>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    topTitle: {
        flexDirection: 'row',
        marginTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        justifyContent: 'space-between'
    },
});