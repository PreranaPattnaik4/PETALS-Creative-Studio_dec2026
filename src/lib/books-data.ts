import { PlaceHolderImages } from '@/lib/placeholder-images';

export type BookLayoutType = 'illustrated' | 'picture' | 'reading';
export type BookVisibility = 'published' | 'draft' | 'unpublished';

export interface StoryPage {
  pageNumber: number;
  chapterTitle: string;
  illustrationId: string;
  illustrationUrl?: string;
  illustrationCaption: string;
  text: string;
}

export interface BookItem {
  id: string;
  title: string;
  subtitle: string;
  author?: string;
  genre: string;
  rating: string;
  ageGroup: string;
  pages: string;
  isFree: boolean;
  hasFlipbook: boolean;
  bookType?: BookLayoutType;
  visibility?: BookVisibility;
  featured?: boolean;
  coverUrl?: string;
  coverImageId?: string;
  categories?: string[];
  description: string;
  fullSynopsis: string;
  excerpt: string;
  themes: string[];
  hashtags: string[];
  amazonUrl: string;
  whatsappUrl: string;
  storyPages: StoryPage[];
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_AUTHOR = 'Prerana Pattnaik';
export const DEFAULT_WHATSAPP_URL = 'https://chat.whatsapp.com/LOI56PpgVYZ7MoM270xFhO';

export const BOOKS: BookItem[] = [
  {
    id: 'book-whispers',
    title: 'Beneath the Whispering Waves',
    subtitle: 'Book I of The Crystal Rose',
    author: DEFAULT_AUTHOR,
    genre: 'Ocean Fantasy',
    rating: '4.9',
    ageGroup: 'Ages 8+',
    pages: '148 Pages',
    isFree: true,
    hasFlipbook: true,
    bookType: 'illustrated',
    visibility: 'published',
    featured: true,
    coverUrl: '',
    coverImageId: 'book-whispers',
    categories: ['Featured', 'Ocean Magic', 'Crystal Rose Series'],
    description:
      'Where the tides of memory meet the shimmering crystal waters, Alora uncovers a forgotten melody that binds land and sea.',
    fullSynopsis:
      'In the coastal sanctuary of the Crystal Rose kingdom, the ocean never forgets a song. When gentle mermaid guardian Alora hears an ancient echo rising from the Abyssal Pearl Reef, she embarks on an unforgettable voyage of courage, compassion, and quiet magic. Beneath the Whispering Waves unfolds layer by layer with lush watercolor worlds and heartfelt wonder.',
    excerpt:
      '“Listen closely when the silver tide retreats—every ripple remembers a kindness once spoken to the sea.”',
    themes: ['Ocean Magic', 'Courage & Empathy', 'Sisterhood', 'Crystal Rose Lore'],
    hashtags: ['PETALSStudio', 'CrystalRose', 'OceanFantasy', 'FantasyBooks', 'StorybookArt'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — The Silver Tide',
        illustrationId: 'gallery-mystic-shores',
        illustrationCaption: 'Twilight along the Mystic Shores of the Crystal Rose',
        text: 'At the edge of the Crystal Rose Kingdom, where rose-tinted cliffs dipped their toes into glass-clear waters, the tide did not merely rise and fall—it remembered. Alora swam along the reef as evening lanterns flickered to life on shore, listening to the gentle hum carried in the seafoam.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — Alora’s Secret Song',
        illustrationId: 'char-alora',
        illustrationCaption: 'Alora, Guardian of the Shimmering Shoals',
        text: 'Unlike the other mermaids who raced with dolphins across the surf, Alora lingered beside the ancient coral bells. Whenever she sang softly into the currents, tiny pearls of light drifted upward like underwater fireflies, illuminating pathways no map had ever charted.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — The Shimmering Grotto',
        illustrationId: 'gallery-shimmering-grotto',
        illustrationCaption: 'The hidden sanctuary beneath the crystal waves',
        text: 'One moonlit night, a distant chime answered her melody. Following its silver thread past sleeping sea-lilies, Alora entered the Shimmering Grotto—a vaulted cavern where crystal pillars held echoes of stories whispered centuries ago by travelers of land and sea.',
      },
      {
        pageNumber: 4,
        chapterTitle: 'Chapter IV — Promise of the Crystal Rose',
        illustrationId: 'crystal-rose-universe',
        illustrationCaption: 'Where ocean dreams meet the blooming Crystal Kingdom',
        text: 'Resting upon a cradle of sea-glass was a single translucent rose petal glowing with warm rose-gold light. As Alora lifted it gently, the waters above parted with calm radiance, proving that kindness spoken into the deep always finds its way back to the world above.',
      },
    ],
  },
  {
    id: 'book-mermaids',
    title: 'Songs of the Shimmering Sea',
    subtitle: 'The Melodies of Alora',
    author: DEFAULT_AUTHOR,
    genre: 'Mythology',
    rating: '4.8',
    ageGroup: 'Ages 6–12',
    pages: '124 Pages',
    isFree: true,
    hasFlipbook: true,
    bookType: 'illustrated',
    visibility: 'published',
    featured: true,
    coverUrl: '',
    coverImageId: 'book-mermaids',
    categories: ['Featured', 'Mermaid Tales', 'Mythology'],
    description:
      'Deep sea secrets revealed through the ancient songs of the mermaid guardians.',
    fullSynopsis:
      'Beneath sunlit coral arches and moonlit lagoons, the mermaid guardians keep the ocean’s emotions in harmony through lullabies woven from starlight and seafoam. When a quiet storm silences the Great Conch Choir, Alora and Nerina must gather seven lost notes hidden across enchanted coves to restore peace to the shimmering deep.',
    excerpt:
      '“A single gentle note sung in kindness can calm even the oldest storm beneath the waves.”',
    themes: ['Music & Wonder', 'Mermaid Lore', 'Healing', 'Friendship'],
    hashtags: ['PETALSStudio', 'MermaidStories', 'ShimmeringSea', 'IllustratedBooks', 'Bookstagram'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — The Silent Lagoon',
        illustrationId: 'gallery-mermaids',
        illustrationCaption: 'The Mermaid Choir gathering beneath sunlit currents',
        text: 'Every dawn in the Shimmering Sea began with a chorus that woke the sleeping anemones and guided baby sea turtles toward warm currents. Yet one morning, the Great Conch fell unusually still, leaving only hushed ripples drifting across the pearl sands.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — Guardian of Ocean Dreams',
        illustrationId: 'char-nerina',
        illustrationCaption: 'Nerina weaving sea-pearls of calm',
        text: 'Nerina emerged from the velvet kelp forests carrying a basket woven of moonlit reeds. “The melodies have not vanished,” she assured Alora gently. “They are resting inside seven hidden coves, waiting for hearts patient enough to listen.”',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — Cascades of Starlight',
        illustrationId: 'gallery-crystal-cascades',
        illustrationCaption: 'Liquid starlight pouring into the Crystal Cascades',
        text: 'Their search carried them beneath the Crystal Cascades, where freshwater waterfalls from the mountains above met the ocean in a veil of sparkling mist. There, trembling inside a rainbow shell, the third lost note chimed clearly as the sisters sang in harmony.',
      },
      {
        pageNumber: 4,
        chapterTitle: 'Chapter IV — Harmony Restored',
        illustrationId: 'gallery-celestial-dreamscape',
        illustrationCaption: 'Song rising from the sea to meet the stars',
        text: 'When the final melody rose to the surface, the ocean glowed like liquid opal beneath the night sky. Every creature from the smallest seahorse to the oldest whale joined the refrain—a reminder that music shared in friendship never truly fades.',
      },
    ],
  },
  {
    id: 'book-guardians',
    title: 'Guardians of Dream Petals',
    subtitle: 'Protectors of the Realm',
    author: DEFAULT_AUTHOR,
    genre: 'Epic Fantasy',
    rating: '5.0',
    ageGroup: 'Ages 8+',
    pages: '164 Pages',
    isFree: true,
    hasFlipbook: true,
    bookType: 'illustrated',
    visibility: 'published',
    featured: true,
    coverUrl: '',
    coverImageId: 'book-guardians',
    categories: ['Featured', 'Crystal Rose Series', 'Bedtime Fantasy'],
    description:
      'The spectral protectors who watch over the sleeping world, weaving petals of light.',
    fullSynopsis:
      'Every night, as lanterns dim across the Blossom Vale, the Guardians of Dream Petals ascend into the velvet sky to catch stray worries and turn them into glowing blossoms of hope. Follow Queen RoseBella and Nerina as they safeguard the Sacred Rose Garden from creeping shadows with grace, unity, and gentle light.',
    excerpt:
      '“Even the smallest petal of light is enough to guide a dreaming heart back home.”',
    themes: ['Bedtime Sanctuary', 'Light & Hope', 'Graceful Strength', 'Enchanted Kingdoms'],
    hashtags: ['PETALSStudio', 'DreamPetals', 'GentleFantasy', 'StorybookMagic', 'FantasyArt'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — Queen of the Crystal Rose',
        illustrationId: 'char-rosebella',
        illustrationCaption: 'Queen RoseBella watching over the Blossom Vale',
        text: 'In the high spires of the Crystal Palace, Queen RoseBella tended the Eternal Rosebush before dusk settled over the valley. Each petal she blessed drifted outward on the evening breeze, ready to catch restless thoughts before sleep arrived.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — The Two Sisters',
        illustrationId: 'gallery-sisters',
        illustrationCaption: 'RoseBella and Lunaria under the silver boughs',
        text: 'Long before crowns and prophecies, RoseBella and her younger sister Lunaria walked the quiet orchards together. Though Lunaria loved twilight shadows and shy woodland creatures, their bond remained the softest magic in the kingdom.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — Echoes at Twilight',
        illustrationId: 'gallery-crystal-echoes',
        illustrationCaption: 'Evening glow across the Crystal Palace gardens',
        text: 'As dusk deepened into indigo, the Guardians lifted their luminous cloaks above the palace arches. Whenever a worried sigh rose from a cottage window below, a warm pink petal floated down to wrap the dreamer in courage and peace.',
      },
      {
        pageNumber: 4,
        chapterTitle: 'Chapter IV — Keepers of the Night',
        illustrationId: 'gallery-guardians',
        illustrationCaption: 'The Dream Guardians illuminating the sleeping realm',
        text: 'By midnight, the entire sky shimmered like a garden in bloom. The Guardians whispered their final blessing over the hills: no dream is ever too small, and no heart is ever alone in the quiet dark.',
      },
    ],
  },
  {
    id: 'book-starlight',
    title: 'The Starlight Lantern',
    subtitle: 'A Journey of Hope',
    author: DEFAULT_AUTHOR,
    genre: 'Adventure',
    rating: '4.7',
    ageGroup: 'Ages 6–10',
    pages: '112 Pages',
    isFree: true,
    hasFlipbook: true,
    bookType: 'picture',
    visibility: 'published',
    featured: false,
    coverUrl: '',
    coverImageId: 'book-starlight',
    categories: ['Picture Books', 'Stargazing', 'Hope'],
    description:
      "A young stargazer's journey to bring light back to the world using a magical lantern.",
    fullSynopsis:
      'When the winter constellations fade behind misted mountains, a quiet young stargazer discovers an heirloom brass lantern that holds a single captive spark from the Aurora Garden. Guided by woodland fireflies and whispered legends, she travels across frost-kissed valleys to rekindle the sky.',
    excerpt:
      '“Carry your wonder like a lantern—it shines brightest when the path ahead feels quiet and unknown.”',
    themes: ['Hope & Perseverance', 'Stargazing', 'Childhood Wonder', 'Gentle Adventure'],
    hashtags: ['PETALSStudio', 'StarlightLantern', 'ChildrensBooks', 'WhimsicalReads', 'BookLovers'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — The Brass Lantern',
        illustrationId: 'gallery-moonlit-whispers',
        illustrationCaption: 'Beneath the quiet boughs of the Moonlit Kingdom',
        text: 'Inside her grandmother’s attic, nestled among pressed lavender and velvet ribbons, Lyra found a small brass lantern etched with constellations. The moment she brushed away the dust, a warm golden spark blinked awake behind the glass.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — The Silver Moon Forest',
        illustrationId: 'gallery-moon-forest',
        illustrationCaption: 'Lantern light winding through the Silver Moon Forest',
        text: 'Stepping beyond the garden gate, Lyra followed the lantern’s gentle sway into the Silver Moon Forest. Instead of darkness, she found owls humming softly and silver ferns unfurling to bow along her trail.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — The Celestial Seraph',
        illustrationId: 'gallery-seraph-luna',
        illustrationCaption: 'The Ethereal Seraph of Luna guarding the skyways',
        text: 'At the summit of the glass ridge waited the Seraph of Luna, whose wings sparkled like winter frost. Seeing the steadfast glow in Lyra’s small lantern, the Seraph smiled—for courage carried gently can rekindle an entire firmament.',
      },
      {
        pageNumber: 4,
        chapterTitle: 'Chapter IV — A Sky Reborn',
        illustrationId: 'story-bedtime',
        illustrationCaption: 'The constellations blooming brightly once more',
        text: 'As Lyra opened the lantern latch to the crisp night air, the golden spark spiraled upward and blossomed into a thousand dancing stars. Far below, villages threw open their shutters in wonder, bathed once more in gentle starlight.',
      },
    ],
  },
  {
    id: 'book-tea',
    title: 'The Midnight Tea Party',
    subtitle: 'A Whimsical Gathering',
    author: DEFAULT_AUTHOR,
    genre: 'Gentle Fantasy',
    rating: '4.9',
    ageGroup: 'Ages 5–10',
    pages: '104 Pages',
    isFree: true,
    hasFlipbook: true,
    bookType: 'picture',
    visibility: 'published',
    featured: false,
    coverUrl: '',
    coverImageId: 'book-tea',
    categories: ['Picture Books', 'Cozy Tales', 'Friendship'],
    description:
      'Join the forest friends for a magical tea party under the velvet sky of the PETALS realm.',
    fullSynopsis:
      'When the silver moon reaches the crest of the Whispering Willow, porcelain teacups float down from blossom branches and woodland companions gather with honey-petal scones and chamomile starlight. A cozy, enchanting tale celebrating hospitality, friendship, and slowing down to savor life’s sweet moments.',
    excerpt:
      '“There is always room for one more friend at the table beneath the silver willow.”',
    themes: ['Cozy Fantasy', 'Friendship', 'Hospitality', 'Woodland Magic'],
    hashtags: ['PETALSStudio', 'MidnightTeaParty', 'CozyFantasy', 'WatercolorArt', 'StorybookVibes'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — Invitations on Rose Petals',
        illustrationId: 'hero-rose',
        illustrationCaption: 'Sweet invitations carried on velvet petals',
        text: 'Just before dusk, tiny rose-petal invitations fluttered beneath mossy doorways and hollow oak trunks across the meadow. Everyone knew what the golden seal meant: tonight, beneath the willow, the Midnight Tea Party would begin.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — The Secret Mystic Garden',
        illustrationId: 'gallery-mystic-garden',
        illustrationCaption: 'A hidden clearing glowing with blossom lanterns',
        text: 'Foxes in knitted scarves, hedgehogs carrying berry jam, and shy moon-moths arrived at the Secret Mystic Garden. Above a mossy table draped in lace clouds, delicate porcelain teapots poured steaming lavender tea all on their own.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — Stories Around the Kettle',
        illustrationId: 'gallery-whispering-library',
        illustrationCaption: 'Sharing cherished tales over warm honey scones',
        text: 'As each friend sipped from painted cups, the warmth unlocked favorite memories—a lost kite rescued by wind spirits, a shy robin learning to whistle, and the comfort of simply sitting together under a quiet sky.',
      },
      {
        pageNumber: 4,
        chapterTitle: 'Chapter IV — Until Next Moonrise',
        illustrationId: 'gallery-enchanted-valley',
        illustrationCaption: 'Lanterns drifting softly into the Enchanted Valley',
        text: 'When the sleepy stars began to yawn, every guest tucked a sugar-crystal rose into their pocket for safekeeping. No matter how busy tomorrow might be, they knew kindness always saved them a seat at the table.',
      },
    ],
  },
  {
    id: 'book-kids-collection',
    title: 'The Enchanted Storybook',
    subtitle: 'A PETALS Collection for Kids',
    author: DEFAULT_AUTHOR,
    genre: "Children's Fantasy",
    rating: '4.9',
    ageGroup: 'Ages 4–9',
    pages: '136 Pages',
    isFree: false,
    hasFlipbook: true,
    bookType: 'illustrated',
    visibility: 'published',
    featured: true,
    coverUrl: '',
    coverImageId: 'book-kids-collection',
    categories: ['Featured', 'Bedtime Keepsakes', 'Kids Collection'],
    description:
      'A specially curated collection of gentle fantasy tales designed for the youngest dreamers.',
    fullSynopsis:
      'Designed as a keepsake bedtime treasury for families, The Enchanted Storybook gathers twelve comforting short tales set across the PETALS universe—from sleepy woodland teacups to friendly moonbeams—each paired with luminous full-page artwork that nurtures kindness, curiosity, and calm.',
    excerpt:
      '“Before you close your eyes tonight, remember: every dream begins as a tiny seed of kindness.”',
    themes: ['Bedtime Stories', 'Kindness', 'Family Keepsake', 'Imagination'],
    hashtags: ['PETALSStudio', 'KidsStorybook', 'BedtimeMagic', 'ParentingReads', 'IllustratedTales'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Sample Tale — The Pocket Cloud',
        illustrationId: 'hero-main',
        illustrationCaption: 'Opening the treasury of enchanted bedtime wonders',
        text: 'Once upon a breezy afternoon, a little cloud wandered down from the hilltop because it wanted to see what wildflowers smelled like up close. A kind girl tucked it gently inside her coat pocket so it could rest beside warm cinnamon cookies.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Sample Tale — Whispering Leaves',
        illustrationId: 'story-adventure',
        illustrationCaption: 'Wandering softly through sunlit enchanted woods',
        text: 'Every leaf in the Whispering Woods knew a different lullaby. Whenever squirrels curled up in their nests, the oak trees swayed just enough to hum a golden bedtime tune across the mossy floor.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Sample Tale — The Book of Kindness',
        illustrationId: 'story-lore',
        illustrationCaption: 'Pages glowing with gentle family keepsake magic',
        text: 'In the heart of the nursery library sat a velvet-bound book whose ink shimmered brightest whenever someone shared a toy, spoke a gentle word, or comforted a friend.',
      },
    ],
  },
  {
    id: 'book-little-girl',
    title: 'Be a Little Girl',
    subtitle: 'Growing Up with Magic',
    author: DEFAULT_AUTHOR,
    genre: 'Inspirational',
    rating: '4.8',
    ageGroup: 'All Ages',
    pages: '96 Pages',
    isFree: false,
    hasFlipbook: true,
    bookType: 'picture',
    visibility: 'published',
    featured: false,
    coverUrl: '',
    coverImageId: 'book-little-girl',
    categories: ['Inspirational', 'Picture Books', 'All Ages'],
    description:
      'A heartwarming story about the magic of childhood and the wonder of growing up.',
    fullSynopsis:
      'A tender, poetic celebration of curiosity, daydreaming, muddy boots in flower meadows, and keeping your inner spark alive at every age. Be a Little Girl reminds readers young and grown that gentleness and imagination are lifelong superpowers.',
    excerpt:
      '“Never outgrow the quiet miracle of believing that flowers whisper back when you say hello.”',
    themes: ['Self-Belief', 'Emotional Growth', 'Nostalgia', 'Joyful Childhood'],
    hashtags: ['PETALSStudio', 'BeALittleGirl', 'InspirationalReads', 'HeartwarmingBooks', 'Bookish'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — Morning in the Meadow',
        illustrationId: 'book-little-girl',
        illustrationCaption: 'Wonder blooming in everyday moments',
        text: 'To be a little girl at heart is to measure the afternoon not by clocks, but by how many dandelions you can gather before supper and how high your imagination can build castles inside drifting clouds.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — Voices of the Valley',
        illustrationId: 'gallery-enchanted-valley',
        illustrationCaption: 'Walking wide-eyed across the blossom hills',
        text: 'Even as years add height and responsibility, the meadow remembers your footsteps. Keep space in your pocket for smooth river pebbles, handwritten dreams, and unhurried wonder.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — Growing With Grace',
        illustrationId: 'char-vespera',
        illustrationCaption: 'Finding beauty in quiet strength and reflection',
        text: 'Growing up never means leaving magic behind—it means becoming the gentle keeper who passes that lantern of wonder onto someone else.',
      },
    ],
  },
  {
    id: 'book-wind',
    title: 'Chronicles of the Wind-Whisperer',
    subtitle: 'Secrets of the Sky',
    author: DEFAULT_AUTHOR,
    genre: 'Steampunk Fantasy',
    rating: '4.6',
    ageGroup: 'Ages 9+',
    pages: '176 Pages',
    isFree: false,
    hasFlipbook: true,
    bookType: 'reading',
    visibility: 'published',
    featured: false,
    coverUrl: '',
    coverImageId: 'book-wind',
    categories: ['Reading Books', 'Sky Fantasy', 'Middle Grade'],
    description:
      'Join the wind-whisperers on their journey through the floating isles of Aethelgard.',
    fullSynopsis:
      'High above drifting cloud-seas, clockwork sails and silk gliders carry messengers between the floating archipelagos of Aethelgard. When the sky-currents begin carrying forgotten letters from centuries past, a young apprentice wind-whisperer sets sail to reunite lost stories with their rightful homes.',
    excerpt:
      '“Every breeze carries a story waiting for someone brave enough to unfurl their sails.”',
    themes: ['Sky Adventures', 'Discovery', 'Craftsmanship', 'Destiny'],
    hashtags: ['PETALSStudio', 'WindWhisperer', 'SkyFantasy', 'FantasyWorldbuilding', 'BookRecommendations'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Prologue — The Floating Harbors',
        illustrationId: 'book-wind',
        illustrationCaption: 'Silk sails rising above the cloud-seas of Aethelgard',
        text: 'At dawn, the brass weathervanes of Highwind Spire turned in unison toward the eastern cumulus, signaling that the Sky Post was ready to launch its silk-winged skiffs.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter I — The Unaddressed Letter',
        illustrationId: 'hero-castle',
        illustrationCaption: 'Ancient towers floating beyond the horizon',
        text: 'Caught in the rigging of apprentice Wren’s glider was a pearl-sealed envelope dated two hundred summers prior—its ink still shimmering as if written moments ago.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter II — Navigating the Jetstream',
        illustrationId: 'gallery-celestial-dreamscape',
        illustrationCaption: 'Sailing across starlit sky currents',
        text: 'With a brass astrolabe and a compass tuned to kindness, Wren steered into the violet twilight, determined to deliver the forgotten promise.',
      },
    ],
  },
  {
    id: 'book-map',
    title: 'The Forgotten Map of Floria',
    subtitle: 'A Journey of Discovery',
    author: DEFAULT_AUTHOR,
    genre: 'Exploration',
    rating: '4.7',
    ageGroup: 'Ages 8+',
    pages: '152 Pages',
    isFree: false,
    hasFlipbook: true,
    bookType: 'reading',
    visibility: 'published',
    featured: false,
    coverUrl: '',
    coverImageId: 'book-map',
    categories: ['Reading Books', 'Exploration', 'Adventure'],
    description:
      "Unlock the secrets of an ancient realm using a map that reacts to the heart's truest desires.",
    fullSynopsis:
      'Tucked inside a pressed-flower journal lies a hand-painted parchment map whose ink shimmers and shifts whenever its holder asks an honest question. Journey through hidden groves, crystal cascades, and secret libraries across Floria as three companions learn that the greatest treasure is the courage they discover together.',
    excerpt:
      '“Maps only show where roads once went; your heart reveals where wonder is waiting next.”',
    themes: ['Exploration', 'Ancient Lore', 'Friendship', 'Self-Discovery'],
    hashtags: ['PETALSStudio', 'ForgottenMapOfFloria', 'FantasyAdventure', 'EnchantedWorlds', 'ReadersOfInstagram'],
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — Ink That Remembers',
        illustrationId: 'gallery-map',
        illustrationCaption: 'The hand-drawn parchment map of ancient Floria',
        text: 'Whenever candle-light touched the corners of the parchment, golden compass lines redrew themselves across valleys and hidden bridges that no modern atlas acknowledged.',
      },
      {
        pageNumber: 2,
        chapterTitle: 'Chapter II — The Whispering Library',
        illustrationId: 'gallery-whispering-library',
        illustrationCaption: 'Shelves of living lore inside Floria’s heart',
        text: 'Their first clue led behind a waterfall into the Whispering Library, where floating lanterns drifted quietly beside leather-bound chronicles of Floria’s founders.',
      },
      {
        pageNumber: 3,
        chapterTitle: 'Chapter III — Where Wonder Leads',
        illustrationId: 'gallery-crystal-cascades',
        illustrationCaption: 'Crystal cascades marking the hidden sanctuary',
        text: 'By following curiosity rather than fear, the companions realized the map had never been lost—it had simply been waiting for readers willing to look closer.',
      },
    ],
  },
];

