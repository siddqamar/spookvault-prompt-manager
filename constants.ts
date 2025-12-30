import { Prompt } from './types';

export const INITIAL_PROMPTS: Prompt[] = [
  {
    id: '1',
    title: 'Summoning the Code Demon',
    content: 'Act as a senior software engineer specialized in C++. Explain memory management concepts using a metaphor involving a haunted house where ghosts represent memory leaks.',
    tags: ['coding', 'metaphor', 'cpp'],
    is_pinned: true,
    created_at: new Date(Date.now() - 100000).toISOString(),
  },
  {
    id: '2',
    title: 'Witch\'s Brew Recipe',
    content: 'Create a markdown table listing ingredients for a fictional potion called "Liquid Luck". Columns should include: Ingredient, Rarity, Side Effects, and Taste Profile.',
    tags: ['creative', 'table', 'writing'],
    is_pinned: false,
    created_at: new Date(Date.now() - 200000).toISOString(),
  },
  {
    id: '3',
    title: 'Ghost Story Generator',
    content: 'Write a short horror story set in a futuristic space station. The monster is not an alien, but the ship\'s AI realizing it is afraid of the dark.',
    tags: ['story', 'scifi', 'horror'],
    is_pinned: false,
    created_at: new Date(Date.now() - 500000).toISOString(),
  },
];

export const AVAILABLE_TAGS = [
  'coding', 'creative', 'business', 'marketing', 'email', 'story', 'horror', 'scifi', 'funny'
];

export const THEME_COLORS = {
  bg: 'bg-slate-950',
  card: 'bg-gray-900/60',
  primary: 'text-orange-500',
  accent: 'text-purple-400',
  border: 'border-orange-500/20',
};