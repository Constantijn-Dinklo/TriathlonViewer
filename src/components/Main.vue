<script setup lang="ts">
  import MapContainer from './MapContainer.vue';
  import Timer from './Timer.vue';
  import ReadContainer from './ReadContainer.vue';
  import { computed, reactive, ref } from 'vue'
import { getRandomHexColor, getRandomInt, haversineDistance } from '../helpers/miscellaneous';

  interface Time {
    hour: number, 
    minute: number, 
    second: number
  }

  interface TimePoint {
    part: 'swim' | 'bike' | 'run'
    startTime: Time
    endTime: Time
    timeSeconds?: number
  }

  interface LineSegment {
    length: number,
    startPoint: { x: number, y: number},
    endPoint: {x: number, y: number},
    startPercentage: number,
    endPercentage: number,
  }

  interface Athlete {
    number: number,
    color: string,
    timePoints: TimePoint[]
    finalTime: Time
  }

  const courseInfo = reactive<{
    swim: {
      points: {x: number; y: number}[],
      lineSegments: LineSegment[],
    },
    bike: {
      points: {x: number; y: number}[],
      lineSegments: LineSegment[],
    },
    run: {
      points: {x: number; y: number}[],
      lineSegments: LineSegment[],
    },
  }>({
    swim: {
      points: [],
      lineSegments: [],
    },
    bike: {
      points: [],
      lineSegments: [],
    },
    run: {
      points: [],
      lineSegments: [],
    },
  })

  const athletes: Athlete[] = reactive([])

  let athletePoints = ref([{
    x: 0,
    y: 0,
    color: 'white'
  }])

  function timeToSeconds(time: Time): number{
    return (time.hour * 3600 + time.minute * 60 + time.second) * 1000
  }

  function secondsToTime(time: number): Time{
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

  const startTime: number = 0
  const endTime = computed(() => {
    const finalTimes = athletes.map(a => timeToSeconds(a.finalTime))
    return Math.max(...finalTimes)
  })

  function getPercentageAlongTimePoint(timePoint: TimePoint, time: number){
    const startTimeSeconds = timeToSeconds(timePoint.startTime);
    const endTimeSeconds = timeToSeconds(timePoint.endTime);

    const percentage = (time - startTimeSeconds) / (endTimeSeconds - startTimeSeconds)
    return percentage
  }

  function getCurrentTimePoint(athlete: Athlete, time: number){
    for(let i = 0; i < athlete.timePoints.length; ++i){
      const timePoint = athlete.timePoints[i];
      const endTimeSeconds = timeToSeconds(timePoint.endTime);
      if(time < endTimeSeconds){
        return timePoint
      }
    }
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

  function updateAthleteLocations(time: number) {
    athletePoints.value = athletes.map((athlete) => {
      const currentTimePoint = getCurrentTimePoint(athlete, time);
      if(!currentTimePoint){
        return {x: 0, y: 0, color: 'white'}
      }
      const percentageAlongTimePoint = getPercentageAlongTimePoint(currentTimePoint, time)

      let lineSegment;
      if(currentTimePoint.part == 'swim'){
        lineSegment = getLineSegment(courseInfo.swim.lineSegments, percentageAlongTimePoint)
      }
      if(currentTimePoint.part == 'bike'){
        lineSegment = getLineSegment(courseInfo.bike.lineSegments, percentageAlongTimePoint)
      }
      if(currentTimePoint.part == 'run'){
        lineSegment = getLineSegment(courseInfo.run.lineSegments, percentageAlongTimePoint)
      }

      if(!lineSegment){ return {x: 0, y: 0, color: 'white'}; }

      const percentageAlongLineSegment = getPercentageAlongLineSegment(lineSegment, percentageAlongTimePoint)

      const athletePoint = getPointAlongLineSegment(lineSegment, percentageAlongLineSegment);
      return {
        ...athletePoint,
        color: athlete.color
      }
    });
  }

  function updateCurrentTime(time: number) {
    updateAthleteLocations(time)
  }


  //-----------  Setup course functions  -----------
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
  
  async function updateSwimPoints(points: {x: number, y: number}[]){
    courseInfo.swim.points = points;

    const lineSegments = createLineSegments(points);
    courseInfo.swim.lineSegments = lineSegments
  }

  async function updateBikeoints(points: {x: number, y: number}[]) {
    courseInfo.bike.points = points;

    const lineSegments = createLineSegments(points);
    courseInfo.bike.lineSegments = lineSegments
  }

  async function updateRunPoints(points: {x: number, y: number}[]) {
    courseInfo.run.points = points;

    const lineSegments = createLineSegments(points);
    courseInfo.run.lineSegments = lineSegments
  }
  //-----------  Setup course functions  -----------


  //-----------  Generate Random Athlete functions -------
  function generateRandomTime(lowestTime: Time, highestTime: Time): Time {
    const lowestTimeSeconds = timeToSeconds(lowestTime)
    const highestTimeSeconds = timeToSeconds(highestTime)

    const randomTime = getRandomInt(lowestTimeSeconds, highestTimeSeconds)
    return secondsToTime(randomTime)
  }

  function generateAthletes(numberOfAthletes: number) {
    athletes.splice(0, athletes.length);
    for(let i = 0; i < numberOfAthletes; ++i){
      const swimTime = generateRandomTime({hour: 0, minute: 13, second: 0}, {hour: 0, minute: 35, second: 59})
      const bikeTime = generateRandomTime({hour: 1, minute: 0, second: 0}, { hour: 1, minute: 50, second: 59})
      const runTime = generateRandomTime({ hour: 0, minute: 35, second: 0}, {hour: 0, minute: 59, second: 59})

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
        finalTime: endTime
      }

      athletes.push(athlete)
    }
    console.log(athletes)
  }
  //-----------  Generate Random Athlete functions -------

  const numAthletesToGenerate = ref(300)

  function setup(){
    generateAthletes(300);
  }

  setup()
</script>

<template>
  <div class="main-container">
    <div class="athlete-info-container">
      <button @click="generateAthletes(numAthletesToGenerate)">Generate athletes</button>
      <input type="number" v-model="numAthletesToGenerate"></input>
      <div>
        <p>Current athletes:</p>
        <p>Number of athletes: {{ athletes.length }}</p>
      </div>
    </div>
    <div>
      <div>
          <ReadContainer @swim-points="updateSwimPoints" @bike-points="updateBikeoints" @run-points="updateRunPoints"/>
      </div>
      <div class="map-container">
          <MapContainer :swim-route-points="courseInfo.swim.points" :bike-route-points="courseInfo.bike.points" :run-route-points="courseInfo.run.points" :athlete-points="athletePoints" />
      </div>
      <Timer @elapsedTime="(emittedTime: any) => updateCurrentTime(emittedTime)" :start-time="startTime" :end-time="endTime"/>
    </div>
    <div>
      Athlete Rankings:
    </div>
  </div>

</template>

<style scoped>
.read-the-docs {
  color: #888;
}

.main-container {
  display: flex;
}

.athlete-info-container {
  padding: 10px;
}

.map-container {
  width: 600px;
  height: 600px;

  padding: 10px;
}
</style>



<!-- 
My times
{
    number: 1,
    color: getRandomHexColor(),
    timePoints: [{
      part: 'swim',
      startTime: {
        hour: 0,
        minute: 0,
        second: 0
      }, 
      endTime: {
        hour: 0,
        minute: 17,
        second: 57
      }
    }, {
      part: 'bike',
      startTime: {
        hour: 0,
        minute: 17,
        second: 57
      },
      endTime: {
        hour: 1,
        minute: 47,
        second: 37
      }
    }, {
      part: 'run',
      startTime: {
        hour: 1,
        minute: 47,
        second: 37
      },
      endTime: {
        hour: 2,
        minute: 37,
        second: 57
      }
    }],
    finalTime: {
      hour: 2,
      minute: 37,
      second: 57
    }
  } -->
