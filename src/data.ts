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
      // ── Classic vocal jazz standards ──
      { id: "j1", title: "Fly Me To The Moon", artist: "Frank Sinatra", duration: 150, audioUrl: "/api/proxy/audio?query=Frank+Sinatra+Fly+Me+To+The+Moon" },
      { id: "j2", title: "What A Wonderful World", artist: "Louis Armstrong", duration: 138, audioUrl: "/api/proxy/audio?query=Louis+Armstrong+What+A+Wonderful+World" },
      { id: "j3", title: "My Funny Valentine", artist: "Chet Baker", duration: 157, audioUrl: "/api/proxy/audio?query=Chet+Baker+My+Funny+Valentine" },
      { id: "j4", title: "L-O-V-E", artist: "Nat King Cole", duration: 153, audioUrl: "/api/proxy/audio?query=Nat+King+Cole+LOVE" },
      { id: "j5", title: "Dream A Little Dream Of Me", artist: "Ella Fitzgerald & Louis Armstrong", duration: 183, audioUrl: "/api/proxy/audio?query=Ella+Fitzgerald+Louis+Armstrong+Dream+A+Little+Dream+Of+Me" },
      // ── Cool jazz & piano trio ──
      { id: "j6", title: "Waltz for Debby", artist: "Bill Evans", duration: 240, audioUrl: "/api/proxy/audio?query=Bill+Evans+Waltz+for+Debby" },
      { id: "j7", title: "Blue in Green", artist: "Miles Davis", duration: 327, audioUrl: "/api/proxy/audio?query=Miles+Davis+Blue+in+Green" },
      { id: "j8", title: "Take Five", artist: "Dave Brubeck", duration: 324, audioUrl: "/api/proxy/audio?query=Dave+Brubeck+Take+Five" },
      { id: "j9", title: "Naima", artist: "John Coltrane", duration: 261, audioUrl: "/api/proxy/audio?query=John+Coltrane+Naima" },
      { id: "j10", title: "Infant Eyes", artist: "Wayne Shorter", duration: 394, audioUrl: "/api/proxy/audio?query=Wayne+Shorter+Infant+Eyes" },
      // ── Bossa nova essentials ──
      { id: "j11", title: "Corcovado (Quiet Nights of Quiet Stars)", artist: "Stan Getz & João Gilberto", duration: 251, audioUrl: "/api/proxy/audio?query=Stan+Getz+Joao+Gilberto+Corcovado" },
      { id: "j12", title: "Wave", artist: "Antônio Carlos Jobim", duration: 174, audioUrl: "/api/proxy/audio?query=Antonio+Carlos+Jobim+Wave" },
      { id: "j13", title: "Águas de Março", artist: "Elis Regina & Tom Jobim", duration: 212, audioUrl: "/api/proxy/audio?query=Elis+Regina+Tom+Jobim+Aguas+de+Marco" },
      // ── Modern vocal jazz ──
      { id: "j14", title: "Don't Know Why", artist: "Norah Jones", duration: 186, audioUrl: "/api/proxy/audio?query=Norah+Jones+Dont+Know+Why" },
      { id: "j15", title: "The Look Of Love", artist: "Diana Krall", duration: 280, audioUrl: "/api/proxy/audio?query=Diana+Krall+The+Look+Of+Love" },
      { id: "j16", title: "Dreams", artist: "Fleetwood Mac", duration: 257, audioUrl: "/api/proxy/audio?query=Fleetwood+Mac+Dreams" },
      // ── Asian jazz elegance ──
      { id: "j17", title: "Ipanema no Bossa", artist: "小野丽莎", duration: 220, audioUrl: "/api/proxy/audio?query=Lisa+Ono+小野丽莎+Ipanema+bossa+nova" },
      { id: "j18", title: "Vincent", artist: "王若琳", duration: 260, audioUrl: "/api/proxy/audio?query=王若琳+Vincent" },
      { id: "j19", title: "Orange Colored Sky", artist: "Natalie Cole", duration: 185, audioUrl: "/api/proxy/audio?query=Natalie+Cole+Orange+Colored+Sky" },
      { id: "j20", title: "Just The Two of Us", artist: "Grover Washington Jr.", duration: 218, audioUrl: "/api/proxy/audio?query=Grover+Washington+Jr+Just+The+Two+of+Us" },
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
      // ── Retrowave anthems ──
      { id: "s1", title: "Nightcall", artist: "Kavinsky", duration: 256, audioUrl: "/api/proxy/audio?query=Kavinsky+Nightcall" },
      { id: "s2", title: "A Real Hero", artist: "College & Electric Youth", duration: 268, audioUrl: "/api/proxy/audio?query=College+Electric+Youth+A+Real+Hero" },
      { id: "s3", title: "Sunset", artist: "The Midnight", duration: 330, audioUrl: "/api/proxy/audio?query=The+Midnight+Sunset" },
      { id: "s4", title: "Running In The Night", artist: "FM-84 feat. Ollie Wride", duration: 270, audioUrl: "/api/proxy/audio?query=FM-84+Ollie+Wride+Running+In+The+Night" },
      { id: "s5", title: "Tech Noir", artist: "Gunship", duration: 320, audioUrl: "/api/proxy/audio?query=Gunship+Tech+Noir" },
      // ── Darksynth / cyberpunk ──
      { id: "s6", title: "Turbo Killer", artist: "Carpenter Brut", duration: 209, audioUrl: "/api/proxy/audio?query=Carpenter+Brut+Turbo+Killer" },
      { id: "s7", title: "Future Club", artist: "Perturbator", duration: 301, audioUrl: "/api/proxy/audio?query=Perturbator+Future+Club" },
      { id: "s8", title: "The Wrath of Code", artist: "Dan Terminus", duration: 344, audioUrl: "/api/proxy/audio?query=Dan+Terminus+The+Wrath+of+Code" },
      { id: "s9", title: "Redline", artist: "Lazerhawk", duration: 282, audioUrl: "/api/proxy/audio?query=Lazerhawk+Redline" },
      { id: "s10", title: "Out of Body", artist: "Dance With the Dead", duration: 240, audioUrl: "/api/proxy/audio?query=Dance+With+the+Dead+Out+of+Body" },
      // ── Chillwave / dreamwave ──
      { id: "s11", title: "Resonance", artist: "HOME", duration: 212, audioUrl: "/api/proxy/audio?query=HOME+Resonance" },
      { id: "s12", title: "Klymaxx", artist: "Com Truise", duration: 263, audioUrl: "/api/proxy/audio?query=Com+Truise+Klymaxx" },
      { id: "s13", title: "Girls and Boys", artist: "Timecop1983", duration: 257, audioUrl: "/api/proxy/audio?query=Timecop1983+Girls+and+Boys" },
      // ── Classic synth nostalgia ──
      { id: "s14", title: "Midnight City", artist: "M83", duration: 242, audioUrl: "/api/proxy/audio?query=M83+Midnight+City" },
      { id: "s15", title: "Instant Crush", artist: "Daft Punk feat. Julian Casablancas", duration: 337, audioUrl: "/api/proxy/audio?query=Daft+Punk+Julian+Casablancas+Instant+Crush" },
      // ── Underground/indie synth ──
      { id: "s16", title: "Interceptor", artist: "Mitch Murder", duration: 238, audioUrl: "/api/proxy/audio?query=Mitch+Murder+Interceptor" },
      { id: "s17", title: "Higher", artist: "Droid Bishop", duration: 256, audioUrl: "/api/proxy/audio?query=Droid+Bishop+Higher" },
      { id: "s18", title: "Winter Games", artist: "Duett", duration: 277, audioUrl: "/api/proxy/audio?query=Duett+Winter+Games" },
      { id: "s19", title: "Skyline", artist: "Sleepless Nights", duration: 244, audioUrl: "/api/proxy/audio?query=Sleepless+Nights+Skyline+synthwave" },
      { id: "s20", title: "Dance Simulator", artist: "AWITW", duration: 224, audioUrl: "/api/proxy/audio?query=AWITW+Dance+Simulator+synthwave" },
    ],
  },
  {
    frequency: 98.1,
    name: "Metro Pop Energy",
    mood: "Upbeat, lively, sophisticated pop with artistic edge",
    description: "The ultimate peak-time companion! DJ Claudio transforms into an enthusiastic, fast-talking presenter bringing high-tempo hits, jokes, and top charts.",
    accentClass: "cyan",
    textColor: "text-cyan-400",
    gradientFrom: "from-cyan-950/80",
    gradientTo: "to-zinc-900/90",
    songs: [
      // ── Sophisticated indie pop ──
      { id: "p1", title: "Good Luck Babe", artist: "Chappell Roan", duration: 218, audioUrl: "/api/proxy/audio?query=Chappell+Roan+Good+Luck+Babe" },
      { id: "p2", title: "Image", artist: "Magdalena Bay", duration: 198, audioUrl: "/api/proxy/audio?query=Magdalena+Bay+Image" },
      { id: "p3", title: "Perfect Stranger", artist: "FKA twigs", duration: 221, audioUrl: "/api/proxy/audio?query=FKA+twigs+Perfect+Stranger" },
      { id: "p4", title: "Sexy to Someone", artist: "Clairo", duration: 197, audioUrl: "/api/proxy/audio?query=Clairo+Sexy+to+Someone" },
      { id: "p5", title: "Run Your Mouth", artist: "The Marías", duration: 168, audioUrl: "/api/proxy/audio?query=The+Marias+Run+Your+Mouth" },
      // ── Indie dance / electro-pop ──
      { id: "p6", title: "Cherry Blossom", artist: "Empire of the Sun", duration: 235, audioUrl: "/api/proxy/audio?query=Empire+of+the+Sun+Cherry+Blossom" },
      { id: "p7", title: "King of Sweden", artist: "Future Islands", duration: 258, audioUrl: "/api/proxy/audio?query=Future+Islands+King+of+Sweden" },
      { id: "p8", title: "The Less I Know The Better", artist: "Tame Impala", duration: 215, audioUrl: "/api/proxy/audio?query=Tame+Impala+The+Less+I+Know+The+Better" },
      { id: "p9", title: "Back On 74", artist: "Jungle", duration: 203, audioUrl: "/api/proxy/audio?query=Jungle+Back+On+74" },
      { id: "p10", title: "Losing You", artist: "Solange", duration: 259, audioUrl: "/api/proxy/audio?query=Solange+Losing+You" },
      // ── French touch / nu-disco ──
      { id: "p11", title: "Something About Us", artist: "Daft Punk", duration: 232, audioUrl: "/api/proxy/audio?query=Daft+Punk+Something+About+Us" },
      { id: "p12", title: "D.A.N.C.E.", artist: "Justice", duration: 240, audioUrl: "/api/proxy/audio?query=Justice+DANCE" },
      { id: "p13", title: "Je te laisserai des mots", artist: "Patrick Watson", duration: 158, audioUrl: "/api/proxy/audio?query=Patrick+Watson+Je+te+laisserai+des+mots" },
      // ── Sophisticated K-pop ──
      { id: "p14", title: "LOVE SCENARIO", artist: "iKON", duration: 187, audioUrl: "/api/proxy/audio?query=iKON+LOVE+SCENARIO" },
      { id: "p15", title: "Blueming", artist: "IU", duration: 218, audioUrl: "/api/proxy/audio?query=IU+Blueming" },
      // ── City pop / Japanese groove ──
      { id: "p16", title: "Plastic Love", artist: "Mariya Takeuchi 竹内まりや", duration: 293, audioUrl: "/api/proxy/audio?query=竹内まりや+Mariya+Takeuchi+Plastic+Love" },
      { id: "p17", title: "Stay With Me", artist: "Miki Matsubara 松原みき", duration: 307, audioUrl: "/api/proxy/audio?query=松原みき+Stay+With+Me" },
      // ── Chinese alt-pop with edge ──
      { id: "p18", title: "山海", artist: "草东没有派对", duration: 275, audioUrl: "/api/proxy/audio?query=草东没有派对+山海" },
      { id: "p19", title: "你要如何我们就如何", artist: "告五人", duration: 252, audioUrl: "/api/proxy/audio?query=告五人+你要如何我们就如何" },
      { id: "p20", title: "夏日漱石", artist: "橘子海", duration: 240, audioUrl: "/api/proxy/audio?query=橘子海+夏日漱石" },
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
      // ── Jazzhop / lo-fi beats ──
      { id: "l1", title: "Luv(sic) Part 3", artist: "Nujabes feat. Shing02", duration: 346, audioUrl: "/api/proxy/audio?query=Nujabes+Shing02+Luv+Sic+part+3" },
      { id: "l2", title: "Flower Dance", artist: "DJ Okawari", duration: 269, audioUrl: "/api/proxy/audio?query=DJ+Okawari+Flower+Dance" },
      { id: "l3", title: "Aruarian Dance", artist: "Nujabes", duration: 248, audioUrl: "/api/proxy/audio?query=Nujabes+Aruarian+Dance" },
      { id: "l4", title: "Compassion", artist: "Uyama Hiroto", duration: 267, audioUrl: "/api/proxy/audio?query=Uyama+Hiroto+Compassion" },
      { id: "l5", title: "Egyptian Pools", artist: "Jinsang", duration: 149, audioUrl: "/api/proxy/audio?query=Jinsang+Egyptian+Pools" },
      { id: "l6", title: "In Your Arms", artist: "Saib.", duration: 173, audioUrl: "/api/proxy/audio?query=Saib+In+Your+Arms+lofi" },
      // ── Piano & ambient ──
      { id: "l7", title: "River Flows In You", artist: "Yiruma", duration: 183, audioUrl: "/api/proxy/audio?query=Yiruma+River+Flows+In+You" },
      { id: "l8", title: "Merry Christmas Mr. Lawrence", artist: "坂本龍一", duration: 266, audioUrl: "/api/proxy/audio?query=坂本龍一+Ryuichi+Sakamoto+Merry+Christmas+Mr+Lawrence" },
      { id: "l9", title: "A Town with an Ocean View", artist: "Joe Hisaishi 久石譲", duration: 236, audioUrl: "/api/proxy/audio?query=久石譲+Joe+Hisaishi+A+Town+with+an+Ocean+View" },
      { id: "l10", title: "energy flow", artist: "坂本龍一", duration: 271, audioUrl: "/api/proxy/audio?query=坂本龍一+Ryuichi+Sakamoto+energy+flow" },
      // ── Japanese post-rock / math rock ──
      { id: "l11", title: "Two Moons", artist: "toe", duration: 292, audioUrl: "/api/proxy/audio?query=toe+Two+Moons" },
      { id: "l12", title: "A Day in the Life", artist: "Ichiko Aoba 青葉市子", duration: 312, audioUrl: "/api/proxy/audio?query=青葉市子+Ichiko+Aoba+A+Day+in+the+Life" },
      // ── Acoustic guitar ──
      { id: "l13", title: "風の詩", artist: "押尾コータロー", duration: 232, audioUrl: "/api/proxy/audio?query=押尾コータロー+Kotaro+Oshio+風の詩" },
      { id: "l14", title: "奇跡の山", artist: "岸部眞明", duration: 210, audioUrl: "/api/proxy/audio?query=Masaaki+Kishibe+岸部眞明+Miracle+Mountain" },
      { id: "l15", title: "One Minute", artist: "DEPAPEPE", duration: 201, audioUrl: "/api/proxy/audio?query=DEPAPEPE+One+Minute" },
      // ── Korean indie / ambient ──
      { id: "l16", title: "Before Our Night Is Over", artist: "Aseul", duration: 234, audioUrl: "/api/proxy/audio?query=Aseul+Before+Our+Night+Is+Over" },
      { id: "l17", title: "Like a Child", artist: "OOHYO", duration: 232, audioUrl: "/api/proxy/audio?query=OOHYO+Like+a+Child" },
      // ── Modern jazz / fusion ──
      { id: "l18", title: "Early Summer", artist: "Ryo Fukui 福居良", duration: 341, audioUrl: "/api/proxy/audio?query=Ryo+Fukui+福居良+Early+Summer" },
      { id: "l19", title: "Haruka", artist: "Kanazu", duration: 192, audioUrl: "/api/proxy/audio?query=Kanazu+Haruka+piano" },
      { id: "l20", title: "It's You", artist: "Haruka Nakamura", duration: 221, audioUrl: "/api/proxy/audio?query=Haruka+Nakamura+Its+You+lofi" },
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