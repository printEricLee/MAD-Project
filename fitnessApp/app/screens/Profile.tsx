import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Icon } from "@/components/ui/icon";
import { Link, LinkText } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Blinds, ChevronRight, HeadsetIcon, MessageCircleQuestionIcon, Settings, Tablets, User } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
    Avatar,
    AvatarFallbackText,
    AvatarImage
} from "@/components/ui/avatar";

import SettingScreen from "./Setting";

export default function ProfileScreen({ setCurrentComponent, modalOpen, saveSetting, setModalOpen, goal, cupSize, reminTime }: any) {

    return (
        <ScrollView>

            <Modal visible={modalOpen} animationType='fade' transparent={true} >
                <View>
                    <SettingScreen saveSetting={saveSetting} setModalOpen={setModalOpen}
                        goal={goal} cupSize={cupSize} reminTime={reminTime} />
                </View>
            </Modal>

            <VStack className="px-5 py-4 flex-1" space="lg">
                <Heading className="mb-1">Profile</Heading>

                <HStack className="justify-between items-center">
                    <HStack space="md">

                        <Avatar className="bg-primary-500">
                            <AvatarFallbackText>Lovely Cat</AvatarFallbackText>
                            <AvatarImage source={require('../../assets/images/profileImage.png')} />
                        </Avatar>

                        <VStack>
                            <Text>Lovely Cat</Text>
                            <Link>
                                <LinkText size="sm" className="text-typography-500 no-underline hover:text-typography-500 active:text-typography-500">
                                    Show Profile
                                </LinkText>
                            </Link>
                        </VStack>
                    </HStack>
                    <Pressable>
                        <Icon as={ChevronRight} />
                    </Pressable>
                </HStack>

                <Divider className='my-2' />

                <VStack space="lg">
                    <Pressable onPress={() => {setCurrentComponent("History")}}>
                        <HStack className="justify-between">
                            <HStack space="md">
                                <Icon as={User} />
                                <Text>History</Text>
                            </HStack>
                            <Icon as={ChevronRight} />
                        </HStack>
                    </Pressable>
                    
                    <Pressable onPress={() => {setCurrentComponent("Setting"); setModalOpen(true)}}>
                        <HStack className="justify-between">

                            <HStack space="md">
                                <Icon as={Settings} />
                                <Text>Goal Setting</Text>
                            </HStack>
                            
                                <Icon as={ChevronRight} />
                        </HStack>
                    </Pressable>

                </VStack>

                <Divider className='my-2' />

                <VStack space="lg">
                    <Heading className="mb-1">Privacy Policy</Heading>
                    <HStack className="justify-between">
                        <HStack space="md">
                            <Icon as={Blinds} />
                            <Text>Terms and Conditions</Text>
                        </HStack>
                        <Pressable>
                            <Icon as={ChevronRight} />
                        </Pressable>
                    </HStack>

                    <HStack className="justify-between">
                        <HStack space="md">
                            <Icon as={Tablets} />
                            <Text>Terms of Services</Text>
                        </HStack>
                        <Pressable>
                            <Icon as={ChevronRight} />
                        </Pressable>
                    </HStack>
                </VStack>

                <Divider className='my-2' />

                <VStack space="lg">
                    <Heading className="mb-1">Support</Heading>
                    <HStack className="justify-between">
                        <HStack space="md">
                            <Icon as={MessageCircleQuestionIcon} />
                            <Text>Get Help</Text>
                        </HStack>
                        <Pressable>
                            <Icon as={ChevronRight} />
                        </Pressable>
                    </HStack>

                    <HStack className="justify-between">
                        <HStack space="md">
                            <Icon as={HeadsetIcon} />
                            <Text>Contact Support</Text>
                        </HStack>
                        <Pressable>
                            <Icon as={ChevronRight} />
                        </Pressable>
                    </HStack>
                </VStack>
            </VStack>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
    },
})