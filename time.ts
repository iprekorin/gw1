export const getCityTime = (timezone: string) => {
  try {
    const now = new Date();
    
    const timeOptions: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    };
    
    const dateOptions: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    };

    const timeFormatter = new Intl.DateTimeFormat('en-US', timeOptions);
    const dateFormatter = new Intl.DateTimeFormat('en-US', dateOptions);

    return {
      time: timeFormatter.format(now),
      date: dateFormatter.format(now),
    };
  } catch (error) {
    return { time: '--:--:--', date: '---' };
  }
};
