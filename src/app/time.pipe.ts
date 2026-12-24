import { Pipe, PipeTransform } from '@angular/core';

/** After this many hours, days say more. */
const MOST_HOURS = 48;

/** Describes a time in words, such as "5m", "2h 10m" or "3d 4h". */
export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'less than a minute';
  const hours = Math.floor(minutes / 60);
  if (hours < 1) return `${minutes}m`;
  if (hours < MOST_HOURS) return `${hours}h ${minutes % 60}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/** Shows a number of seconds as a time: {{ 7800 | time }} gives 2h 10m. */
@Pipe({ name: 'time' })
export class TimePipe implements PipeTransform {
  transform(seconds: number): string {
    return formatTime(seconds);
  }
}
