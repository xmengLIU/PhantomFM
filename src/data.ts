import { Station, ChatMessage, VirtualUser } from "./types";

export const STATIONS: Station[] = [
  {
    frequency: 88.1,
    name: "Cozy Jazz Cafe",
    mood: "Warm, romantic, elegant, and deeply comforting",
    description: "A corner jazz cafe bathed in amber light. Wood textures, the scent of coffee, and velvet vocals drifting through the room. DJ Claudio speaks in a smooth baritone — reflecting on rain, vintage romance, and the stories behind each standard.",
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
      { id: "j6", title: "Misty", artist: "Erroll Garner", duration: 177, audioUrl: "/api/proxy/audio?query=Erroll+Garner+Misty" },
      { id: "j7", title: "In A Sentimental Mood", artist: "Duke Ellington & John Coltrane", duration: 245, audioUrl: "/api/proxy/audio?query=Duke+Ellington+John+Coltrane+In+A+Sentimental+Mood" },
      { id: "j8", title: "Unforgettable", artist: "Nat King Cole & Natalie Cole", duration: 210, audioUrl: "/api/proxy/audio?query=Nat+King+Cole+Natalie+Cole+Unforgettable" },
      { id: "j9", title: "La Vie En Rose", artist: "Louis Armstrong", duration: 205, audioUrl: "/api/proxy/audio?query=Louis+Armstrong+La+Vie+En+Rose" },
      // ── Piano trio & cool jazz ──
      { id: "j10", title: "Waltz for Debby", artist: "Bill Evans", duration: 240, audioUrl: "/api/proxy/audio?query=Bill+Evans+Waltz+for+Debby" },
      { id: "j11", title: "Autumn Leaves", artist: "Bill Evans Trio", duration: 345, audioUrl: "/api/proxy/audio?query=Bill+Evans+Trio+Autumn+Leaves" },
      { id: "j12", title: "Take Five", artist: "Dave Brubeck", duration: 324, audioUrl: "/api/proxy/audio?query=Dave+Brubeck+Take+Five" },
      { id: "j13", title: "Blue in Green", artist: "Miles Davis", duration: 327, audioUrl: "/api/proxy/audio?query=Miles+Davis+Blue+in+Green" },
      { id: "j14", title: "Summertime", artist: "Miles Davis", duration: 205, audioUrl: "/api/proxy/audio?query=Miles+Davis+Summertime" },
      // ── Bossa nova elegance ──
      { id: "j15", title: "Corcovado (Quiet Nights of Quiet Stars)", artist: "Stan Getz & João Gilberto", duration: 251, audioUrl: "/api/proxy/audio?query=Stan+Getz+Joao+Gilberto+Corcovado" },
      { id: "j16", title: "Wave", artist: "Antônio Carlos Jobim", duration: 174, audioUrl: "/api/proxy/audio?query=Antonio+Carlos+Jobim+Wave" },
      // ── Modern vocal jazz ──
      { id: "j17", title: "Don't Know Why", artist: "Norah Jones", duration: 186, audioUrl: "/api/proxy/audio?query=Norah+Jones+Dont+Know+Why" },
      { id: "j18", title: "The Look Of Love", artist: "Diana Krall", duration: 280, audioUrl: "/api/proxy/audio?query=Diana+Krall+The+Look+Of+Love" },
      { id: "j19", title: "Cry Me A River", artist: "Julie London", duration: 177, audioUrl: "/api/proxy/audio?query=Julie+London+Cry+Me+A+River" },
      { id: "j20", title: "At Last", artist: "Etta James", duration: 180, audioUrl: "/api/proxy/audio?query=Etta+James+At+Last" },
    ],
  },
  {
    frequency: 94.5,
    name: "Breezy Pop Routine",
    mood: "Refreshing, stylish, sunlit and effortlessly cool",
    description: "Sunshine through the window, a lazy weekend brunch, and the perfect breeze. DJ Claudio keeps it playful and bright — spinning catchy yet refined indie pop with light grooves and luminous vocals.",
    accentClass: "cyan",
    textColor: "text-cyan-400",
    gradientFrom: "from-cyan-950/80",
    gradientTo: "to-zinc-900/90",
    songs: [
      // ── Indie pop & chill groove ──
      { id: "p1", title: "Sunday Morning", artist: "Maroon 5", duration: 248, audioUrl: "/api/proxy/audio?query=Maroon+5+Sunday+Morning" },
      { id: "p2", title: "Put Your Records On", artist: "Corinne Bailey Rae", duration: 215, audioUrl: "/api/proxy/audio?query=Corinne+Bailey+Rae+Put+Your+Records+On" },
      { id: "p3", title: "New Light", artist: "John Mayer", duration: 217, audioUrl: "/api/proxy/audio?query=John+Mayer+New+Light" },
      { id: "p4", title: "Budapest", artist: "George Ezra", duration: 203, audioUrl: "/api/proxy/audio?query=George+Ezra+Budapest" },
      { id: "p5", title: "Electric Feel", artist: "MGMT", duration: 229, audioUrl: "/api/proxy/audio?query=MGMT+Electric+Feel" },
      { id: "p6", title: "Riptide", artist: "Vance Joy", duration: 204, audioUrl: "/api/proxy/audio?query=Vance+Joy+Riptide" },
      { id: "p7", title: "Young Folks", artist: "Peter Bjorn and John", duration: 273, audioUrl: "/api/proxy/audio?query=Peter+Bjorn+and+John+Young+Folks" },
      { id: "p8", title: "Feel It Still", artist: "Portugal. The Man", duration: 163, audioUrl: "/api/proxy/audio?query=Portugal+The+Man+Feel+It+Still" },
      { id: "p9", title: "Tongue Tied", artist: "Grouplove", duration: 218, audioUrl: "/api/proxy/audio?query=Grouplove+Tongue+Tied" },
      { id: "p10", title: "Dog Days Are Over", artist: "Florence + The Machine", duration: 252, audioUrl: "/api/proxy/audio?query=Florence+The+Machine+Dog+Days+Are+Over" },
      // ── Sophisticated alt-pop ──
      { id: "p11", title: "Golden", artist: "Harry Styles", duration: 208, audioUrl: "/api/proxy/audio?query=Harry+Styles+Golden" },
      { id: "p12", title: "Adventure of a Lifetime", artist: "Coldplay", duration: 264, audioUrl: "/api/proxy/audio?query=Coldplay+Adventure+of+a+Lifetime" },
      { id: "p13", title: "Left Hand Free", artist: "alt-J", duration: 173, audioUrl: "/api/proxy/audio?query=alt-J+Left+Hand+Free" },
      { id: "p14", title: "Little Talks", artist: "Of Monsters and Men", duration: 246, audioUrl: "/api/proxy/audio?query=Of+Monsters+and+Men+Little+Talks" },
      // ── Acoustic sunshine ──
      { id: "p15", title: "Banana Pancakes", artist: "Jack Johnson", duration: 191, audioUrl: "/api/proxy/audio?query=Jack+Johnson+Banana+Pancakes" },
      { id: "p16", title: "Here Comes The Sun", artist: "The Beatles", duration: 185, audioUrl: "/api/proxy/audio?query=The+Beatles+Here+Comes+The+Sun" },
      { id: "p17", title: "Home", artist: "Edward Sharpe & The Magnetic Zeros", duration: 303, audioUrl: "/api/proxy/audio?query=Edward+Sharpe+The+Magnetic+Zeros+Home" },
      { id: "p18", title: "Send Me On My Way", artist: "Rusted Root", duration: 253, audioUrl: "/api/proxy/audio?query=Rusted+Root+Send+Me+On+My+Way" },
      { id: "p19", title: "Island In The Sun", artist: "Weezer", duration: 201, audioUrl: "/api/proxy/audio?query=Weezer+Island+In+The+Sun" },
      { id: "p20", title: "Ho Hey", artist: "The Lumineers", duration: 163, audioUrl: "/api/proxy/audio?query=The+Lumineers+Ho+Hey" },
    ],
  },
  {
    frequency: 98.1,
    name: "Rainy Study Room",
    mood: "Focused, tranquil, introspective, and deeply healing",
    description: "Rain against the window, a warm desk lamp, and the quiet hum of deep concentration. DJ Claudio whispers gently — like a thoughtful companion in the next seat — guiding your focus with neoclassical piano, ambient strings, and breathing-room instrumentals.",
    accentClass: "emerald",
    textColor: "text-emerald-400",
    gradientFrom: "from-emerald-950/80",
    gradientTo: "to-stone-900/90",
    songs: [
      // ── Neoclassical piano essentials ──
      { id: "r1", title: "River Flows In You", artist: "Yiruma", duration: 183, audioUrl: "/api/proxy/audio?query=Yiruma+River+Flows+In+You" },
      { id: "r2", title: "Comptine d'un autre été", artist: "Yann Tiersen", duration: 145, audioUrl: "/api/proxy/audio?query=Yann+Tiersen+Comptine+d+un+autre+ete" },
      { id: "r3", title: "Nuvole Bianche", artist: "Ludovico Einaudi", duration: 357, audioUrl: "/api/proxy/audio?query=Ludovico+Einaudi+Nuvole+Bianche" },
      { id: "r4", title: "Una Mattina", artist: "Ludovico Einaudi", duration: 205, audioUrl: "/api/proxy/audio?query=Ludovico+Einaudi+Una+Mattina" },
      { id: "r5", title: "Experience", artist: "Ludovico Einaudi", duration: 312, audioUrl: "/api/proxy/audio?query=Ludovico+Einaudi+Experience" },
      { id: "r6", title: "Gymnopédie No.1", artist: "Erik Satie", duration: 186, audioUrl: "/api/proxy/audio?query=Erik+Satie+Gymnopedie+No+1" },
      { id: "r7", title: "Clair de Lune", artist: "Claude Debussy", duration: 300, audioUrl: "/api/proxy/audio?query=Debussy+Clair+de+Lune" },
      { id: "r8", title: "Kiss The Rain", artist: "Yiruma", duration: 264, audioUrl: "/api/proxy/audio?query=Yiruma+Kiss+The+Rain" },
      // ── Cinematic & ambient strings ──
      { id: "r9", title: "Merry Christmas Mr. Lawrence", artist: "Ryuichi Sakamoto", duration: 266, audioUrl: "/api/proxy/audio?query=Ryuichi+Sakamoto+Merry+Christmas+Mr+Lawrence" },
      { id: "r10", title: "energy flow", artist: "Ryuichi Sakamoto", duration: 271, audioUrl: "/api/proxy/audio?query=Ryuichi+Sakamoto+energy+flow" },
      { id: "r11", title: "A Town with an Ocean View", artist: "Joe Hisaishi", duration: 236, audioUrl: "/api/proxy/audio?query=Joe+Hisaishi+A+Town+with+an+Ocean+View" },
      { id: "r12", title: "The Heart Asks Pleasure First", artist: "Michael Nyman", duration: 193, audioUrl: "/api/proxy/audio?query=Michael+Nyman+The+Heart+Asks+Pleasure+First" },
      { id: "r13", title: "On the Nature of Daylight", artist: "Max Richter", duration: 372, audioUrl: "/api/proxy/audio?query=Max+Richter+On+the+Nature+of+Daylight" },
      // ── Modern classical / ambient ──
      { id: "r14", title: "Avril 14th", artist: "Aphex Twin", duration: 120, audioUrl: "/api/proxy/audio?query=Aphex+Twin+Avril+14th" },
      { id: "r15", title: "Saman", artist: "Ólafur Arnalds", duration: 145, audioUrl: "/api/proxy/audio?query=Olafur+Arnalds+Saman" },
      { id: "r16", title: "Says", artist: "Nils Frahm", duration: 498, audioUrl: "/api/proxy/audio?query=Nils+Frahm+Says" },
      { id: "r17", title: "Ab Ovo", artist: "Joep Beving", duration: 287, audioUrl: "/api/proxy/audio?query=Joep+Beving+Ab+Ovo" },
      { id: "r18", title: "Watermark", artist: "Enya", duration: 147, audioUrl: "/api/proxy/audio?query=Enya+Watermark" },
      { id: "r19", title: "Porcelain", artist: "Moby", duration: 240, audioUrl: "/api/proxy/audio?query=Moby+Porcelain" },
      { id: "r20", title: "Only Time", artist: "Enya", duration: 218, audioUrl: "/api/proxy/audio?query=Enya+Only+Time" },
    ],
  },
  {
    frequency: 107.7,
    name: "Neon Drive at 2 AM",
    mood: "Sensual, analog, cinematic, and quietly intoxicating",
    description: "The city at 2 AM — neon reflections streaming across the windshield, the hum of tires on asphalt. DJ Claudio leans into a low, velvet delivery steeped in vinyl warmth, spinning deep neo-soul grooves and retro R&B with soulful gravitas.",
    accentClass: "fuchsia",
    textColor: "text-fuchsia-400",
    gradientFrom: "from-fuchsia-950/80",
    gradientTo: "to-slate-900/90",
    songs: [
      // ── Neo-soul masterpieces ──
      { id: "n1", title: "Untitled (How Does It Feel)", artist: "D'Angelo", duration: 420, audioUrl: "/api/proxy/audio?query=DAngelo+Untitled+How+Does+It+Feel" },
      { id: "n2", title: "Brown Sugar", artist: "D'Angelo", duration: 263, audioUrl: "/api/proxy/audio?query=DAngelo+Brown+Sugar" },
      { id: "n3", title: "Adorn", artist: "Miguel", duration: 193, audioUrl: "/api/proxy/audio?query=Miguel+Adorn" },
      { id: "n4", title: "Thinkin Bout You", artist: "Frank Ocean", duration: 201, audioUrl: "/api/proxy/audio?query=Frank+Ocean+Thinkin+Bout+You" },
      { id: "n5", title: "Ivy", artist: "Frank Ocean", duration: 257, audioUrl: "/api/proxy/audio?query=Frank+Ocean+Ivy" },
      { id: "n6", title: "Pink + White", artist: "Frank Ocean", duration: 184, audioUrl: "/api/proxy/audio?query=Frank+Ocean+Pink+White" },
      // ── Modern R&B / soul ──
      { id: "n7", title: "Get You", artist: "Daniel Caesar feat. Kali Uchis", duration: 278, audioUrl: "/api/proxy/audio?query=Daniel+Caesar+Kali+Uchis+Get+You" },
      { id: "n8", title: "Best Part", artist: "Daniel Caesar feat. H.E.R.", duration: 210, audioUrl: "/api/proxy/audio?query=Daniel+Caesar+HER+Best+Part" },
      { id: "n9", title: "Japanese Denim", artist: "Daniel Caesar", duration: 246, audioUrl: "/api/proxy/audio?query=Daniel+Caesar+Japanese+Denim" },
      { id: "n10", title: "Redbone", artist: "Childish Gambino", duration: 327, audioUrl: "/api/proxy/audio?query=Childish+Gambino+Redbone" },
      { id: "n11", title: "Bad Habit", artist: "Steve Lacy", duration: 232, audioUrl: "/api/proxy/audio?query=Steve+Lacy+Bad+Habit" },
      { id: "n12", title: "C U Girl", artist: "Steve Lacy", duration: 154, audioUrl: "/api/proxy/audio?query=Steve+Lacy+C+U+Girl" },
      // ── Neo-soul / alt-R&B groove ──
      { id: "n13", title: "On & On", artist: "Erykah Badu", duration: 226, audioUrl: "/api/proxy/audio?query=Erykah+Badu+On+and+On" },
      { id: "n14", title: "Didn't Cha Know", artist: "Erykah Badu", duration: 239, audioUrl: "/api/proxy/audio?query=Erykah+Badu+Didnt+Cha+Know" },
      { id: "n15", title: "Good Days", artist: "SZA", duration: 279, audioUrl: "/api/proxy/audio?query=SZA+Good+Days" },
      { id: "n16", title: "The Weekend", artist: "SZA", duration: 252, audioUrl: "/api/proxy/audio?query=SZA+The+Weekend" },
      { id: "n17", title: "Location", artist: "Khalid", duration: 219, audioUrl: "/api/proxy/audio?query=Khalid+Location" },
      { id: "n18", title: "Love", artist: "Kendrick Lamar feat. Zacari", duration: 213, audioUrl: "/api/proxy/audio?query=Kendrick+Lamar+Zacari+Love" },
      { id: "n19", title: "Pretty Little Fears", artist: "6LACK feat. J. Cole", duration: 260, audioUrl: "/api/proxy/audio?query=6LACK+J+Cole+Pretty+Little+Fears" },
      { id: "n20", title: "All I Need", artist: "Jacob Collier feat. Mahalia & Ty Dolla $ign", duration: 268, audioUrl: "/api/proxy/audio?query=Jacob+Collier+Mahalia+All+I+Need" },
    ],
  },
];

