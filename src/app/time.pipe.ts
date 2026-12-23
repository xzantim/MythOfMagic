import { Pipe, PipeTransform } from '@angular/core';

/** Describes a time in words, such as "5m" or "2h 10m". */
export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

/** Shows a number of seconds as a time: {{ 7800 | time }} gives 2h 10m. */
@Pipe({ name: 'time' })
export class TimePipe implements PipeTransform {
  transform(seconds: number): string {
    return formatTime(seconds);
  }
}
