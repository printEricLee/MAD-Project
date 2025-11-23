// Inspiration from ai

import React, { createContext, ReactNode, useContext, useState } from 'react';

interface recordType {
  id: number;
  time: Date;
  quan: number;
}

interface WaterContextType {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  waterIntake: number;
  setWaterIntake: (intake: number | ((prev: number) => number)) => void;
  goal: number;
  setGoal: (goal: number) => void;
  cupSize: number;
  setCupSize: (size: number) => void;
  reminTime: number;
  setReimTime: (time: number) => void;
  recordDate: recordType[];
  setRecordDate: (records: recordType[] | ((prev: recordType[]) => recordType[])) => void;
  saveSetting: (setting: { goal: number; cupSize: number; reminTime: number }) => void;
  addWater: (values: number) => void;
  customAmounts: number[];
}

const WaterContext = createContext<WaterContextType | undefined>(undefined);

export function WaterProvider({ children }: { children: ReactNode }) {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [waterIntake, setWaterIntake] = useState<number>(0);
  const [goal, setGoal] = useState<number>(2000);
  const [cupSize, setCupSize] = useState<number>(250);
  const [reminTime, setReimTime] = useState<number>(60);
  const [recordDate, setRecordDate] = useState<recordType[]>([]);

  const saveSetting = (setting: { goal: number; cupSize: number; reminTime: number }) => {
    setGoal(setting.goal);
    setCupSize(setting.cupSize);
    setReimTime(setting.reminTime);
    setModalOpen(false);
  };

  const addWater = (values: number) => {
    setWaterIntake((currentIntake) => currentIntake + values);
    setRecordDate((currentRecordDate) => [
      {
        id: Math.random(),
        time: new Date(),
        quan: values,
      },
      ...currentRecordDate,
    ]);
  };

  const customAmounts = [50, 100, 200];

  return (
    <WaterContext.Provider
      value={{
        modalOpen,
        setModalOpen,
        waterIntake,
        setWaterIntake,
        goal,
        setGoal,
        cupSize,
        setCupSize,
        reminTime,
        setReimTime,
        recordDate,
        setRecordDate,
        saveSetting,
        addWater,
        customAmounts,
      }}
    >
      {children}
    </WaterContext.Provider>
  );
}

export function useWater() {
  const context = useContext(WaterContext);
  if (context === undefined) {
    throw new Error('useWater must be used within a WaterProvider');
  }
  return context;
}