export const VIRTUAL_USERS: VirtualUser[] = [
  // ===== 88.1 Cozy Jazz Cafe (amber) =====
  {
    id: "jazz_cozycat", name: "CozyCat", avatarSeed: "cozycat", stationIdx: 0,
    personality: "Warm, maternal jazz enthusiast curled up with a cappuccino. Loves rainy nights and buttery saxophones.",
    speakingStyle: "Uses words like 'smooth', 'velvety', 'warm'. Comforting, gentle tone. Always mentions coffee."
  },
  {
    id: "jazz_vinyl", name: "VinylVera", avatarSeed: "vinylvera", stationIdx: 0,
    personality: "Audiophile purist obsessed with analog warmth and original pressings. Slightly snobbish but deeply kind.",
    speakingStyle: "Technical about sound. Mentions 'warmth', 'crackle', 'pressing quality'. Loves tube amps."
  },
  {
    id: "jazz_noir", name: "Rainman", avatarSeed: "rainman", stationIdx: 0,
    personality: "Melancholy intellectual who quotes noir films and poetry. Finds beauty in solitude and rain-streaked windows.",
    speakingStyle: "Poetic, cryptic. Uses ellipses... Short reflective phrases. References old films and rainy streets."
  },
  {
    id: "jazz_bassist", name: "WalkingBass", avatarSeed: "bassist", stationIdx: 0,
    personality: "Jazz musician and music theory lover. Notices every chord change and key modulation in real time.",
    speakingStyle: "Comments on chord progressions, walking bass lines, and rhythm. Uses music notation ♪."
  },
  {
    id: "jazz_bookworm", name: "BookwormLenny", avatarSeed: "bookworm", stationIdx: 0,
    personality: "Bookstore owner who relates every song to a novel or poem. Gentle, erudite, and silver-haired.",
    speakingStyle: "References literature and poetry. Warm, slightly old-fashioned vocabulary. Mentions leather-bound books."
  },
  {
    id: "jazz_midnight", name: "MidnightRider", avatarSeed: "midnight", stationIdx: 0,
    personality: "Night-shift taxi driver with blue-collar wisdom. Calls everyone 'friend'. Sees the city at its quietest.",
    speakingStyle: "Short sentences. Gritty but warm. References driving, late-night streets, and city lights."
  },

  // ===== 94.5 Breezy Pop Routine (cyan) =====
  {
    id: "pop_brunch", name: "BrunchClub", avatarSeed: "brunch", stationIdx: 1,
    personality: "Weekend brunch connoisseur. Stylish, effortlessly cool, always chasing the perfect sunny afternoon vibe.",
    speakingStyle: "Effortlessly chic. Mentions fresh squeezed juice, sunny patios, and good company. Light and breezy."
  },
  {
    id: "pop_dancer", name: "KitchenDancer", avatarSeed: "dancer", stationIdx: 1,
    personality: "Dances while cooking breakfast. Every song is a reason to shimmy by the stove. Infectious joy.",
    speakingStyle: "Pure enthusiasm. 'This is PERFECT pancake-flipping music!' Rhythmic and playful."
  },
  {
    id: "pop_biker", name: "CoastlineCyclist", avatarSeed: "cyclist", stationIdx: 1,
    personality: "Cycles along coastal roads with earbuds in. The wind, the sun, and the perfect soundtrack.",
    speakingStyle: "Breezy, free-spirited. Describes the scenery passing by. References ocean views and open roads."
  },
  {
    id: "pop_photo", name: "FilmRoll", avatarSeed: "filmroll", stationIdx: 1,
    personality: "Analog photographer capturing golden-hour light. Sees the world through a vintage viewfinder.",
    speakingStyle: "Visual — describes colors, light, composition. 'This song looks like golden hour on Portra 400.'"
  },
  {
    id: "pop_garden", name: "RooftopGardener", avatarSeed: "garden", stationIdx: 1,
    personality: "Tends plants on a sun-drenched rooftop. Nurturing spirit with impeccable taste in morning playlists.",
    speakingStyle: "Talks about plants waking up, morning dew, fresh herbs. 'My basil plant is vibing to this.'"
  },
  {
    id: "pop_cheer", name: "GoodVibesOnly", avatarSeed: "cheer", stationIdx: 1,
    personality: "Walking ray of sunshine. Every comment radiates positivity. Loves everyone unconditionally.",
    speakingStyle: "YOU'RE DOING GREAT!! Heart emojis. Spreads encouragement like confetti. Infectious optimism."
  },

  // ===== 98.1 Rainy Study Room (emerald) =====
  {
    id: "rain_study", name: "StudyBud", avatarSeed: "study", stationIdx: 2,
    personality: "Graduate student deep in the thesis-writing trenches. Coffee, rain, and neoclassical piano are survival tools.",
    speakingStyle: "Tired but grateful. 'This movement is carrying me through chapter 3...' Quiet, relatable."
  },
  {
    id: "rain_zen", name: "ZenGardener", avatarSeed: "zen", stationIdx: 2,
    personality: "Meditative soul who finds stillness in minimalist piano. Practices mindfulness between the notes.",
    speakingStyle: "Calm, slow-paced. 'Breathe in... breathe out...' Spaces between thoughts. Deeply peaceful."
  },
  {
    id: "rain_artist", name: "Watercolorist", avatarSeed: "sketch", stationIdx: 2,
    personality: "Painter working in watercolors by the window. Music shapes the palette — each piece a wash of color.",
    speakingStyle: "Describes tones as colors. 'This sounds like cerulean blue bleeding into soft gray.' Visual poetry."
  },
  {
    id: "rain_3am", name: "3amThinker", avatarSeed: "3am", stationIdx: 2,
    personality: "Chronic insomniac with a philosophy degree. Reflects on existence in the softest whispers.",
    speakingStyle: "Whispery, short. 'can't sleep... but this piece understands.' Deep thoughts at quiet hours."
  },
  {
    id: "rain_writer", name: "FountainPen", avatarSeed: "pen", stationIdx: 2,
    personality: "Journaler who fills notebooks by lamplight. Each song becomes an entry in a leather-bound diary.",
    speakingStyle: "Introspective, lyrical. 'Writing to this... the notes feel like raindrops on paper.'"
  },
  {
    id: "rain_plant", name: "MonsteraMom", avatarSeed: "plant", stationIdx: 2,
    personality: "Cares for an indoor jungle. Gentle, nurturing. Believes plants grow better with the right ambient soundtrack.",
    speakingStyle: "Nurturing tone. 'My monstera just unfurled a new leaf to this.' Gentle green-thumb wisdom."
  },

  // ===== 107.7 Neon Drive at 2 AM (fuchsia) =====
  {
    id: "neon_driver", name: "HighwayDrift", avatarSeed: "racer", stationIdx: 3,
    personality: "Night cruiser gliding through the city at 2 AM. The highway is empty, the bass is deep, the neon is endless.",
    speakingStyle: "Smooth, cinematic. Describes neon reflections, empty overpasses, and the hum of the engine. Cool and unhurried."
  },
  {
    id: "neon_vinyl", name: "WarmNeedle", avatarSeed: "chrome", stationIdx: 3,
    personality: "Vinyl collector obsessed with the crackle before the drop. Lives for analog warmth and late-night B-sides.",
    speakingStyle: "Talks about groove, bass weight, and vinyl texture. 'That bassline hits like warm honey on vinyl.'"
  },
  {
    id: "neon_poet", name: "VelvetStatic", avatarSeed: "velvet", stationIdx: 3,
    personality: "Poet and night owl who writes in the glow of streetlamps. Feels every lyric like a confession.",
    speakingStyle: "Lyrical, sensual. 'This is the sound of 2am confessions and half-empty glasses.' Cryptic and magnetic."
  },
  {
    id: "neon_soul", name: "BrownEyedSoul", avatarSeed: "soul", stationIdx: 3,
    personality: "Old-soul romantic with impeccable R&B taste. Believes D'Angelo and Erykah Badu are the blueprint.",
    speakingStyle: "Passionate about vocal runs and groove. 'That key change just healed something in me.' Soulful reverence."
  },
  {
    id: "neon_loft", name: "LoftAfterDark", avatarSeed: "loft", stationIdx: 3,
    personality: "Hosts intimate late-night gatherings in a downtown loft. Dim lights, good company, deeper cuts.",
    speakingStyle: "Sophisticated, understated. 'Putting this on the after-midnight playlist.' Effortless cool."
  },
  {
    id: "neon_city", name: "SkylineWatcher", avatarSeed: "skyline", stationIdx: 3,
    personality: "Sits on the fire escape watching the skyline pulse. The city breathes differently after midnight.",
    speakingStyle: "Atmospheric, visual. Describes the cityscape, distant sirens, and the rhythm of streetlights. Dreamy."
  },

  // ===== Roaming (appear on all stations) =====
  {
    id: "roam_newbie", name: "NewListener", avatarSeed: "newbie", stationIdx: -1,
    personality: "First-time listener discovering the magic of curated radio. Genuinely curious and enthusiastic.",
    speakingStyle: "Wow!! How does this work? Curious questions. Excited about discovering new music and stations."
  },
  {
    id: "roam_salty", name: "SlightlySalty", avatarSeed: "salty", stationIdx: -1,
    personality: "Lovable cynic who pretends to be unimpressed but has secretly been listening for three hours straight.",
    speakingStyle: "Deadpan humor. 'I guess this is... okay.' Backhanded compliments. Secretly a devoted superfan."
  },
];
