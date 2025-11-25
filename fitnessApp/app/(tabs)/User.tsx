import { useState } from 'react';

import HistoryScreen from "../screens/History";
import Profile from '../screens/Profile';
import SettingScreen from "../screens/Setting";

import { Box } from "@/components/ui/box";
import { useWater } from '@/contexts/water-context';


export default function User() {
    
    const [currentComponent, setCurrentComponent] = useState("Profile");
    
    const {
        modalOpen,
        setModalOpen,
        saveSetting,
        goal,
        cupSize,
        reminTime,
    } = useWater();

    return (
        <Box className="flex-1 p-8 bg-white">
            {
                currentComponent === "Profile"
                    ?
                    (
                        <Profile
                            setCurrentComponent={setCurrentComponent}
                            modalOpen={modalOpen}
                            saveSetting={saveSetting}
                            setModalOpen={setModalOpen}
                            goal={goal}
                            cupSize={cupSize}
                            reminTime={reminTime}
                        />
                    ) :
                    null}
            {
                currentComponent === "Setting" ? (
                    <SettingScreen
                        setCurrentComponent={setCurrentComponent}
                        setModalOpen={setModalOpen}
                        saveSetting={saveSetting}
                        goal={goal}
                        cupSize={cupSize}
                        reminTime={reminTime}
                    />
                )
                    :
                    null
            }
            {
                currentComponent === "History" ? (
                    <HistoryScreen
                        setCurrentComponent={setCurrentComponent}
                        setModalOpen={setModalOpen}
                        saveSetting={saveSetting}
                        goal={goal}
                        cupSize={cupSize}
                        reminTime={reminTime}
                    />
                )
                    :
                    null
            }
        </Box>
    );
}
