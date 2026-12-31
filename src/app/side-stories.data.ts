/** The id of a chain of quests, the Long Stair, the animated tools, or one of the works. */
export type SideStoryId = string;

/** One more paragraph in a chapter, for a player who has finished a side story. */
interface SideMention {
  story: SideStoryId;
  chapter: string;
  /** Before which of the chapter's own paragraphs it comes, counted from 0. */
  at: number;
  text: string;
}

/** What became of the people in the side stories. In one chapter, they're in the order of their places. */
export const SIDE_MENTIONS: SideMention[] = [
  {
    story: 'tools',
    chapter: 'The workshop at the end',
    at: 4,
    text: 'It won’t sit near the tools you’ve woken, though. “We had those,” it says. “They were so useful. Everybody had one, and then everybody had four. Nobody wondered why we were all going to bed so early.” You ask if the tools did it. “No,” it says. “I don’t think so. But it’s a funny thing to see from this side.”',
  },
  {
    story: 'lamp',
    chapter: 'Nine lamps',
    at: 4,
    text: 'Bettany’s sixty-first lamp is burning at the end of the old road. A very old woman comes up out of the hill towards it, with a lamplighter’s pole over her shoulder. “B. Croft,” she says, and holds out her hand. “B. Croft,” says Bettany. “You left it on,” says the old woman. “I could see it from my window.”',
  },
  {
    story: 'work.plants',
    chapter: 'A night of yours',
    at: 2,
    text: 'The apothecary comes round in the evenings with a basket. There’s no cure for this sleep in it. But there’s balm for dry lips and salve for sore backs, and all of it is made from your plants. “They’ll be stiff when they wake up,” says the apothecary. “I can do something about that, at least.”',
  },
  {
    story: 'club',
    chapter: 'Practice',
    at: 1,
    text: '“That’s what I said,” says Edda, who is under the table with a hen. She’s brought the notebook of the Finding-Out Club. On the last page it says that somebody is very tired, and that somebody should help them. She only didn’t know who it was. She licks her pencil and writes underneath: “It’s the maker. We’re on our way.”',
  },
  {
    story: 'blanket',
    chapter: 'Practice',
    at: 3,
    text: 'Sorrel has only one question. “Are their feet cold?” she asks. You say they are. She goes home without another word, and comes back with the blue blanket over both arms and a good deal of it trailing down the lane. “Then I know who it’s for,” she says. It takes four of you to carry it down. It’s long enough.',
  },
  {
    story: 'work.metals',
    chapter: 'Good advice',
    at: 1,
    text: 'The lamps in the village burn until noon now, and Bettany hasn’t had to fill one for weeks. Your mana runs down to every street in its channels, and the ore in them keeps it from seeping away. “I only have to light them,” she says. “And tell them they’re doing well.”',
  },
  {
    story: 'work.wood',
    chapter: 'Nine valleys lend a hand',
    at: 2,
    text: 'They’re standing on the log road, two by two. It was built so that people could get up here in any weather, but nobody had expected all of them at once. It holds. Only the carter is complaining. He says that they’re blocking the road.',
  },
  {
    story: 'stair',
    chapter: 'The Waking',
    at: 3,
    text: 'Behind the weavers’ hall, a young woman with chalk on her sleeves is sitting beside her mother’s bed. Her mother opens her eyes. “There you are, Isaura,” she says. “I called you for supper.” Isaura says she was only going to do one more. Then she takes off her coat, and sits down to eat.',
  },
];

/** The words of a chapter, with what it says about the side stories that the player has finished. */
export function withSideStories(title: string, text: string[], finished: SideStoryId[]): string[] {
  const mentions = SIDE_MENTIONS.filter(
    ({ story, chapter }) => chapter === title && finished.includes(story),
  );
  if (mentions.length === 0) return text;
  return [...text, ''].flatMap((paragraph, index) => [
    ...mentions.filter(({ at }) => at === index).map((mention) => mention.text),
    ...(index < text.length ? [paragraph] : []),
  ]);
}
