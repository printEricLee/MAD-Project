import {
    Menu,
    MenuItem,
    MenuItemLabel,
    MenuSeparator,
} from '@/components/ui/menu';
import { Button, ButtonText, ButtonIcon } from '@/components/ui/button';
import {
    Icon,
    SettingsIcon,
    HelpCircleIcon,
    MessageCircleIcon,
    MenuIcon,
    CalendarDaysIcon,
    GripVerticalIcon,
} from '@/components/ui/icon';
import { useState } from 'react';

export default function MenuList({ setModalOpen, saveSetting, modalOpen, goal, cupSize, reminTime, activeTab, setActiveTab, navigation }: any) {

    const [selected, setSelected] = useState(new Set([]));

    return (
        <Menu
            placement="bottom"
            disabledKeys={['Setting']}
            offset={5}
            trigger={({ ...triggerProps }) => {
                return (
          <Button {...triggerProps} size="sm" variant='link' >
            <ButtonIcon as={MenuIcon} color='black' />
          </Button>
                );
            }}
        >
            <MenuItem key="Settings" textValue="Settings" className="p-2" >
                <Icon as={SettingsIcon} size="sm" className="mr-2" />
                <MenuItemLabel size="sm">Detail Settings</MenuItemLabel>
            </MenuItem>

            <MenuItem key="Home" textValue="Home" className="p-2">
                <Icon as={GripVerticalIcon} size="sm" className="mr-2" />
                <MenuItemLabel size="sm">Home Page</MenuItemLabel>
            </MenuItem>

            <MenuItem key="History" textValue="History" className="p-2">
                <Icon as={CalendarDaysIcon} size="sm" className="mr-2" />
                <MenuItemLabel size="sm">History Page</MenuItemLabel>
            </MenuItem>
            
            <MenuSeparator />
        </Menu>
    );
}
