import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { getRandomHexColor } from '../helpers/miscellaneous';
import { generateRandomTime, secondsToTime, Time, timeToSeconds } from '../helpers/time';
import { LineSegment, useCourseStore } from './course';


interface TimePoint {
    part: 'swim' | 'bike' | 'run'
    startTime: Time
    endTime: Time
    timeSeconds?: number
}

export interface Athlete {
    number: number,
    color: string,
    timePoints: TimePoint[]
    finalTime: Time,
    currentTimePoint?: TimePoint
    percentageAlongCourse: number
}


function generateAthletes(numberOfAthletes: number): Athlete[]  {
    let athletes: Athlete[] = [];
    athletes.splice(0, athletes.length);
    for(let i = 0; i < numberOfAthletes; ++i){
      const swimTime = generateRandomTime({hour: 0, minute: 25, second: 0}, {hour: 1, minute: 0, second: 0})
      const bikeTime = generateRandomTime({hour: 2, minute: 15, second: 0}, {hour: 3, minute: 40, second: 0})
      const runTime = generateRandomTime({ hour: 1, minute: 15, second: 0}, {hour: 3, minute: 0, second: 0})

      const swimBikeTime = secondsToTime(timeToSeconds(swimTime) + timeToSeconds(bikeTime))
      const endTime = secondsToTime(timeToSeconds(swimBikeTime) + timeToSeconds(runTime))

      const athlete: Athlete = {
        number: i,
        color: getRandomHexColor(),
        timePoints: [{
          part: 'swim',
          startTime: {
            hour: 0,
            minute: 0,
            second: 0
          }, 
          endTime: swimTime
        }, {
          part: 'bike',
          startTime: swimTime,
          endTime: swimBikeTime
        }, {
          part: 'run',
          startTime: swimBikeTime,
          endTime: endTime
        }],
        finalTime: endTime,
        percentageAlongCourse: 0
      }

      athletes.push(athlete)
    }
    athletes.push({
        number: 1101,
        color: '#ff0000',
        timePoints: [{
            part: 'swim',
            startTime: {
            hour: 0,
            minute: 0,
            second: 0
            },
            endTime: {
            hour: 0,
            minute: 37,
            second: 21
            }
        }, {
            part: 'bike',
            startTime: {
            hour: 0,
            minute: 37,
            second: 21
            },
            endTime: {
            hour: 3,
            minute: 26,
            second: 3
            }
        }, {
            part: 'run',
            startTime: {
            hour: 3,
            minute: 26,
            second: 3
            },
            endTime: {
            hour: 5,
            minute: 20,
            second: 30
            }
        }],
        finalTime: {
          hour: 5,
          minute: 20,
          second: 30
        },
        percentageAlongCourse: 0
    })
    return athletes;
}

function getCurrentTimePoint(athlete: Athlete, time: number){
    if(athlete.currentTimePoint){
        const currentTimePointEndSeconds = timeToSeconds(athlete.currentTimePoint.endTime);
        if(time < currentTimePointEndSeconds){
            return athlete.currentTimePoint;
        }
    }
    for(let i = 0; i < athlete.timePoints.length; ++i){
        const timePoint = athlete.timePoints[i];
        const endTimeSeconds = timeToSeconds(timePoint.endTime);
        if(time < endTimeSeconds){
            athlete.currentTimePoint = timePoint;
            return timePoint
        }
    }
}

function getPercentageAlongTimePoint(timePoint: TimePoint, time: number){
    const startTimeSeconds = timeToSeconds(timePoint.startTime);
    const endTimeSeconds = timeToSeconds(timePoint.endTime);

    const percentage = (time - startTimeSeconds) / (endTimeSeconds - startTimeSeconds)
    return percentage
}

function getLineSegment(lineSegments: LineSegment[], percentageAlongPart: number){
    for(let i = 0; i < lineSegments.length; ++i){
        if(lineSegments[i].endPercentage >= percentageAlongPart){
            return lineSegments[i]
        }
    }
}

function getPercentageAlongLineSegment(lineSegment: LineSegment, percentageAlongPart: number) {
    return (percentageAlongPart - lineSegment.startPercentage) / (lineSegment.endPercentage - lineSegment.startPercentage)
}

function getPointAlongLineSegment(lineSegment: LineSegment, percentageAlongLineSegment: number) {
    const xPoint = (lineSegment.endPoint.x - lineSegment.startPoint.x) * percentageAlongLineSegment + lineSegment.startPoint.x
    const yPoint = (lineSegment.endPoint.y - lineSegment.startPoint.y) * percentageAlongLineSegment + lineSegment.startPoint.y

    return {
        x: xPoint,
        y: yPoint
    }
}

export const useAthleteStore = defineStore('athlete', () => {
    const athletes = reactive<Athlete[]>([])
    const athleteRanking = reactive<Athlete[]>([])

    const athletePoints = ref<{
        x: number,
        y: number,
        color: string,
        number: number,
    }[]>([])

    function generateRandomAthelete(numberOfAthletes: number){
        const generatedAthletes = generateAthletes(numberOfAthletes);
        athletes.push(...generatedAthletes);
        athleteRanking.push(...generatedAthletes);
    }

    function updateAthleteLocations(time: number) {
        const course = useCourseStore();

        athletePoints.value = athletes.map((athlete) => {
            const currentTimePoint = getCurrentTimePoint(athlete, time);
            if(!currentTimePoint){
                return {x: 0, y: 0, color: 'white', number: 0}
            }
            const percentageAlongTimePoint = getPercentageAlongTimePoint(currentTimePoint, time)

            let percentageAlongCourse: number = 0;
            let lineSegment;
            if(currentTimePoint.part == 'swim'){
                lineSegment = getLineSegment(course.swim.lineSegments, percentageAlongTimePoint)
                percentageAlongCourse += percentageAlongTimePoint * course.fullCourse.percentageSwim
            }
            if(currentTimePoint.part == 'bike'){
                lineSegment = getLineSegment(course.bike.lineSegments, percentageAlongTimePoint)
                percentageAlongCourse += course.fullCourse.percentageSwim
                percentageAlongCourse += percentageAlongTimePoint * course.fullCourse.percentageBike
            }
            if(currentTimePoint.part == 'run'){
                lineSegment = getLineSegment(course.run.lineSegments, percentageAlongTimePoint)
                percentageAlongCourse += course.fullCourse.percentageSwim
                percentageAlongCourse += course.fullCourse.percentageBike
                percentageAlongCourse += percentageAlongTimePoint * course.fullCourse.percentageRun
            }
            athlete.percentageAlongCourse = percentageAlongCourse

            if(!lineSegment){ return {x: 0, y: 0, color: 'white', number: 0}; }

            const percentageAlongLineSegment = getPercentageAlongLineSegment(lineSegment, percentageAlongTimePoint)

            const athletePoint = getPointAlongLineSegment(lineSegment, percentageAlongLineSegment);
            return {
                ...athletePoint,
                color: athlete.color,
                number: athlete.number
            }
        });

        athleteRanking.sort((a, b) => b.percentageAlongCourse - a.percentageAlongCourse);
    }

    return { athletes, athletePoints, athleteRanking, generateRandomAthelete, updateAthleteLocations}
})