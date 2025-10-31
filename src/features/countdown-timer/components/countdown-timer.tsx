import { useState, useEffect, useRef, useMemo } from 'react'
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Clock,
  Settings,
  Plus,
  Minus
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function CountdownTimer() {
  // Timer mode: 'countdown' or 'stopwatch'
  const [timerMode, setTimerMode] = useState<'countdown' | 'stopwatch'>('countdown')
  
  // Countdown state
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60) // 25 minutes in seconds
  const [originalTime, setOriginalTime] = useState<number>(25 * 60) // Store original time
  const [selectedPreset, setSelectedPreset] = useState<string>('pomodoro')
  
  // Stopwatch state
  const [stopwatchTime, setStopwatchTime] = useState<number>(0)
  
  // Shared running state
  const [isRunning, setIsRunning] = useState<boolean>(false)
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  
  // Preset times (in minutes)
  const presets = [
    { id: 'quick', label: 'Quick', minutes: 5 },
    { id: 'pomodoro', label: 'Pomodoro', minutes: 25 },
    { id: 'long', label: 'Long Focus', minutes: 50 },
    { id: 'custom', label: 'Custom', minutes: 10 },
  ]

  // Handle timer logic (countdown or stopwatch)
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (isRunning) {
      if (timerMode === 'countdown') {
        // Countdown mode: decrease timer
        intervalRef.current = setInterval(() => {
          setTimeLeft(prev => {
            if (prev <= 1) {
              clearInterval(intervalRef.current as NodeJS.Timeout);
              setIsRunning(false);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        // Stopwatch mode: increase timer
        intervalRef.current = setInterval(() => {
          setStopwatchTime(prev => prev + 1);
        }, 1000);
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, timerMode]);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Start/pause toggle
  const toggleTimer = () => {
    setIsRunning(!isRunning)
  }

  // Reset timer
  const resetTimer = () => {
    setIsRunning(false)
    if (timerMode === 'countdown') {
      setTimeLeft(originalTime)
    } else {
      setStopwatchTime(0)
    }
  }

  // Set custom time
  const setCustomTime = (minutes: number) => {
    const seconds = minutes * 60
    setTimeLeft(seconds)
    setOriginalTime(seconds)
    setIsRunning(false)
    setSelectedPreset(minutes === 5 ? 'quick' : 
                     minutes === 25 ? 'pomodoro' : 
                     minutes === 50 ? 'long' : 'custom')
  }

  // Adjust time manually (only for countdown mode)
  const adjustTime = (minutes: number) => {
    if (timerMode === 'countdown') {
      const newTime = timeLeft + (minutes * 60)
      if (newTime > 0) {
        setTimeLeft(newTime)
        setOriginalTime(newTime) // Update original time when manually adjusted
        setIsRunning(false)
        setSelectedPreset('custom')
      }
    }
  }

  // Handle preset selection (only for countdown mode)
  const handlePresetChange = (value: string) => {
    if (timerMode === 'countdown') {
      setSelectedPreset(value)
      const preset = presets.find(p => p.id === value)
      if (preset && preset.id !== 'custom') {
        setCustomTime(preset.minutes)
      }
    }
  }

  // Calculate progress percentage based on mode
  const progress = useMemo(() => {
    if (timerMode === 'countdown' && originalTime > 0) {
      return ((originalTime - timeLeft) / originalTime) * 100;
    }
    return 0;
  }, [timerMode, originalTime, timeLeft]);

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="overflow-hidden">
          <CardHeader className="text-center pb-2">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl">
              <Clock className="h-6 w-6" />
              Timer & Countdown
            </CardTitle>
            <p className="text-muted-foreground">Countdown or stopwatch for your tasks</p>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Mode Selection */}
            <div className="flex justify-center mb-6">
              <div className="inline-flex rounded-md bg-muted p-1">
                <button
                  className={`px-4 py-2 text-sm font-medium rounded-md ${
                    timerMode === 'countdown'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground'
                  }`}
                  onClick={() => {
                    setTimerMode('countdown');
                    setIsRunning(false);
                  }}
                >
                  Countdown (倒计时)
                </button>
                <button
                  className={`px-4 py-2 text-sm font-medium rounded-md ${
                    timerMode === 'stopwatch'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground'
                  }`}
                  onClick={() => {
                    setTimerMode('stopwatch');
                    setIsRunning(false);
                    setStopwatchTime(0);
                  }}
                >
                  Stopwatch (计时器)
                </button>
              </div>
            </div>

            {/* Timer Display */}
            <div className="flex flex-col items-center mb-8">
              <div className="relative w-64 h-64 mb-6">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-5xl font-bold font-mono">
                    {useMemo(() => 
                      timerMode === 'countdown' ? formatTime(timeLeft) : formatTime(stopwatchTime), 
                      [timerMode, timeLeft, stopwatchTime]
                    )}
                  </div>
                </div>
                
                {/* Circular progress bar - only for countdown mode */}
                {timerMode === 'countdown' && (
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    {/* Background circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="hsl(var(--muted))"
                      strokeWidth="8"
                    />
                    {/* Progress circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="hsl(var(--primary))"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray="283" // circumference = 2 * π * r (with r=45)
                      strokeDashoffset={283 - (283 * progress) / 100}
                      transform="rotate(-90 50 50)"
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                )}
              </div>
              
              {/* Timer Controls */}
              <div className="flex items-center gap-3">
                <Button
                  onClick={toggleTimer}
                  size="lg"
                  className="rounded-full w-14 h-14 p-0"
                >
                  {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </Button>
                <Button
                  onClick={resetTimer}
                  variant="secondary"
                  size="lg"
                  className="rounded-full w-14 h-14 p-0"
                >
                  <RotateCcw className="h-6 w-6" />
                </Button>
              </div>
            </div>

            {/* Countdown Controls (only show in countdown mode) */}
            {timerMode === 'countdown' && (
              <>
                {/* Preset Selection */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium">Preset Timers</h3>
                    <Badge variant="outline">{selectedPreset}</Badge>
                  </div>
                  <Select value={selectedPreset} onValueChange={handlePresetChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a preset" />
                    </SelectTrigger>
                    <SelectContent>
                      {presets.map(preset => (
                        <SelectItem key={preset.id} value={preset.id}>
                          {preset.label} ({preset.minutes} min)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom Time Controls */}
                <div className="mb-6">
                  <h3 className="font-medium mb-3">Custom Time</h3>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => adjustTime(-1)}
                      disabled={timeLeft <= 60} // Prevent negative time
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <div className="flex-1 text-center">
                      <span className="text-lg font-medium">
                        {Math.ceil(timeLeft / 60)} minutes
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => adjustTime(1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* Timer Status */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${isRunning ? 'bg-green-500 animate-pulse dark:bg-green-400' : 'bg-muted'}`}></div>
                <span>{isRunning ? 'Running' : 'Paused'}</span>
              </div>
              {timerMode === 'countdown' && (
                <div>
                  Progress: {useMemo(() => Math.round(progress), [progress])}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Saved Timers Section - Future Enhancement */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Saved Timers</h2>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Manage
            </Button>
          </div>
          <Card>
            <CardContent className="p-4">
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No saved timers yet</p>
                <p className="text-sm mt-1">Save your favorite countdown times for quick access</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}