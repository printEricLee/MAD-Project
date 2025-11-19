import { useState } from "react";

interface recordType {
  id: number
  time: Date;
  quan: number;
}

export const useSetting = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Today');
  const [waterIntake, setWaterIntake] = useState<number>(0);
  const [goal, setGoal] = useState<number>(2000);
  const [cupSize, setCupSize] = useState<number>(250);
  const [reminTime, setReimTime] = useState<number>(60); //minute
  const [recordDate, setRecordDate] = useState<recordType[]>([]);

  const saveSetting = (values: any) => {
    setGoal(values.goal);
    setCupSize(values.cupSize);
    setReimTime(values.reminTime);
    setModalOpen(false);
    console.log("values: " + values)
    console.log("modeal state: " + modalOpen)
  }

  return {
    modalOpen, setModalOpen,
    activeTab, setActiveTab,
    waterIntake, setWaterIntake,
    goal, setGoal,
    cupSize, setCupSize,
    reminTime, setReimTime,
    recordDate, setRecordDate,
    saveSetting,
  };
};
