/**
 * What the player sees while performing the Waking, one part at a time. The first time, they are on
 * their own. This is a secret until then, so nothing before it may give it away.
 */
export const WAKING_SCENE: string[] = [
  'The nine circles light up one after another, from the widest to the smallest, until you’re kneeling in the middle of a great ring of light. You’d expected it to burn. It’s only warm.',
  'The nine gifts sink into the ground without a sound. Down in the valleys, people have come out of their houses in their nightshirts to watch the hill. Up here, Arden is holding Nell’s hand, and Linnet is holding your book open at the right page.',
  'Now you can feel the old maker under the hill. They’ve held up the whole world since the first morning, and they have no strength left. For years they’ve been falling asleep. Every wisp that you’ve ever followed was one of their dreams.',
  '“I’ve come to help,” you tell them. “Lean on me.” They open both eyes, and look at you for a long time. “You’re strong enough,” they say. “Then I can stop now.”',
  'And they let go. You only meant to hold them up until morning. Now the whole world is falling, and there’s nobody else to catch it, so you do. You’d never have thought that a person could. But every circle that you drew has made you stronger, and you can hold it.',
  'There’s only the word left to say. For weeks you’ve been afraid of getting it wrong. But the word is your own name, the one that you wrote in the ninth circle, and you’ve known it all your life.',
  'You say it, and all the lamps in the nine valleys light up at once. {Keepsake} is lying beside you in the grass, and it lights up too.',
  'You open your eyes, and you can see every one of them.',
];

/** The part of the scene that ends with the player saying their name, counted from 0. */
export const NAME_PART = 5;

/** What is different when there are gods in the lodge already. */
export const laterScene = (newest: string): string[] =>
  WAKING_SCENE.map((text, index) => LATER_PARTS[index]?.replace('{new}', newest) ?? text);
const LATER_PARTS: Record<number, string> = {
  3: '“I’ve come to help,” you tell them. They open both eyes and look at you, and then at everybody who’s standing behind you. “You’re not on your own,” they say. They sound very glad. “Then I can stop now.”',
  4: 'And they let go. The whole world begins to fall, and you catch it. It’s as heavy as it ever was. But this time you don’t have to hold it by yourself, because {new} has got hold of the other end.',
  7: 'You open your eyes, and you can see every one of them. There’s a light on in the lodge as well, where somebody is putting out one more chair.',
};
