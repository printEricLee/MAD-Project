import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useWater } from '@/contexts/water-context';
import { Droplet } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import Header from '../../components/header';
import SubRecord from '../../components/subRecord';
import WaterType from '../../components/waterType';


export default function Home() {
    const { waterIntake, goal, recordDate } = useWater();
    
    const percentage = Math.min(Math.round((waterIntake / goal) * 100), 100);
    
    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View>
                    <Header />
                </View>

                <View style={styles.progressCard}>
                    <View style={styles.progressHeader}>
                        <VStack>
                            <Text style={styles.dateText}>{formattedDate}</Text>
                            <Heading style={styles.progressTitle}>Daily Hydration</Heading>
                        </VStack>
                        <View style={styles.iconContainer}>
                            <View style={styles.iconCircle}>
                                <Icon as={Droplet} size={'xl'} color="#3b82f6" />
                            </View>
                        </View>
                    </View>

                    <View style={styles.waterDisplay}>
                        <View style={styles.waterInfo}>
                            <Text style={styles.waterValue}>{waterIntake}</Text>
                            <Text style={styles.waterUnit}>ml</Text>
                        </View>

                        <View style={styles.divider} />
                        
                        <View style={styles.goalInfo}>
                            <Text style={styles.goalLabel}>Goal</Text>
                            <Text style={styles.goalValue}>{goal} ml</Text>
                        </View>
                    </View>

                    <View style={styles.percentageContainer}>
                        <Text style={styles.percentageText}>{percentage}% Complete</Text>
                    </View>

                    <View style={styles.progressBarContainer}>
                        <View 
                            style={[
                                styles.progressBar,
                                { width: `${percentage}%` }
                            ]} 
                        />
                    </View>
                </View>

                <View style={styles.quickAddSection}>
                    <Heading style={styles.sectionTitle}>Quick Add</Heading>
                    <Text style={styles.sectionSubtitle}>Tap to add water</Text>
                    <WaterType />
                </View>

                <View style={styles.recordsSection}>
                    <HStack className="justify-between items-center" style={styles.titleRow}>
                        <Heading style={styles.sectionTitle}>Today's Log</Heading>
                        <Text style={styles.count}>{recordDate.length} entries</Text>
                    </HStack>
                    <Text style={styles.sectionSubtitle}>Your drinking history</Text>
                    <SubRecord />
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 30,
    },
    progressCard: {
        backgroundColor: '#f3f4f6',
        margin: 20,
        marginTop: 20,
        borderRadius: 20,
        padding: 24,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    dateText: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 6,
    },
    progressTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#dbeafe',
        borderWidth: 2,
        borderColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    waterDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 20,
        paddingHorizontal: 4,
    },
    waterInfo: {
        flex: 1,
        alignItems: 'flex-start',
    },
    waterValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'black',
    },
    waterUnit: {
        fontSize: 18,
        color: '#6b7280',
        marginTop: 4,
    },
    divider: {
        width: 1,
        height: 60,
        backgroundColor: '#e5e7eb',
        marginHorizontal: 16,
        flexShrink: 0,
    },
    goalInfo: {
        flex: 1,
        alignItems: 'flex-end',
        minWidth: 0,
    },
    goalLabel: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 8,
    },
    goalValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    percentageContainer: {
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 12,
    },
    percentageText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#3b82f6',
    },
    progressBarContainer: {
        height: 8,
        backgroundColor: '#e5e7eb',
        borderRadius: 4,
        marginTop: 8,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#3b82f6',
        borderRadius: 4,
    },
    quickAddSection: {
        marginHorizontal: 20,
        marginTop: 8,
    },
    recordsSection: {
        marginHorizontal: 20,
        marginTop: 24,
    },
    titleRow: {
        marginBottom: 4,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 16,
    },
    count: {
        fontSize: 14,
        color: '#6b7280',
    },
});