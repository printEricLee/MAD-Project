import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Droplets, Plus, Minus } from 'lucide-react';
import type { WaterLog, Settings } from '../App';

interface WaterIntakeTrackerProps {
  todayLog: WaterLog;
  settings: Settings;
  onAddWater: (amount: number) => void;
}

export function WaterIntakeTracker({ todayLog, settings, onAddWater }: WaterIntakeTrackerProps) {
  const progress = (todayLog.amount / settings.dailyGoal) * 100;
  const remaining = Math.max(0, settings.dailyGoal - todayLog.amount);
  const cupsRemaining = Math.ceil(remaining / settings.cupSize);

  const quickAmounts = [
    { label: 'Small', amount: 150, icon: '🥤' },
    { label: 'Cup', amount: settings.cupSize, icon: '☕' },
    { label: 'Bottle', amount: 500, icon: '🍶' },
    { label: 'Large', amount: 750, icon: '🍾' },
  ];

  return (
    <div className="space-y-6">
      {/* Main Progress Card */}
      <Card className="border-2 border-blue-100 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>Daily Progress</CardTitle>
          <CardDescription>
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Water Amount Display */}
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-40 h-40 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 mb-4">
              <div className="text-center text-white">
                <div className="text-4xl">{todayLog.amount}</div>
                <div className="text-sm opacity-90">ml</div>
              </div>
            </div>
            <p className="text-gray-600">
              of {settings.dailyGoal}ml goal
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <Progress value={Math.min(progress, 100)} className="h-4" />
            <div className="flex justify-between text-sm text-gray-600">
              <span>{Math.round(progress)}% complete</span>
              <span>{remaining}ml remaining</span>
            </div>
          </div>

          {/* Status Message */}
          {progress >= 100 ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <p className="text-green-700">
                🎉 Great job! You've reached your daily goal!
              </p>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <p className="text-blue-700">
                💧 Keep going! About {cupsRemaining} more {cupsRemaining === 1 ? 'cup' : 'cups'} to go!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Add Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Add Water</CardTitle>
          <CardDescription>Quick add preset amounts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {quickAmounts.map((item) => (
              <Button
                key={item.label}
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                onClick={() => onAddWater(item.amount)}
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="text-sm">{item.label}</span>
                <span className="text-xs text-gray-500">{item.amount}ml</span>
              </Button>
            ))}
          </div>

          {/* Custom Amount */}
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-600 mb-3">Custom amount</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => onAddWater(50)}
                className="hover:bg-blue-50"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onAddWater(100)}
              >
                +100ml
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onAddWater(200)}
              >
                +200ml
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Log */}
      {todayLog.entries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Today's Log</CardTitle>
            <CardDescription>{todayLog.entries.length} entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {[...todayLog.entries].reverse().map((entry, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <span>{entry.time}</span>
                  </div>
                  <span className="text-blue-600">+{entry.amount}ml</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