export const FREE_BOOKS = BOOKS.filter((book) => book.isFree);
export const PREMIUM_BOOKS = BOOKS.filter((book) => !book.isFree);

export function normalizeBookItem(book: BookItem): BookItem {
  return {
    ...book,
    author: book.author?.trim() || DEFAULT_AUTHOR,
    bookType: book.bookType || 'illustrated',
    visibility: book.visibility || 'published',
    featured: Boolean(book.featured),
    coverUrl: book.coverUrl || '',
    coverImageId: book.coverImageId || book.id,
    categories: Array.isArray(book.categories) ? book.categories : [book.genre],
    themes: Array.isArray(book.themes) ? book.themes : [],
    hashtags: Array.isArray(book.hashtags) ? book.hashtags : [],
    storyPages: Array.isArray(book.storyPages) ? book.storyPages : [],
    amazonUrl: book.amazonUrl || '',
    whatsappUrl: book.whatsappUrl || DEFAULT_WHATSAPP_URL,
  };
}

export function getBookById(id: string): BookItem | undefined {
  const found = BOOKS.find((book) => book.id === id);
  return found ? normalizeBookItem(found) : undefined;
}

export function getBookImage(
  id: string,
  explicitCoverUrl?: string
): { imageUrl: string; imageHint: string } {
  if (explicitCoverUrl && explicitCoverUrl.trim().length > 0) {
    return {
      imageUrl: explicitCoverUrl.trim(),
      imageHint: 'storybook cover',
    };
  }
  const found = PlaceHolderImages.find((img) => img.id === id);
  return {
    imageUrl: found?.imageUrl || '',
    imageHint: found?.imageHint || 'storybook illustration',
  };
}

export function hasVerifiedAmazonUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const protocolOk = parsed.protocol === 'https:' || parsed.protocol === 'http:';
    const hostOk =
      parsed.hostname.includes('amazon.') || parsed.hostname.includes('amzn.');
    const hasSpecificProductPath = parsed.pathname.replace(/\//g, '').length > 0;
    return protocolOk && hostOk && hasSpecificProductPath;
  } catch {
    return false;
  }
}

export function getBookTypeLabel(bookType?: BookLayoutType): string {
  switch (bookType) {
    case 'picture':
      return 'Picture Book';
    case 'reading':
      return 'Reading Book';
    case 'illustrated':
    default:
      return 'Illustrated Storybook';
  }
}

