import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import { haversineDistance } from '../helpers/miscellaneous';

export interface LineSegment {
    length: number,
    startPoint: { x: number, y: number},
    endPoint: {x: number, y: number},
    startPercentage: number,
    endPercentage: number,
}

function getCoursePartLength(points: {x: number, y: number}[]): number {
    let totalLength = 0;
    for(let i = 0; i < points.length - 1; ++i){
      const startPoint = points[i];
      const endPoint = points[i+1];

      const length = haversineDistance(startPoint.x, startPoint.y, endPoint.x, endPoint.y)
      totalLength += length;
    }
    console.log(totalLength);
    return totalLength;
}

function createLineSegments(points: {x: number, y: number}[]): LineSegment[] {
    let lineSegments: LineSegment[] = [];
    for(let i = 0; i < points.length - 1; ++i){
      const startPoint = points[i];
      const endPoint = points[i+1];

      const length = haversineDistance(startPoint.x, startPoint.y, endPoint.x, endPoint.y)
      lineSegments.push({
        length,
        startPoint,
        endPoint,
        startPercentage: 0,
        endPercentage: 0
      });
    }

    const totalLength = lineSegments.reduce((total, lineSegment) => total + lineSegment.length, 0)
    
    let lengthElapsed = 0   
    lineSegments = lineSegments.map((lineSegment) => {
      let startPercentage = lengthElapsed / totalLength
      lengthElapsed = lengthElapsed + lineSegment.length
      let endPercentage = lengthElapsed / totalLength
      return {
        ...lineSegment,
        startPercentage,
        endPercentage
      }
    })

    return lineSegments;
}

export const useCourseStore = defineStore('course', () => {
    const swim = reactive<{
        points: {x: number, y: number}[],
        lineSegments: LineSegment[],
        length: number //in meters
    }>({
        points: [],
        lineSegments: [],
        length:  0
    })

    const bike = reactive<{
        points: {x: number, y: number}[],
        lineSegments: LineSegment[],
        length: number
    }>({
        points: [],
        lineSegments: [],
        length: 0
    })

    const run = reactive<{
        points: {x: number, y: number}[],
        lineSegments: LineSegment[],
        length: number
    }>({
        points: [],
        lineSegments: [],
        length: 0
    })

    const fullCourse = reactive<{
        percentageSwim: number,
        percentageBike: number,
        percentageRun: number
    }>({
        percentageSwim: 0,
        percentageBike: 0,
        percentageRun: 0
    })

    function setSwimCourse(points: {x: number, y: number}[]){
        swim.points = points;

        const lineSegments = createLineSegments(points);
        swim.lineSegments = lineSegments

        swim.length = getCoursePartLength(points);

        updateFullCourse();
    }

    function setBikeCourse(points: {x: number, y: number}[]){
        bike.points = points;

        const lineSegments = createLineSegments(points);
        bike.lineSegments = lineSegments

        bike.length = getCoursePartLength(points);
        updateFullCourse();
    }

    function setRunCourse(points: {x: number, y: number}[]){
        run.points = points;

        const lineSegments = createLineSegments(points);
        run.lineSegments = lineSegments

        run.length = getCoursePartLength(points);
        updateFullCourse();
    }

    function updateFullCourse(){
        const totalLength = swim.length + bike.length + run.length
        fullCourse.percentageSwim = swim.length / totalLength
        fullCourse.percentageBike = bike.length / totalLength
        fullCourse.percentageRun = run.length / totalLength

        console.log(fullCourse);
    }

    return { swim, bike, run, fullCourse, setSwimCourse, setBikeCourse, setRunCourse}
})