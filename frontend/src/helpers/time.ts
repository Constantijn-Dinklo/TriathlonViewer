import { getRandomInt } from "./miscellaneous";

export interface Time {
    hour: number, 
    minute: number, 
    second: number
}

export function timeToSeconds(time: Time): number{
    return (time.hour * 3600 + time.minute * 60 + time.second) * 1000
}

export function secondsToTime(time: number): Time{
    const timeInSeconds = time / 1000;
    const hours = Math.floor(timeInSeconds / 3600)
    const minutes = Math.floor((timeInSeconds % 3600) / 60)
    const seconds = Math.floor(((timeInSeconds % 3600) % 60))

    return {
        hour: hours,
        minute: minutes,
        second: seconds
    }
}

export function generateRandomTime(lowestTime: Time, highestTime: Time): Time {
    const lowestTimeSeconds = timeToSeconds(lowestTime)
    const highestTimeSeconds = timeToSeconds(highestTime)

    const randomTime = getRandomInt(lowestTimeSeconds, highestTimeSeconds)
    return secondsToTime(randomTime)
}