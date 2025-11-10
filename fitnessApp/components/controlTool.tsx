import { useState } from "react";

interface recordType {
  id: number
  time: Date;
  quan: number;
}

export const useSetting = () => {
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState('Today');
  const [waterIntake, setWaterIntake] = useState<number>(0);
  const [goal, setGoal] = useState<number>(2000);
  const [cupSize, setCupSize] = useState<number>(250);
  const [reminTime, setReimTime] = useState<number>(60); //minute
  const [recordDate, setRecordDate] = useState<recordType[]>([]);
  return {
    modalOpen, setModalOpen,
    activeTab, setActiveTab,
    waterIntake, setWaterIntake,
    goal, setGoal,
    cupSize, setCupSize,
    reminTime, setReimTime,
    recordDate, setRecordDate
  };
};

export const saveSetting = (setting: any) => {
    const useSetting = () => {
      setGoal(setting.goal);
      setCupSize(setting.cupSize);
      setReimTime(setting.reminTime);
      setModalOpen(false)
    }
  }
