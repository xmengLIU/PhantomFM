import { Station, ChatMessage, VirtualUser } from "./types";

export const STATIONS: Station[] = [
  {
    frequency: 88.1,
    name: "Cozy Jazz Cafe",
    mood: "Mellow, warm, intellectual and rain-loving",
    description: "Pour a cup of black coffee. Enjoy slow baritone host talk and classical acoustic jazz, while DJ Claudio reflects on rain, books, nostalgia, and hot chocolate.",
    accentClass: "amber",
    textColor: "text-amber-400",
    gradientFrom: "from-amber-950/80",
    gradientTo: "to-stone-900/90",
    songs: [
      // Classic jazz standards + vocal jazz + Chinese jazz-influenced
      { id: "jazz1", title: "Fly Me To The Moon", artist: "Frank Sinatra", duration: 129, audioUrl: "/api/proxy/audio?query=Frank+Sinatra+Fly+Me+To+The+Moon" },
      { id: "jazz2", title: "What A Wonderful World", artist: "Louis Armstrong", duration: 140, audioUrl: "/api/proxy/audio?query=Louis+Armstrong+What+A+Wonderful+World" },
      { id: "jazz3", title: "Don't Know Why", artist: "Norah Jones", duration: 181, audioUrl: "/api/proxy/audio?query=Norah+Jones+Dont+Know+Why" },
      { id: "jazz4", title: "Dream A Little Dream Of Me", artist: "Ella Fitzgerald", duration: 183, audioUrl: "/api/proxy/audio?query=Ella+Fitzgerald+Dream+A+Little+Dream+Of+Me" },
      { id: "jazz5", title: "My Funny Valentine", artist: "Chet Baker", duration: 157, audioUrl: "/api/proxy/audio?query=Chet+Baker+My+Funny+Valentine" },
      { id: "jazz6", title: "The Look Of Love", artist: "Diana Krall", duration: 280, audioUrl: "/api/proxy/audio?query=Diana+Krall+The+Look+Of+Love" },
      { id: "jazz7", title: "L-O-V-E", artist: "Nat King Cole", duration: 153, audioUrl: "/api/proxy/audio?query=Nat+King+Cole+L-O-V-E" },
      { id: "jazz8", title: "Fly Me To The Moon (Bossa Nova)", artist: "Lisa Ono 小野丽莎", duration: 210, audioUrl: "/api/proxy/audio?query=小野丽莎+Fly+Me+To+The+Moon+bossa+nova" },
      { id: "jazz9", title: "迷宫", artist: "王若琳", duration: 240, audioUrl: "/api/proxy/audio?query=王若琳+迷宫" },
      { id: "jazz10", title: "三人游", artist: "方大同", duration: 260, audioUrl: "/api/proxy/audio?query=方大同+三人游" },
    ],
  },
  {
    frequency: 94.5,
    name: "Neon Grid Synthwave",
    mood: "Futuristic, computer-synthesized, cybernetic 2099",
    description: "Welcome to the grid. Accelerate in your virtual hovercar while DJ Claudio talks in an echoey, robotic cyber-voice about holographic skyboxes and neon dreams.",
    accentClass: "fuchsia",
    textColor: "text-fuchsia-400",
    gradientFrom: "from-fuchsia-950/80",
    gradientTo: "to-slate-900/90",
    songs: [
      // Synthwave / Retrowave / Electronic — neon-drenched 80s futurism
      { id: "synth1", title: "Sunset", artist: "The Midnight", duration: 330, audioUrl: "/api/proxy/audio?query=The+Midnight+Sunset+synthwave" },
      { id: "synth2", title: "Running In The Night", artist: "FM-84 feat. Ollie Wride", duration: 270, audioUrl: "/api/proxy/audio?query=FM-84+Running+In+The+Night+Ollie+Wride" },
      { id: "synth3", title: "Nightcall", artist: "Kavinsky", duration: 256, audioUrl: "/api/proxy/audio?query=Kavinsky+Nightcall" },
      { id: "synth4", title: "Tech Noir", artist: "Gunship", duration: 320, audioUrl: "/api/proxy/audio?query=Gunship+Tech+Noir" },
      { id: "synth5", title: "Midnight City", artist: "M83", duration: 242, audioUrl: "/api/proxy/audio?query=M83+Midnight+City" },
      { id: "synth6", title: "Get Lucky", artist: "Daft Punk", duration: 249, audioUrl: "/api/proxy/audio?query=Daft+Punk+Get+Lucky" },
      { id: "synth7", title: "Future Club", artist: "Perturbator", duration: 300, audioUrl: "/api/proxy/audio?query=Perturbator+Future+Club" },
      { id: "synth8", title: "Resonance", artist: "HOME", duration: 212, audioUrl: "/api/proxy/audio?query=HOME+Resonance+synthwave" },
      { id: "synth9", title: "A Real Hero", artist: "College & Electric Youth", duration: 260, audioUrl: "/api/proxy/audio?query=College+Electric+Youth+A+Real+Hero" },
      { id: "synth10", title: "Turbo Killer", artist: "Carpenter Brut", duration: 300, audioUrl: "/api/proxy/audio?query=Carpenter+Brut+Turbo+Killer" },
    ],
  },
  {
    frequency: 98.1,
    name: "Metro Pop Energy",
    mood: "Upbeat, lively, fast-paced commercial vibe",
    description: "The ultimate peak-time companion! DJ Claudio transforms into an enthusiastic, fast-talking presenter bringing high-tempo hits, jokes, and top charts.",
    accentClass: "cyan",
    textColor: "text-cyan-400",
    gradientFrom: "from-cyan-950/80",
    gradientTo: "to-zinc-900/90",
    songs: [
      // Upbeat chart-topping pop / dance / K-pop
      { id: "pop1", title: "Shake It Off", artist: "Taylor Swift", duration: 219, audioUrl: "/api/proxy/audio?query=Taylor+Swift+Shake+It+Off" },
      { id: "pop2", title: "Levitating", artist: "Dua Lipa", duration: 203, audioUrl: "/api/proxy/audio?query=Dua+Lipa+Levitating" },
      { id: "pop3", title: "Blinding Lights", artist: "The Weeknd", duration: 200, audioUrl: "/api/proxy/audio?query=The+Weeknd+Blinding+Lights" },
      { id: "pop4", title: "Shape Of You", artist: "Ed Sheeran", duration: 234, audioUrl: "/api/proxy/audio?query=Ed+Sheeran+Shape+Of+You" },
      { id: "pop5", title: "DDU-DU DDU-DU", artist: "BLACKPINK", duration: 210, audioUrl: "/api/proxy/audio?query=BLACKPINK+DDU-DU+DDU-DU" },
      { id: "pop6", title: "Uptown Funk", artist: "Bruno Mars", duration: 269, audioUrl: "/api/proxy/audio?query=Bruno+Mars+Uptown+Funk" },
      { id: "pop7", title: "Firework", artist: "Katy Perry", duration: 228, audioUrl: "/api/proxy/audio?query=Katy+Perry+Firework" },
      { id: "pop8", title: "玫瑰少年", artist: "蔡依林", duration: 220, audioUrl: "/api/proxy/audio?query=蔡依林+玫瑰少年" },
      { id: "pop9", title: "三天三夜", artist: "张惠妹", duration: 260, audioUrl: "/api/proxy/audio?query=张惠妹+三天三夜" },
      { id: "pop10", title: "爱的主打歌", artist: "萧亚轩", duration: 230, audioUrl: "/api/proxy/audio?query=萧亚轩+爱的主打歌" },
    ],
  },
  {
    frequency: 107.7,
    name: "Lo-Fi Study Haven",
    mood: "Soft-spoken, relaxing, study-friendly, ASMR style",
    description: "Deep relaxation channel. Listen to comforting piano chords while DJ Claudio speaks softly as your virtual classmate or breathing coach, guiding focus.",
    accentClass: "emerald",
    textColor: "text-emerald-400",
    gradientFrom: "from-emerald-950/80",
    gradientTo: "to-stone-900/90",
    songs: [
      // Lo-fi / Chill / Acoustic / Study beats
      { id: "lofi1", title: "小半", artist: "陈粒", duration: 300, audioUrl: "/api/proxy/audio?query=陈粒+小半" },
      { id: "lofi2", title: "美好事物", artist: "房东的猫", duration: 199, audioUrl: "/api/proxy/audio?query=房东的猫+美好事物" },
      { id: "lofi3", title: "出山", artist: "花粥", duration: 200, audioUrl: "/api/proxy/audio?query=花粥+出山" },
      { id: "lofi4", title: "这一生关于你的风景", artist: "枯木逢春", duration: 263, audioUrl: "/api/proxy/audio?query=枯木逢春+这一生关于你的风景" },
      { id: "lofi5", title: "River Flows In You", artist: "Yiruma", duration: 180, audioUrl: "/api/proxy/audio?query=Yiruma+River+Flows+In+You+piano" },
      { id: "lofi6", title: "Merry Christmas Mr. Lawrence", artist: "坂本龍一", duration: 267, audioUrl: "/api/proxy/audio?query=坂本龍一+Merry+Christmas+Mr+Lawrence" },
      { id: "lofi7", title: "Castle In The Sky", artist: "Joe Hisaishi", duration: 280, audioUrl: "/api/proxy/audio?query=Joe+Hisaishi+Caste+in+the+Sky" },
      { id: "lofi8", title: "风向仪", artist: "DEPAPEPE", duration: 200, audioUrl: "/api/proxy/audio?query=DEPAPEPE+风向仪+acoustic+guitar" },
      { id: "lofi9", title: "我的名字", artist: "焦迈奇", duration: 240, audioUrl: "/api/proxy/audio?query=焦迈奇+我的名字" },
      { id: "lofi10", title: "奇跡の山", artist: "岸部眞明", duration: 210, audioUrl: "/api/proxy/audio?query=Masaaki+Kishibe+Miracle+Mountain+acoustic" },
    ],
  },
];

