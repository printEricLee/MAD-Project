import { Dimensions, StyleSheet, Text, View } from 'react-native';
import GlobalCss from '../assets/css/style';

import { Center } from '@/components/ui/center';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';

import { useWater } from '@/contexts/water-context';

const { width, height } = Dimensions.get('window');
const size = Math.min(width * 0.2, height * 0.1);

export default function Schedule() {
    const timestamp = Date.now();
    const date = new Date(timestamp);
    const formattedDate = date.toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const {
        waterIntake,
        goal,
    } = useWater();

    return (
        <View style={[GlobalCss.background, styles.container]}>
            <View style={styles.header}>
                <Text style={styles.headerText}>Daily Progress</Text>
                <Text style={styles.dateText}>{formattedDate}</Text>
            </View>

            <View style={styles.sizeBoxtitle}>
                <Text style={styles.titleText}>{waterIntake}</Text>
            </View>

            <Center className={`w-[200px] h-[80px]`}>
                <Progress value={Math.floor(Math.min((waterIntake / goal) * 100, 100))}
                    size="lg" orientation="horizontal" className='bg-gray-400'>
                    <ProgressFilledTrack className='bg-blue-100' />
                </Progress>
                <View>
                    <Text style={styles.goalText}>You finished: {Math.floor(Math.min((waterIntake / goal) * 100, 100))}%</Text>
                    <Text style={styles.drinkText}>you dranked: {waterIntake} ml</Text>
                </View>
                {
                    Math.floor(Math.min((waterIntake / goal) * 100, 100)) < 100 ? (
                        <Text>Your have't finish</Text>
                    ) : (
                        <Text>Finished</Text>
                    )
                }
            </Center>
            
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
    },
    header: {
        alignItems: 'center',
        marginBottom: 20,
    },
    headerText: {
        fontWeight: 'bold',
        fontSize: 18,
    },
    dateText: {
        color: 'gray',
        fontSize: 14,
    },
    sizeBoxtitle: {
        width: size,
        height: size,
        backgroundColor: 'lightblue',
        borderRadius: size / 2,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    titleText: {
        textAlign: 'center',
    },
    infoContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        margin: 10,
    },
    goalText: {
        margin: 10,
        fontSize: 13,
        color: 'rgba(0, 0, 0, 0.7)',
    },
    drinkText: {
        textAlign: 'center',
    },
    completionText: {
        textAlign: 'center',
    },
});