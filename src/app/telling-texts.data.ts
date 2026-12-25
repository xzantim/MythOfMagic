/** What Linnet used to write a part of her book, and how old she was. */
export interface TellingPart {
  name: string;
  about: string;
}

/** A page of Linnet's book. The player gets it for finishing the telling with the same id. */
export interface TellingText {
  /** How Linnet would sell it to somebody who hasn't heard it. */
  pitch: string;
  page: string[];
}

/** One part for each three tellings, in the order of the tellings. */
export const TELLING_PARTS: TellingPart[] = [
  { name: 'In pencil', about: 'Linnet is nine.' },
  { name: 'In ink', about: 'Linnet is twenty-six, and hardly ever at home.' },
  { name: 'On the back of the school register', about: 'Linnet is fifty-one, and teaches.' },
  { name: 'In very large letters', about: 'Linnet has stopped counting.' },
];

export const TELLING_TEXTS: Record<string, TellingText> = {
  bees: {
    pitch: '“She does it all by herself, out of the garden, and she’s cross.”',
    page: [
      'I’ve got a pencil now so I’m doing this properly. Once there was a maker and she had bees. She didn’t need magic because she had a garden, and she didn’t need help because she said so.',
      'Arden says the real one was called Nan, and it went badly because she never told anybody. So in mine somebody knocks. She says go away. They don’t, and it’s raining, so she has to let them in. That’s the end.',
      'I told it to the chickens first. Then I told it to you. You were being the wind at the time, but I could tell you liked it.',
    ],
  },
  sacks: {
    pitch: '“There are forty of them, and they haven’t got one good hammer.”',
    page: [
      'This one has forty people in it. I’ve put a list of their names at the back, because Hester says I can’t have forty people who are all called Fennimore.',
      'They build the whole thing with their hands, and they argue. There’s a giant in the loft who takes the flour. When I told it in the barn the little ones wanted him caught, and I said he was only hungry. Somebody’s dad said that’s what they all say, and then there was a row.',
      'So now they give him a bun. It makes it longer, but nobody shouts.',
    ],
  },
  paws: {
    pitch: '“It has to be perfect, and there’s a cat.”',
    page: [
      'A potter makes a ring out of clay, and it isn’t good enough, so they make another one. They do that eleven times. I used to do all eleven, but by the sixth people were getting their coats. Nell says to do three and wave my hand about for the rest.',
      'Then the cat walks on it while it’s wet. That’s the best part. I do the feet with my fingers.',
      'The potter looks at the paw marks for a long time. I haven’t worked out how to say what they’re thinking, so I just do the face.',
    ],
  },
  thirty: {
    pitch: '“She’s in thirty places at once. I’ve only been to eleven of them.”',
    page: [
      'I’m writing this on a wall in the sixth valley with my feet in a stream. I’ve told this one in four villages since March, and in every one of them they’ve shown me where the toll house stood. It can’t have been in all four. But it’s about a woman who was in thirty places at once, so I’ve stopped arguing.',
      'Last night a boy asked how she knew which one was really her. I said it was whichever one could smell the soup. I’d only just made that up, and I had to stop for a minute, because I could have told him what kind of soup it was, and whose kitchen.',
      'I’m starting for home in the morning.',
    ],
  },
  notches: {
    pitch: '“He cuts a notch in the post for every night. It’s better than it sounds.”',
    page: [
      'Hester’s not well. I’ve moved my bed into her kitchen, and at night I tell her the one about the shepherd who sat up with the boy. She knows it better than I do. If I try to skip any of the nights, she says, “Sixty-one,” without opening her eyes.',
      'I did ask you. You said there was nothing there to mend, she’s only old, and you’d sit up with us if we liked. So you’ve been in the lamp all week, and it hasn’t once needed filling.',
      'I was going to change the ending. In mine the boy gets better too quickly. But she likes it the way it is, so I’ve left it alone.',
    ],
  },
  rain: {
    pitch: '“She tells the rain to stop. Then she has to say sorry to it.”',
    page: [
      'It hasn’t rained for five weeks, not since the funeral. Everybody has noticed, and nobody likes to say anything. So I went down to the market and got up on the barrel, the way I used to, and told the one about the weaver who shouted at the rain and wished she hadn’t. I told it rather loudly, in case you were busy.',
      'It started about halfway through. Nobody went indoors. Somebody had brought their pots out, for the noise.',
      'You don’t have to say anything. I’ve left her cup on the bench.',
    ],
  },
  clouds: {
    pitch: '“He’s waiting for the perfect night, and his wife has made a pie.”',
    page: [
      'There are twenty-six of them in the class this year, and not one of them would start. They wanted to know if they had the right sort of paper. So I put the chalk down and told them about the astronomer, who had worked out which night would be best for it, and then it was cloudy.',
      '“Why didn’t his wife tell him?” said the girl by the stove. I said she had. She’d written it down the side of his notes in green, and he never read what was down the side.',
      'That got them going. I’ve had twenty-six stories in, and nineteen of them have a wife who’s right about everything.',
    ],
  },
  scraped: {
    pitch: '“Somebody scraped the name out. I’ll tell you who, but you have to be nice about it.”',
    page: [
      'I always used to leave Arden out of it. I thought that was kinder, and I think Arden did too. Then a boy in the third row held the page up to the window and asked who’d scraped it, and I said I’d find out.',
      'So I went up the hill and asked if I could tell them. We’d peeled two bowls of potatoes before I got an answer. The next day Arden came down to the school and told it instead of me, all of it, standing next to the coat pegs in a very small voice.',
      'It was quiet for a bit after that. Then the same boy asked what happened to the knife. It turns out they use it for the potatoes.',
    ],
  },
  play: {
    pitch: '“Every single one of them has a line, and every line is an objection.”',
    page: [
      'We did it as a school play. There are forty children and they all wanted to be in it, so it had to be the Mill Company. Nell made the giant out of a ladder and two curtains. He was very good until he had to sit down.',
      'It went wrong in the second half. The boy with the word “Carried” had gone to the privy, and nothing could happen until somebody said it. So they waited. Thirty-nine of them stood there in their paper hats and waited for him, for about four minutes, and nobody in the hall so much as coughed.',
      'Then he came back and said it, and I thought the roof would come off. I’ve written the wait in for next year.',
    ],
  },
  cups: {
    pitch: '“It’s the first one I ever told. I had it wrong.”',
    page: [
      'I don’t take the book with me now when I tell one. I can’t see it, for a start. I know where the pages turn, though, and I leave a gap there.',
      'When I was nine I told this one to the chickens. I thought it was about a cross old woman who needed somebody to knock. I’ve done a good deal of knocking since then, and stood about on a lot of doorsteps in the wet, listening to people tell me to go away.',
      'She had two cups on her shelf, you said, and only one of them had ever been used. I never thought until last week to wonder who she’d bought the other one for.',
    ],
  },
  sheep: {
    pitch: '“You tell this one. I’ll just sit here.”',
    page: [
      'I’m up at all hours these days. It’s nothing magical, it’s my knees. I put a shawl on and go round the lamps, and you come with me, and we don’t say very much.',
      'Last night I asked you for a story, for a change. You told me the one about the shepherd who’d sat up for so long that he’d forgotten you can take turns. You did the sheep as well. You hold up nine valleys and all their weather, and you can’t do a sheep.',
      'Then you said it was cold, and I should go in, and you’d manage from there. So I did, and I slept until noon.',
    ],
  },
  pencil: {
    pitch: '“Don’t look at me. I only know it up to here.”',
    page: [
      'They’ve asked me to write out the proper version, for the library. I told them there are eleven, and those are only the ones I can remember before breakfast.',
      'But I went through the book with somebody to read it to me, and we put them in order. She’s from two doors down, and she’s seven. She stopped me at the bees. “That isn’t how it goes,” she said.',
      'So I asked her how it does go, and I’ve given her the pencil. She holds it in her fist. You might bring the lamp a bit closer.',
    ],
  },
};
