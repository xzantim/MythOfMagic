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
  { name: 'Written in pencil', about: 'Linnet is nine years old.' },
  {
    name: 'Written in ink',
    about: 'Linnet is twenty-six, and travels from valley to valley to tell her stories.',
  },
  {
    name: 'Written on the back of the school register',
    about: 'Linnet is fifty-one, and she’s a teacher.',
  },
  { name: 'Written in very large letters', about: 'Linnet is an old woman, and her eyes are bad.' },
];

export const TELLING_TEXTS: Record<string, TellingText> = {
  bees: {
    pitch: '“She does it all by herself, out of the garden, and she’s cross.”',
    page: [
      'I’ve got a pencil now so I’m writing them down properly. Once there was a maker and she kept bees. She didn’t use any magic because she had a garden, and she didn’t ask anyone for help because she thought she didn’t need any.',
      'Arden says the real one was called Nan, and it went wrong because she never told anybody about the ritual. So I changed it. In mine a neighbour knocks on the door. She says go away. But it’s raining and he won’t go, so she has to let him in, and then he helps her. That’s the end.',
      'I practised it on the chickens first. Then I told it to you. I couldn’t see you, but it got windy when I finished, and I think that was you clapping.',
    ],
  },
  sacks: {
    pitch: '“There are forty of them, and they haven’t got one good hammer.”',
    page: [
      'This story has forty people in it. I’ve put a list of all their names at the back, because Hester says that I can’t have forty people who are all called Fennimore.',
      'They build everything by hand, and they argue all the time. There’s a giant in the loft who steals their flour. When I told it in the barn, the little ones wanted him to be caught. I said that he was only hungry, and then the grown-ups started to argue about it too.',
      'So I put in a new bit, where they give him a bun and he stops stealing. It makes the story longer, but everybody’s happy with it.',
    ],
  },
  paws: {
    pitch: '“It has to be perfect, and there’s a cat.”',
    page: [
      'A potter makes a ring out of clay. It isn’t good enough, so they smash it and make another one, and they do that eleven times. I used to tell all eleven, but people started to go home after the sixth. Nell says that I should tell three and say that the rest were the same.',
      'Then the cat walks across the last ring while it’s still wet. That’s the best part. I do the paws with my fingers.',
      'The potter looks at the paw marks for a long time and decides to keep it. I haven’t found the right words yet for what they’re thinking. For now I just pull the face.',
    ],
  },
  thirty: {
    pitch: '“She’s in thirty places at once. I’ve only been to eleven of them.”',
    page: [
      'I’m writing this on a wall in the sixth valley, with my feet in a stream. Since March I’ve told this story in four different villages, and in every one of them somebody has shown me the place where the toll house stood. They can’t all be right. But it’s a story about a woman who was in thirty places at once, so perhaps they are.',
      'Last night a boy asked me how she knew which of the thirty was really her. I said it was the one who missed home. I’d only just thought of that, and then I had to stop for a moment, because I haven’t been home since the spring.',
      'I’m starting back in the morning.',
    ],
  },
  notches: {
    pitch: '“He cuts a notch in the post for every night. It’s better than it sounds.”',
    page: [
      'Hester is ill. I’ve moved my bed into her kitchen, and at night I tell her the story of the shepherd who sat up with his sick boy for sixty-one nights. She knows it better than I do. If I try to skip a few of the nights, she says, “Sixty-one,” without opening her eyes.',
      'I asked you if you could make her better. You said that she isn’t ill, she’s only very old, and that you’d sit up with us if we wanted. You’ve been in the lamp by her bed all week. It hasn’t gone out once, and we haven’t had to fill it.',
      'I was going to change the ending, because the boy gets better too quickly. But she likes it the way it is, so I’ve left it alone.',
    ],
  },
  rain: {
    pitch: '“She tells the rain to stop. Then she has to say sorry to it.”',
    page: [
      'It hasn’t rained for five weeks, not since Hester’s funeral. Everybody has noticed it, and nobody likes to mention it to you. So I went down to the market, climbed up on the barrel, the way I used to, and told the story of the weaver who ordered the rain to stop and was sorry afterwards. I told it as loudly as I could, so that you’d hear.',
      'The rain started when I was halfway through. Nobody went indoors. They all stayed and got wet with me until the story was finished.',
      'I know that you miss her. So do I. I’ve left her cup on the bench for you.',
    ],
  },
  clouds: {
    pitch: '“He’s waiting for the perfect night, and his wife has made a pie.”',
    page: [
      'There are twenty-six children in the class this year. I asked them to write a story, and not one of them would start, because they were afraid of doing it wrong. So I put down the chalk and told them about the astronomer, who spent forty-one years waiting for the perfect night for his ritual, and by then it was too late.',
      '“Why didn’t his wife tell him to get on with it?” asked the girl by the stove. I said that she had. She’d written it in the margin of his notes, in green, and he never read what was in the margins.',
      'After that they all started writing. I’ve read twenty-six stories tonight, and in nineteen of them there’s a wife who is right about everything.',
    ],
  },
  scraped: {
    pitch: '“Somebody scraped the name out. I’ll tell you who, but you have to be nice about it.”',
    page: [
      'I always used to leave Arden out of the story. I thought that was the kindest thing to do, and Arden thought so too. But a boy in the third row held a page of the old book up to the window and saw that something had been scraped out. He asked me who did it, and I said that I’d find out if I could tell him.',
      'I went up the hill to ask Arden. We peeled two bowls of potatoes before I got an answer. The next day Arden came down to the school and told the story instead of me, standing next to the coat pegs, in a very quiet voice. They didn’t leave anything out.',
      'Nobody said anything for a while. Then the same boy asked what had happened to the knife. Arden said that it was in the kitchen drawer, and that these days they use it for the potatoes.',
    ],
  },
  play: {
    pitch: '“Every single one of them has a line, and every line is an objection.”',
    page: [
      'We turned this one into the school play. There are forty children and all of them wanted to be in it, so it had to be the story of the Mill Company. Nell made the giant out of a ladder and two curtains.',
      'It went wrong in the second half. The boy who had to say “Carried” had gone to the toilet, and the play couldn’t go on without him. So the others waited. Thirty-nine children stood on the stage in their paper hats for four minutes without a word, because they didn’t want to finish it without him.',
      'Then he came back and said his line, and the whole hall stood up and cheered. I’ve decided to write the waiting into the play for next year.',
    ],
  },
  cups: {
    pitch: '“It’s the first one I ever told. I had it wrong.”',
    page: [
      'I don’t take the book with me any more when I tell a story. My eyes are too bad to read it. But I still know where every page ends, and I pause there.',
      'I was nine when I first told this one. I thought that it was about a cross old woman who needed somebody to knock on her door. I’ve knocked on a lot of doors since then, and I’ve stood on a lot of doorsteps in the rain while people told me to go away.',
      'You told me once that there were two cups on Nan’s shelf, and that only one of them had ever been used. I’d never thought about the other one until last week. She bought it for a visitor. So she did want somebody to come, all along.',
    ],
  },
  sheep: {
    pitch: '“You tell this one. I’ll just sit here.”',
    page: [
      'I’m awake at all hours these days. It isn’t magic, it’s my knees. So I put on a shawl and walk round the lamps, and you come with me. We don’t need to talk much.',
      'Last night I asked you to tell me a story, for a change. You told me the one about the shepherd who sat up alone for so long that he forgot you can take turns. You even did the voices of the sheep. You know how to hold up a whole world, but you’re terrible at sheep.',
      'Then you said that it was getting cold, and that I should go to bed, and you’d finish the lamps for me. So I let you, and I slept until noon.',
    ],
  },
  pencil: {
    pitch: '“Don’t look at me. I only know it up to here.”',
    page: [
      'The library has asked me to write down the proper version of the Myth. I told them that there isn’t one. There are eleven, and those are only the ones I can remember.',
      'But I went through the book with a girl from two doors down, who reads it to me, and we put them all in order. She’s seven years old. When we got to the one about the bees she stopped reading. “That isn’t how it goes,” she said.',
      'So I asked her how it does go, and she told me. I’ve given her my pencil. Could you bring the lamp a little closer, so that she can see what she’s writing?',
    ],
  },
};
