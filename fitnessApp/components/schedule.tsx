import { StyleSheet, View } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

import GlobalCss from '../assets/css/style';

export default function Schedule({ waterIntake, goal }: any) {

    const timestamp = Date.now();
    const date = new Date(timestamp);
    const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <View style={GlobalCss.background}>

            <View style={{ alignItems: 'center', marginBottom: 20, margin: 10 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Daily Progress</Text>
                <Text style={{ color: 'gray', fontSize: 14, }}> {formattedDate} </Text>
            </View>

            <View style={{ justifyContent: 'center', alignItems: 'center', margin: 10, }}>
                
                <Box className="bg-primary-500 p-5">
                    <Text className="text-typography-0">{ goal }</Text>
                </Box>

                <Text style={{ margin: 10, fontSize: 13, color: 'rgba(0, 0, 0, 0.7)' }} >of {goal}ml goal</Text>

                <Text style={{ alignItems: 'center', justifyContent: 'center' }}> Drinked: {waterIntake} ml</Text>

                <Text style={{ alignItems: 'center', justifyContent: 'center' }}> {Math.floor(Math.min((waterIntake / goal) * 100, 100))}% compelete</Text>
            </View>
        </View>
    );
}