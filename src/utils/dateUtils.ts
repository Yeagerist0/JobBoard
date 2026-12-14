export const formatDistanceToNow = (date: Date): string => {
    const timestamp = date.getTime();
    if (Number.isNaN(timestamp)) {
      return 'unknown';
    }
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp) / 1000);
    
    // Less than a minute (or slightly ahead of client clock)
    if (diffInSeconds < 60) {
      return 'just now';
    }
    
    // Less than an hour
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
    }
    
    // Less than a day
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    }
    
    // Less than a week
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    }
    
    // Less than a month
    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) {
      return `${diffInWeeks} ${diffInWeeks === 1 ? 'week' : 'weeks'} ago`;
    }
    
    // Less than a year
    if (diffInDays < 365) {
      const diffInMonths = Math.max(1, Math.floor(diffInDays / 30));
      return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
    }
    
    // More than a year
    const diffInYears = Math.max(1, Math.floor(diffInDays / 365));
    return `${diffInYears} ${diffInYears === 1 ? 'year' : 'years'} ago`;
  };