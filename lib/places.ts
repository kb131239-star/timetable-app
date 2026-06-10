import { ActivityPlace } from "./types";

export const NAJU_ACTIVITIES: ActivityPlace[] = [
  // 야외/산책
  { name:"빛가람호수공원", type:"outdoor", rating:4.5, address:"호수로 77", placeId:"ChIJ5wAKvw0vcjURj5IXpW2EVUY", hours:"24시간", tags:["active","outdoor","relaxing"] },
  { name:"드들강 솔밭 유원지", type:"outdoor", rating:4.1, address:"남평읍 남석리", placeId:"ChIJ37UMBaUmcjURpX4uttrCCbI", hours:"24시간", tags:["active","outdoor","relaxing"] },
  { name:"영산강정원", type:"outdoor", rating:4.0, address:"영산동 757-1", placeId:"ChIJ8wSFKMYvcjUR9PfixyUHn3s", hours:"09:00–18:00 (토·일 휴무)", tags:["outdoor","relaxing"] },
  // 문화
  { name:"한국천연염색박물관", type:"culture", rating:4.1, address:"다시면 회진리 163", placeId:"ChIJdTmbonoycjURNURIO0yTiiE", hours:"09:00–18:00", tags:["indoor","culture","relaxing"] },
  { name:"나주배박물관", type:"culture", rating:3.9, address:"금천면 석전리 384-15", placeId:"ChIJ961xPE8vcjURpJYqz4Fhj7Y", hours:"무료 입장", tags:["indoor","culture","relaxing"] },
  // 랜드마크
  { name:"빛가람전망대", type:"landmark", rating:4.3, address:"호수로 77", placeId:"ChIJcarZV_IlcjURp4f5KhhKO98", hours:"09:00–22:00 (월 휴무)", tags:["outdoor","active","relaxing"] },
  // 카페
  { name:"카페파밀리에", type:"cafe", rating:4.3, address:"이창동 727-6", placeId:"ChIJQ_uqzgQucjUR80sgZBlJ1Mg", hours:"09:00–22:00", tags:["indoor","relaxing","cafe"] },
  { name:"39-17 마중 (한옥카페)", type:"cafe", rating:4.4, address:"향교길 42-16", placeId:"ChIJ2-4t4ZEucjURULy0ae3tb84", hours:"24시간", tags:["indoor","relaxing","cafe","culture"] },
  { name:"카페 이디엘", type:"cafe", rating:4.3, address:"사격장길 57", placeId:"ChIJM848OSUvcjURXhuIhVdTQKM", hours:"10:30–22:00", tags:["outdoor","relaxing","cafe"] },
]
