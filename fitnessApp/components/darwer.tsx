import {
    Drawer,
    DrawerBackdrop,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    DrawerCloseButton,
} from '@/components/ui/drawer';
import { Button, ButtonText, ButtonIcon } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon, CloseIcon, ArrowRightIcon, MenuIcon } from '@/components/ui/icon';
import { useState } from 'react';

export default function DrawerList({ setModalOpen, saveSetting, goal, cupSize, reminTime,
    modalOpen, activeTab, setActiveTab, navigation }: any) {
    const [showDrawer, setShowDrawer] = useState(false);

    const recordPageHandler = () => {
        navigation.navigate('Home');
        setShowDrawer(false);
    }
    const historyPageHandler = () => {
        navigation.navigate('History',
            {
                setModalOpen, saveSetting, goal, cupSize, reminTime,
                modalOpen, activeTab, setActiveTab, navigation
            }
        );
        setShowDrawer(false);
    }

    return (
        <>
            <Button
                onPress={() => {
                    setShowDrawer(true);
                }}
                variant='link'
                size='md'
                className='m-10'
            >
                <ButtonIcon as={MenuIcon} ></ButtonIcon>
            </Button>

            <Drawer
                isOpen={showDrawer}
                size="sm"
                anchor="left"
                onClose={() => {
                    setShowDrawer(false);
                }}
            >
                <DrawerBackdrop />
                <DrawerContent>
                    <DrawerHeader>
                        <Text size="lg">Menu</Text>
                        <DrawerCloseButton>
                            <Icon as={CloseIcon} />
                        </DrawerCloseButton>
                    </DrawerHeader>
                    <DrawerBody>

                        <Button onPress={recordPageHandler}
                            variant='link'
                            size='md'
                            className='mt-4 ml-4'
                        >
                            <ButtonText>Home</ButtonText>
                        </Button>

                        <Button onPress={historyPageHandler}
                            variant='link'
                            size='md'
                            className='mt-4 ml-4'
                        >
                            <ButtonText>History</ButtonText>
                        </Button>
                        
                    </DrawerBody>
                    <DrawerFooter>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
        </>
    );
}
