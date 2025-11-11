import HomeStack from './rotues/homeStack';

import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import '@/global.css';

export default function App() {

  return (
      
    <GluestackUIProvider mode="dark">
      <HomeStack></HomeStack>
    </GluestackUIProvider>
  
  );
}