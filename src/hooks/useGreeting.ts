import { useMemo } from 'react';

export const useGreeting = (name: string = 'User') => {
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) {
      return `Good Morning, ${name}`;
    } else if (hour >= 12 && hour < 17) {
      return `Good Afternoon, ${name}`;
    } else if (hour >= 17 && hour < 21) {
      return `Good Evening, ${name}`;
    } else {
      return `Good Night, ${name}`;
    }
  }, [name]);

  return greeting;
};

