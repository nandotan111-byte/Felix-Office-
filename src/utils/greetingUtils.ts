export type TimePeriod = 'morning' | 'afternoon' | 'evening';

export interface TimeGreeting {
  period: TimePeriod;
  greetingText: string;
  emoji: string;
  headline: string;
}

export function getTimeBasedGreeting(name: string, date: Date = new Date()): TimeGreeting {
  const safeName = name.trim() || 'Felix';
  const hour = date.getHours();

  if (hour >= 5 && hour <= 11) {
    return {
      period: 'morning',
      greetingText: `Good Morning, ${safeName}!`,
      emoji: '☀️',
      headline: `Good Morning, ${safeName}! ☀️`,
    };
  }

  if (hour >= 12 && hour <= 17) {
    return {
      period: 'afternoon',
      greetingText: `Good Afternoon, ${safeName}!`,
      emoji: '🌤️',
      headline: `Good Afternoon, ${safeName}! 🌤️`,
    };
  }

  return {
    period: 'evening',
    greetingText: `Good Evening, ${safeName}!`,
    emoji: '🌙',
    headline: `Good Evening, ${safeName}! 🌙`,
  };
}

export function getSmartGreetingMessage(params: {
  name: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  date?: Date;
}): string {
  const { name, totalTasks, pendingTasks, overdueTasks, date = new Date() } = params;
  const safeName = name.trim() || 'Felix';
  const { period } = getTimeBasedGreeting(safeName, date);
  const periodLabel = `Good ${period}`;

  if (overdueTasks > 0) {
    const noun = overdueTasks === 1 ? 'task' : 'tasks';
    return `${periodLabel}, ${safeName}. You have ${overdueTasks} overdue ${noun} that need your attention. ⚠️`;
  }

  if (totalTasks > 0 && pendingTasks === 0) {
    return `Excellent work, ${safeName}! Everything is completed. 🎉`;
  }

  if (totalTasks === 0) {
    const endEmoji = period === 'morning' ? '☀️' : period === 'afternoon' ? '🌤️' : '🌙';
    return `${periodLabel}, ${safeName}! Your schedule is clear today. ${endEmoji}`;
  }

  if (pendingTasks >= 5) {
    return `${periodLabel}, ${safeName}! You have ${pendingTasks} tasks waiting today. Let's get started. 💪`;
  }

  const noun = pendingTasks === 1 ? 'task' : 'tasks';
  return `${periodLabel}, ${safeName}! You have ${pendingTasks} ${noun} remaining today.`;
}
