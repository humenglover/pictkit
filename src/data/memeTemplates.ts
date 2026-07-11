export interface MemeTemplate {
  id: string
  name: string
  category: 'hot' | 'funny' | 'animal' | 'classic' | 'trending'
  /** Placeholder image URL — replace with real template URLs */
  image: string
  width: number
  height: number
}

/**
 * 20+ popular meme templates.
 * Images use picsum.photos placeholders. Replace with real template URLs in production.
 */
export const memeTemplates: MemeTemplate[] = [
  // ── Hot ──
  { id: 'drake', name: 'Drake Hotline Bling', category: 'hot', image: 'https://picsum.photos/seed/drake/600/500', width: 600, height: 500 },
  { id: 'distracted', name: 'Distracted Boyfriend', category: 'hot', image: 'https://picsum.photos/seed/distracted/600/500', width: 600, height: 500 },
  { id: 'think', name: 'Roll Safe Think', category: 'hot', image: 'https://picsum.photos/seed/think/600/500', width: 600, height: 500 },
  { id: 'one-does-not', name: 'One Does Not Simply', category: 'hot', image: 'https://picsum.photos/seed/onedoes/600/500', width: 600, height: 500 },
  { id: 'change-mind', name: 'Change My Mind', category: 'hot', image: 'https://picsum.photos/seed/changemind/600/500', width: 600, height: 500 },

  // ── Funny ──
  { id: 'cat', name: 'Woman Yelling at Cat', category: 'funny', image: 'https://picsum.photos/seed/cat/600/500', width: 600, height: 500 },
  { id: 'doge', name: 'Doge', category: 'funny', image: 'https://picsum.photos/seed/doge/600/500', width: 600, height: 500 },
  { id: 'surprised', name: 'Surprised Pikachu', category: 'funny', image: 'https://picsum.photos/seed/pika/600/500', width: 600, height: 500 },
  { id: 'this-is-fine', name: 'This Is Fine', category: 'funny', image: 'https://picsum.photos/seed/fine/600/500', width: 600, height: 500 },
  { id: 'two-buttons', name: 'Two Buttons', category: 'funny', image: 'https://picsum.photos/seed/buttons/600/500', width: 600, height: 500 },

  // ── Animal ──
  { id: 'grumpy-cat', name: 'Grumpy Cat', category: 'animal', image: 'https://picsum.photos/seed/grumpy/600/500', width: 600, height: 500 },
  { id: 'monkey', name: 'Side-Eye Monkey', category: 'animal', image: 'https://picsum.photos/seed/monkey/600/500', width: 600, height: 500 },
  { id: 'dog-side', name: 'Confused Dog', category: 'animal', image: 'https://picsum.photos/seed/dogside/600/500', width: 600, height: 500 },
  { id: 'bird', name: 'Angry Bird', category: 'animal', image: 'https://picsum.photos/seed/angrybird/600/500', width: 600, height: 500 },

  // ── Classic ──
  { id: 'bad-luck', name: 'Bad Luck Brian', category: 'classic', image: 'https://picsum.photos/seed/badluck/600/500', width: 600, height: 500 },
  { id: 'fry', name: 'Futurama Fry', category: 'classic', image: 'https://picsum.photos/seed/fry/600/500', width: 600, height: 500 },
  { id: 'wonka', name: 'Condescending Wonka', category: 'classic', image: 'https://picsum.photos/seed/wonka/600/500', width: 600, height: 500 },
  { id: 'grumpy-lady', name: 'Grumpy Lady Cat', category: 'classic', image: 'https://picsum.photos/seed/grumpylady/600/500', width: 600, height: 500 },

  // ── Trending ──
  { id: 'bernie', name: 'Bernie Mittens', category: 'trending', image: 'https://picsum.photos/seed/bernie/600/500', width: 600, height: 500 },
  { id: 'galaxy-brain', name: 'Galaxy Brain', category: 'trending', image: 'https://picsum.photos/seed/galaxy/600/500', width: 600, height: 500 },
  { id: 'yes-no', name: 'Yes / No Brain', category: 'trending', image: 'https://picsum.photos/seed/yesno/600/500', width: 600, height: 500 },
  { id: 'trump-notes', name: 'Trump Notes', category: 'trending', image: 'https://picsum.photos/seed/trumpnotes/600/500', width: 600, height: 500 },
]

export const templateCategories = [
  { id: 'all' as const, key: 'category_all' },
  { id: 'hot' as const, key: 'category_hot' },
  { id: 'funny' as const, key: 'category_funny' },
  { id: 'animal' as const, key: 'category_animal' },
  { id: 'classic' as const, key: 'category_classic' },
  { id: 'trending' as const, key: 'category_trending' },
] as const
