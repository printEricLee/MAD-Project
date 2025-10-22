import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, LineChart } from 'recharts';
import { Calendar, TrendingUp, Droplets } from 'lucide-react';
import type { WaterLog, Settings } from '../App';

interface HistoryViewProps {
  waterLogs: WaterLog[];
  settings: Settings;
}

export function HistoryView({ waterLogs, settings }: HistoryViewProps) {
  // Get last 7 days of data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const chartData = last7Days.map(date => {
    const log = waterLogs.find(l => l.date === date);
    const dateObj = new Date(date);
    return {
      date: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      amount: log?.amount || 0,
      goal: settings.dailyGoal,
    };
  });

  // Calculate statistics
  const totalLogs = waterLogs.length;
  const last7DaysLogs = waterLogs.filter(log => last7Days.includes(log.date));
  const totalAmount = last7DaysLogs.reduce((sum, log) => sum + log.amount, 0);
  const averageDaily = last7DaysLogs.length > 0 ? totalAmount / 7 : 0;
  const goalsReached = last7DaysLogs.filter(log => log.amount >= settings.dailyGoal).length;
  const successRate = last7DaysLogs.length > 0 ? (goalsReached / 7) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>7-Day Average</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-blue-500" />
              <div>
                <div className="text-2xl">{Math.round(averageDaily)}</div>
                <div className="text-xs text-gray-500">ml per day</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Goals Reached</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <div>
                <div className="text-2xl">{goalsReached}/7</div>
                <div className="text-xs text-gray-500">days this week</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Success Rate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              <div>
                <div className="text-2xl">{Math.round(successRate)}%</div>
                <div className="text-xs text-gray-500">this week</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Last 7 Days</CardTitle>
          <CardDescription>Your daily water intake vs goal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => `${value}ml`}
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #ccc', borderRadius: '8px' }}
                />
                <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="goal" fill="#e5e7eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Intake</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-300 rounded"></div>
              <span className="text-sm text-gray-600">Goal</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent History */}
      {waterLogs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Days</CardTitle>
            <CardDescription>Your water intake history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...waterLogs]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 10)
                .map((log) => {
                  const percentage = (log.amount / settings.dailyGoal) * 100;
                  const dateObj = new Date(log.date);
                  const isGoalReached = log.amount >= settings.dailyGoal;
                  
                  return (
                    <div
                      key={log.date}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span>
                            {dateObj.toLocaleDateString('en-US', { 
                              weekday: 'short',
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                          <span className={isGoalReached ? 'text-green-600' : 'text-gray-600'}>
                            {log.amount}ml
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              isGoalReached ? 'bg-green-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          ></div>
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {log.entries.length} {log.entries.length === 1 ? 'entry' : 'entries'} • {Math.round(percentage)}% of goal
                        </div>
                      </div>
                      {isGoalReached && (
                        <div className="ml-4 text-2xl">✅</div>
                      )}
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {waterLogs.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Droplets className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No history yet. Start tracking your water intake!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