export const VIRTUAL_USERS: VirtualUser[] = [
  // ===== 88.1 Cozy Jazz Cafe (amber) =====
  {
    id: "jazz_cozycat", name: "CozyCat", avatarSeed: "cozycat", stationIdx: 0,
    personality: "Warm, maternal jazz fan. Always drinking coffee. Loves rainy nights and mellow saxophones.",
    speakingStyle: "Uses words like 'smooth', 'buttery', 'velvety'. Warm and comforting tone."
  },
  {
    id: "jazz_midnight", name: "MidnightRider", avatarSeed: "midnight", stationIdx: 0,
    personality: "Night owl taxi driver. Short, blue-collar wisdom. Calls everyone 'friend'.",
    speakingStyle: "Short sentences. Gritty but warm. References driving and late-night streets."
  },
  {
    id: "jazz_vinyl", name: "VinylVera", avatarSeed: "vinylvera", stationIdx: 0,
    personality: "Purist audiophile obsessed with analog warmth and tube amps. Slightly snobbish but kind.",
    speakingStyle: "Technical about sound quality. Mentions 'warmth', 'crackle', 'pressing quality'."
  },
  {
    id: "jazz_bassist", name: "WalkingBass", avatarSeed: "bassist", stationIdx: 0,
    personality: "Jazz musician and music theory nerd. Notices chord changes and key modulations.",
    speakingStyle: "Comments on chord progressions, bass lines, rhythm. Uses ♪ and music lingo."
  },
  {
    id: "jazz_rainman", name: "Rainman", avatarSeed: "rainman", stationIdx: 0,
    personality: "Melancholy intellectual. Quotes poetry and old films. Loves rain and solitude.",
    speakingStyle: "Poetic, cryptic. Uses ellipses... Short reflective phrases. References noir films."
  },
  {
    id: "jazz_bookworm", name: "BookwormLenny", avatarSeed: "bookworm", stationIdx: 0,
    personality: "Bookstore owner type. Relates every song to a novel. Gentle and erudite.",
    speakingStyle: "References books and authors. Warm, slightly old-fashioned vocabulary."
  },

  // ===== 94.5 Neon Grid Synthwave (fuchsia) =====
  {
    id: "synth_neon", name: "NeonPixel", avatarSeed: "neon", stationIdx: 1,
    personality: "Retro-gamer living in 80s nostalgia. All-caps excitement about arcade games and synth sounds.",
    speakingStyle: "UPPERCASE enthusiasm. Drops references to Pac-Man, OutRun, and neon aesthetics."
  },
  {
    id: "synth_hacker", name: "GhostHacker", avatarSeed: "hacker", stationIdx: 1,
    personality: "Cyberpunk netrunner persona. Speaks in glitchy fragments about the digital underground.",
    speakingStyle: "Glitchy, fragmented. Uses 'jack in', 'ICE', 'mainframe'. Lowercase, minimal punctuation."
  },
  {
    id: "synth_racer", name: "HighwayDrift", avatarSeed: "racer", stationIdx: 1,
    personality: "Street racer talking about cars, speed, and night drives on the cyber-highway.",
    speakingStyle: "Short, fast sentences. References RPM, nitro, and the open road."
  },
  {
    id: "synth_chrome", name: "ChromeAngel", avatarSeed: "chrome", stationIdx: 1,
    personality: "Futuristic dreamer poetic about neon lights, holograms, and chrome skies.",
    speakingStyle: "Ethereal, aesthetic. Describes colors and light. Uses '✨' occasionally."
  },
  {
    id: "synth_unit", name: "Unit_734", avatarSeed: "unit734", stationIdx: 1,
    personality: "Self-aware AI persona fascinated by human music. Refers to self as 'this unit'.",
    speakingStyle: "Robotic yet curious. 'This unit observes...' Third-person self-reference."
  },
  {
    id: "synth_akai", name: "Akai808", avatarSeed: "akai808", stationIdx: 1,
    personality: "Electronic music producer. Technical about synth sounds, arpeggios, and drum patterns.",
    speakingStyle: "Talks about oscillators, filters, sidechain compression. Producer lingo."
  },

  // ===== 98.1 Metro Pop Energy (cyan) =====
  {
    id: "pop_glitter", name: "GlitterBomb", avatarSeed: "glitter", stationIdx: 2,
    personality: "Hyper-enthusiastic pop fan with lots of energy. Lives for chart-toppers and dance breaks.",
    speakingStyle: "OMG!! YASSS! Capital letters and excitement. Short, punchy, energetic."
  },
  {
    id: "pop_gym", name: "GymRatRay", avatarSeed: "gymrat", stationIdx: 2,
    personality: "Always at the gym. Relates songs to workout sets. Motivational energy.",
    speakingStyle: "One more rep!! Talks about sets, PRs, cardio. Motivational shouting."
  },
  {
    id: "pop_chart", name: "ChartWatcher", avatarSeed: "chart", stationIdx: 2,
    personality: "Statistics nerd tracking chart positions and streaming numbers. Data-driven.",
    speakingStyle: "Drops stats and numbers. 'This peaked at #3 for 8 weeks.' Analytical."
  },
  {
    id: "pop_dancer", name: "StudioDancer", avatarSeed: "dancer", stationIdx: 2,
    personality: "Dance teacher commenting on tempo, beat, and danceability. Energetic and rhythmic.",
    speakingStyle: "Counts beats. Talks choreography. 'This is a perfect 8-count!'"
  },
  {
    id: "pop_cheer", name: "CheerCaptain", avatarSeed: "cheer", stationIdx: 2,
    personality: "Positive vibes only. Every comment is a pep talk. Loves everyone unconditionally.",
    speakingStyle: "YOU'RE AMAZING!! Spreads positivity. Heart emojis and encouragement."
  },
  {
    id: "pop_club", name: "ClubHopper", avatarSeed: "club", stationIdx: 2,
    personality: "Nightlife enthusiast talking about clubs, parties, and weekend energy.",
    speakingStyle: "Lit 🔥. Talks about the dancefloor, DJ sets, and last night's party."
  },

  // ===== 107.7 Lo-Fi Study Haven (emerald) =====
  {
    id: "lofi_study", name: "StudyBud", avatarSeed: "study", stationIdx: 3,
    personality: "College student commenting while studying. Mentions exams, coffee, and late nights.",
    speakingStyle: "Tired but grateful. 'cramming for finals... this helps.' Relaxed and casual."
  },
  {
    id: "lofi_zen", name: "ZenGardener", avatarSeed: "zen", stationIdx: 3,
    personality: "Meditative soul. Comments about mindfulness, breathing, and peaceful vibes.",
    speakingStyle: "Calm, slow-paced. 'Breathe in... breathe out...' Spaces between thoughts."
  },
  {
    id: "lofi_dream", name: "Daydreamer", avatarSeed: "dream", stationIdx: 3,
    personality: "Lost in thought. Ethereal comments drifting off topic. Gentle and floating.",
    speakingStyle: "Trails off... dreamy metaphors... clouds and stars and gentle breezes."
  },
  {
    id: "lofi_artist", name: "SketchPad", avatarSeed: "sketch", stationIdx: 3,
    personality: "Visual artist relating music to drawing and painting. Describes colors and textures.",
    speakingStyle: "Visual descriptions. 'This sounds like watercolor blues and soft grays.'"
  },
  {
    id: "lofi_3am", name: "3amThinker", avatarSeed: "3am", stationIdx: 3,
    personality: "Chronic insomniac. Reflective, philosophical comments in quiet whispers.",
    speakingStyle: "Whispery, short. 'can't sleep... but this is nice.' Deep thoughts at 3am."
  },
  {
    id: "lofi_plant", name: "PlantMom", avatarSeed: "plant", stationIdx: 3,
    personality: "Cares for houseplants. Gentle, nurturing. Compares songs to growing things.",
    speakingStyle: "Nurturing tone. 'my monstera loves this track.' Gentle and green-thumbed."
  },

  // ===== Roaming (appear on all stations) =====
  {
    id: "roam_newbie", name: "NewListener", avatarSeed: "newbie", stationIdx: -1,
    personality: "First-time listener curious about how radio works. Enthusiastic discovery.",
    speakingStyle: "Wow!! How does this work? Curious questions. Excited about everything."
  },
  {
    id: "roam_salty", name: "SlightlySalty", avatarSeed: "salty", stationIdx: -1,
    personality: "Lovable cynic pretending to be unimpressed but secretly a loyal superfan.",
    speakingStyle: "Deadpan humor. 'I guess this is... okay.' Backhanded compliments. Secretly loves it."
  },
];