// December 2026 preview. Counts are illustrative and unrelated to user progress.
export type Quest = {
  id: string;
  title: string;
  area: string;
  region: string;
  level: "Easy" | "Moderate" | "Challenge";
  type: "Local" | "Tourist" | "Season";
  date: string;
  description: string;
  proof: string;
  likes: number;
  tags: string;
  official: string;
  photo: number | string;
  slug?: string;
  city?: string;
  point?: [number, number];
  radiusM?: number;
  period?: { start: string; end: string };
  memberCount?: number;
  capacity?: number | null;
  author?: { id: number; name: string | null; bio: string | null } | null;
};
export const quests: Quest[] = [
  {
    id: "lights",
    title: "Christmas Lights Trail",
    area: "Perth",
    region: "WA",
    level: "Easy",
    type: "Season",
    date: "Nov 27 – Dec 27",
    description:
      "Follow the 1.6 km Merry Mile in Perth and choose a light installation for a summer Christmas postcard.",
    proof: "Photograph your favourite lights with the street in view.",
    likes: 76,
    tags: "퍼스의 여름밤 조명 산책 초급 시즌 퍼스",
    official: "https://www.visitperth.com/christmas-lights-trail/",
    photo: require("@/assets/images/december/lights.jpg"),
  },
  {
    id: "harbour",
    title: "Sydney Harbour Sails",
    area: "Sydney",
    region: "NSW",
    level: "Easy",
    type: "Season",
    date: "Dec 26 · 1 pm",
    description:
      "Watch the Sydney Hobart fleet set off from a harbour lookout near Rose Bay at 1 pm local time.",
    proof: "Frame the harbour and several sails in one photo.",
    likes: 74,
    tags: "시드니항에 돛이 펼쳐지는 순간 초급 시즌 시드니",
    official:
      "https://www.rolexsydneyhobart.com/spectators/how-to-follow-the-start",
    photo: require("@/assets/images/december/harbour.jpg"),
  },
  {
    id: "taste",
    title: "Taste of Summer",
    area: "Hobart",
    region: "TAS",
    level: "Moderate",
    type: "Season",
    date: "Dec 27 – Jan 3",
    description:
      "Visit Princes Wharf No. 1 during the daytime festival and try a dish made with Tasmanian ingredients.",
    proof: "Capture the festival sign or a dish with the wharf in view.",
    likes: 72,
    tags: "호바트 여름 축제에서 지역 음식 맛보기 중급 시즌 호바트 태즈메이니아",
    official: "https://www.tasteofsummer.com.au/faqs",
    photo: require("@/assets/images/december/taste.jpg"),
  },
  {
    id: "bondi",
    title: "Bondi to Coogee",
    area: "Sydney",
    region: "NSW",
    level: "Moderate",
    type: "Tourist",
    date: "Dec 1 – Dec 31",
    description:
      "Walk 6 km south from Bondi and compare the colour of the water at each beach.",
    proof: "Photograph the coastal path and beach at Coogee.",
    likes: 70,
    tags: "본다이에서 쿠지까지 해변 잇기 중급 관광객 중급 시드니",
    official:
      "https://www.sydney.com/things-to-do/nature-and-parks/walks/bondi-to-coogee-coastal-walk",
    photo: require("@/assets/images/december/bondi.jpg"),
  },
  {
    id: "manly",
    title: "Spit to Manly",
    area: "Sydney",
    region: "NSW",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Follow the 10 km coastal track from Spit Bridge to Manly Wharf through wooded bays.",
    proof: "Capture the harbour from Manly Wharf.",
    likes: 68,
    tags: "스핏 브리지에서 맨리까지 걷기 도전 도전 시드니",
    official:
      "https://www.nationalparks.nsw.gov.au/things-to-do/walking-tracks/manly-scenic-walkway",
    photo: require("@/assets/images/december/manly.jpg"),
  },
  {
    id: "brighton",
    title: "Brighton Colour Match",
    area: "Melbourne",
    region: "VIC",
    level: "Easy",
    type: "Tourist",
    date: "Dec 1 – Dec 31",
    description:
      "Find a bathing box at Dendy Street Beach that matches something you are wearing.",
    proof: "Frame your item and the matching box from the beach.",
    likes: 66,
    tags: "내 옷과 같은 색의 비치 박스 찾기 초급 관광객 초급 멜버른",
    official:
      "https://www.visitmelbourne.com/regions/melbourne/see-and-do/history-and-heritage/heritage-buildings/vv-brighton-bathing-boxes",
    photo: require("@/assets/images/december/brighton.jpg"),
  },
  {
    id: "hosier",
    title: "Laneway Colour Hunt",
    area: "Melbourne",
    region: "VIC",
    level: "Moderate",
    type: "Local",
    date: "Dec 1 – Dec 31",
    description:
      "Pick a colour together and look for it on Hosier Lane and AC/DC Lane.",
    proof: "Show your chosen colour in a mural and its laneway.",
    likes: 64,
    tags: "두 골목에서 같은 색 벽화 찾기 중급 현지인 중급 멜버른",
    official:
      "https://whatson.melbourne.vic.gov.au/things-to-do/walks/street-art",
    photo: require("@/assets/images/december/hosier.jpg"),
  },
  {
    id: "yarra",
    title: "Yarra City Loop",
    area: "Melbourne",
    region: "VIC",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Ride the 29 km Capital City Trail from Southbank along the river and back.",
    proof: "Photograph your bike by the river back at Southbank.",
    likes: 62,
    tags: "야라강에서 출발하는 도심 자전거 일주 도전  멜버른",
    official:
      "https://www.visitvictoria.com/regions/melbourne/see-and-do/outdoor-and-adventure/cycling/vv-capital-city-trail",
    photo: require("@/assets/images/december/yarra.jpg"),
  },
  {
    id: "brisbane",
    title: "Hello Brisbane!",
    area: "Brisbane",
    region: "QLD",
    level: "Easy",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Choose your favourite patterned letter on the BRISBANE sign at South Bank.",
    proof: "Capture the letter against the skyline.",
    likes: 60,
    tags: "브리즈번의 첫 글자 고르기 초급 초급 브리즈번",
    official:
      "https://visit.brisbane.qld.au/things-to-do/inner-city/history-and-heritage/brisbane-sign-1c9e",
    photo: require("@/assets/images/december/brisbane.jpg"),
  },
  {
    id: "newfarm",
    title: "Ferry Picnic",
    area: "Brisbane",
    region: "QLD",
    level: "Moderate",
    type: "Local",
    date: "Dec 1 – Dec 31",
    description:
      "Take the ferry to New Farm Park and introduce a favourite summer snack.",
    proof: "Photograph your snack with the river behind it.",
    likes: 58,
    tags: "페리 타고 뉴팜 파크 피크닉 중급 현지인 중급 브리즈번",
    official:
      "https://www.brisbane.qld.gov.au/parks-and-recreation/parks-and-greenspaces/find-park-facilities-and-locations/new-farm-park",
    photo: require("@/assets/images/december/newfarm.jpg"),
  },
  {
    id: "coottha",
    title: "Mt Coot-tha Lookout",
    area: "Brisbane",
    region: "QLD",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Link the Summit and Mahogany trails for a 4.5 km forest walk.",
    proof: "Capture the Brisbane skyline from the lookout.",
    likes: 56,
    tags: "쿠사산 숲길로 전망대 오르기 도전  브리즈번",
    official:
      "https://www.brisbane.qld.gov.au/libraries-venues-and-facilities/malls-and-precincts/mt-coot-tha-precinct/mt-coot-tha-walking-tracks-and-bike-trails",
    photo: require("@/assets/images/december/coottha.jpg"),
  },
  {
    id: "kings",
    title: "Kings Park Leaf Hunt",
    area: "Perth",
    region: "WA",
    level: "Moderate",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Look for three different leaf shapes in the Western Australian Botanic Garden.",
    proof: "Capture one unusual leaf beside its plant label.",
    likes: 54,
    tags: "킹스 파크에서 서호주 식물 도감 만들기 중급  퍼스",
    official:
      "https://www.bgpa.wa.gov.au/kings-park/precinct/western-australian-botanic-garden",
    photo: require("@/assets/images/december/kings.jpg"),
  },
  {
    id: "rottnest",
    title: "Rottnest by Bike",
    area: "Rottnest Island",
    region: "WA",
    level: "Challenge",
    type: "Tourist",
    date: "Dec 1 – Dec 31",
    description:
      "Take the 10 km island cycling loop past Parker Point towards Wadjemup Lighthouse.",
    proof: "Stop and photograph your bike with the lighthouse.",
    likes: 52,
    tags: "로트네스트섬의 바다와 등대 잇기 도전 관광객 도전 퍼스",
    official:
      "https://www.rottnestisland.com/visit/guides-tips/cycle-your-way-around-the-island",
    photo: require("@/assets/images/december/rottnest.jpg"),
  },
  {
    id: "market",
    title: "Summer Fruit Market",
    area: "Adelaide",
    region: "SA",
    level: "Easy",
    type: "Local",
    date: "Dec 21–24 & 29–31",
    description:
      "Pick a summer fruit to share at Adelaide Central Market. Closed Dec 25–28.",
    proof: "Photograph your fruit beside the market sign.",
    likes: 50,
    tags: "애들레이드에서 여름 과일 고르기 초급 현지인 애들레이드",
    official: "https://adelaidecentralmarket.com.au/whats-in-season/",
    photo: require("@/assets/images/december/market.jpg"),
  },
  {
    id: "glenelg",
    title: "Glenelg Sunset",
    area: "Adelaide",
    region: "SA",
    level: "Moderate",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Walk along Glenelg Beach as the sky changes colour over the jetty.",
    proof: "Frame the jetty against the evening sky.",
    likes: 48,
    tags: "글레넬그 해변에서 노을 색 찾기 중급  애들레이드",
    official: "https://southaustralia.com/guides/best-beaches-in-adelaide",
    photo: require("@/assets/images/december/glenelg.jpg"),
  },
  {
    id: "lofty",
    title: "Mount Lofty Summit",
    area: "Adelaide",
    region: "SA",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Climb from Waterfall Gully to the summit on the 4.5 km one-way forest trail.",
    proof: "Photograph the summit sign or the view over Adelaide.",
    likes: 46,
    tags: "워터폴 걸리에서 로프티산 오르기 도전  애들레이드",
    official: "https://www.parks.sa.gov.au/parks/waterfall-gully",
    photo: require("@/assets/images/december/lofty.jpg"),
  },
  {
    id: "salamanca",
    title: "Salamanca Finds",
    area: "Hobart",
    region: "TAS",
    level: "Easy",
    type: "Season",
    date: "Dec 26",
    description:
      "Explore the last Saturday market of December from 8:30 am to 3 pm and find a local craft.",
    proof: "Photograph the entrance or ask before photographing a craft.",
    likes: 44,
    tags: "살라망카에서 태즈메이니아 공예품 찾기 초급  호바트 태즈메이니아",
    official: "https://www.salamancamarket.com.au/About-us",
    photo: require("@/assets/images/december/salamanca.jpg"),
  },
  {
    id: "wineglass",
    title: "Wineglass Bay Walk",
    area: "Freycinet",
    region: "TAS",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Follow the stairs from the lookout to the white sand of Wineglass Bay on this 6 km return walk.",
    proof: "Frame the mountains and sand from the beach.",
    likes: 42,
    tags: "와인글라스 베이 전망대에서 해변까지 도전 도전 호바트 태즈메이니아",
    official:
      "https://parks.tas.gov.au/explore-our-parks/freycinet-national-park/wineglass-bay",
    photo: require("@/assets/images/december/wineglass.webp"),
  },
  {
    id: "rfds",
    title: "Flying Doctors",
    area: "Darwin",
    region: "NT",
    level: "Easy",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Explore the retired medical aircraft at the RFDS facility on Stokes Hill Wharf. Closed Dec 25.",
    proof: "Capture the RFDS sign at the entrance.",
    likes: 40,
    tags: "다윈에서 하늘을 나는 응급실 탐방 초급 초급 다윈",
    official: "https://www.rfdsdarwin.com.au/rfds-experience",
    photo: require("@/assets/images/december/rfds.jpg"),
  },
  {
    id: "garden",
    title: "Tropical Patterns",
    area: "Darwin",
    region: "NT",
    level: "Moderate",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Look for unusual leaf veins in the plant house at George Brown Darwin Botanic Gardens.",
    proof: "Take a close-up of your chosen leaf pattern.",
    likes: 38,
    tags: "열대 식물 잎사귀 패턴 찾기 중급  다윈",
    official:
      "https://nt.gov.au/parks/find-a-park/george-brown-darwin-botanic-gardens/plan-your-visit",
    photo: require("@/assets/images/december/garden.jpg"),
  },
  {
    id: "murals",
    title: "Darwin Mural Trail",
    area: "Darwin",
    region: "NT",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Use the street art map to find five murals in central Darwin.",
    proof: "Show your favourite mural in its street setting.",
    likes: 36,
    tags: "다윈 벽화 다섯 곳으로 산책 지도 만들기 도전  다윈",
    official:
      "https://www.darwinstreetartfestival.com.au/darwin-street-art-tours",
    photo: require("@/assets/images/december/murals.jpg"),
  },
  {
    id: "carillon",
    title: "Carillon Reflections",
    area: "Canberra",
    region: "ACT",
    level: "Easy",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Find a clear view of the National Carillon from Lake Burley Griffin.",
    proof: "Photograph the tower and ripples together.",
    likes: 34,
    tags: "호수에 비친 종탑 담기 초급  캔버라",
    official:
      "https://visitcanberra.com.au/attractions/56b23aeb266140594567dbd6/national-carillon",
    photo: require("@/assets/images/december/carillon.jpg"),
  },
  {
    id: "arboretum",
    title: "Arboretum Art",
    area: "Canberra",
    region: "ACT",
    level: "Moderate",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Find the eagle sculpture on Dairy Farmers Hill and the Wide Brown Land lettering.",
    proof: "Frame either artwork with the arboretum landscape.",
    likes: 32,
    tags: "국립수목원 조각 두 점 찾기 중급  캔버라",
    official:
      "https://www.nationalarboretum.act.gov.au/visit/lookouts-and-picnic-spots",
    photo: require("@/assets/images/december/arboretum.jpg"),
  },
  {
    id: "lake",
    title: "Western Lake Loop",
    area: "Canberra",
    region: "ACT",
    level: "Challenge",
    type: "Season",
    date: "Dec 1 – Dec 31",
    description:
      "Cycle the 16 km western loop around Lake Burley Griffin via Scrivener Dam.",
    proof: "After stopping, photograph your bike beside the lake.",
    likes: 30,
    tags: "벌리 그리핀 호수 서쪽 자전거 일주 도전  캔버라",
    official:
      "https://visitcanberra.com.au/articles/top-ways-to-explore-lake-burley-griffin",
    photo: require("@/assets/images/december/lake.webp"),
  },
];
