import type { GuildId } from './guilds.data';
import type { LostText } from './lore.data';

type Story = Omit<LostText, 'id'>;

/**
 * What the guilds remember. When a valley went to sleep, some of its people had already left, and
 * the guilds come from them. So each guild has kept something of one or two of the eight makers,
 * without knowing what it means: the farmers of Nan Aldery and the Mill Company, the builders of
 * Corin Vell and Orla Teasel, the rangers of Perrin Holloway and Hale Marrin, the mages of Aldous
 * Finch, and the scholars of the eighth, whose name nothing here may give away.
 *
 * There is one story for each part of a quest line. The last one of each is what the first maker of
 * all wrote in the circle where they practised. Together, those five say what the Waking really is.
 *
 * Only the guilds and the lost texts import this, so the browser fetches it when they open.
 */
export const GUILD_STORIES: Record<GuildId, Story[]> = {
  farmers: [
    {
      title: 'Painted on the oldest hive',
      lines: ['Tell the bees.', 'Tell a neighbour as well. Bees can’t go for help.'],
      note: 'All the farmers here tell their bees the news, and you ask Marge how that started. “The first swarm came over the hill on its own,” she says. “Its beekeeper was in trouble and hadn’t told anybody, not even the bees. So we’ve told ours everything ever since. It’s to remind us to tell each other.”',
    },
    {
      title: 'A jar of honey from under the hedge',
      lines: ['Aldery. Heather honey. Keep for Joss.'],
      note: 'It was buried under the roots, and it’s much older than the hedge. Honey never goes bad, so you could still eat it. Marge has asked at every farm for somebody called Joss, but nobody knows the name. She puts the jar on the top shelf and won’t have it opened. “It’s for Joss,” she says.',
    },
    {
      title: 'Inside the lid of the flour chest',
      lines: [
        'We were forty households. The Waking needed one person to do it, and the meeting asked for a name. Nobody gave one. We all went home to think about it.',
        'We were ashamed, so we packed our carts and left. We had got as far as the top of the hill when the valley behind us went dark and everybody in it fell asleep.',
        'Signed by twenty-nine.',
      ],
      note: 'It’s the oldest thing that the guild owns. The fourth name on it is Allerby, which is Marge’s name too. “So that’s how my family got here,” she says. “We’re not proud of it, but we’ve kept the page. People ought to know.”',
    },
    {
      title: 'From the farmers’ account book',
      lines: [
        'To the mice, two sacks a week, left at the gate as usual.',
        'To the mice, two sacks.',
        'To the mice, two sacks. One was sent back full, with a note to say they had enough.',
      ],
      note: '“It wasn’t mice,” says Marge. “There was a giant living under the mill, and he did all the heavy work at night. The farmers left him some grain at the gate every week to say thank you. They wrote ‘mice’ in the book so that nobody would be frightened.”',
    },
    {
      title: 'An old woman’s story, written down for her',
      lines: [
        'The book wanted one person to lie down in the ring and hold up the whole valley. They were all frightened it would kill whoever did it.',
        'I don’t believe it would have. I think that person would have got up the next morning, very tired, and we would all have helped them.',
        'I was nine. I would have said yes, but nobody asked me.',
      ],
      note: 'This is a copy that Marge’s grandmother made from an older copy. “Every new farmer reads it,” says Marge. “Then they know what happens when everybody waits for somebody else to speak up.”',
    },
    {
      title: 'Pressed into the clay of the Long Field',
      lines: [
        'I practised here first.',
        'You have to look after it. That’s most of the work. Come back every day, even when it’s dull.',
      ],
      note: 'The words are in the very middle of the circle, in small round letters. You have to kneel down to read them. It’s the handwriting of the first maker, who woke the world. They practised something in this field, but it doesn’t say what. Behind you, the farmers are carrying out chairs for the supper, and Marge has put one out for you.',
    },
  ],
  builders: [
    {
      title: 'Scratched on the back of a tile',
      lines: ['From the rubbish heap behind the kilns. I can’t see anything wrong with it.'],
      note: 'The tile hangs over the door of the guild, where other guilds have a coat of arms. Osric says that a potter once made hundreds of clay rings and broke them all, because none of them was good enough for the Waking. The lad who drove the rubbish cart saved this piece, and later on he founded the Builders’ Guild. When you tap the tile, you can feel it ring under your feet.',
    },
    {
      title: 'The first rule of the guild',
      lines: [
        'Stop when it’s good.',
        'And on the back: “I said that to the potter every week for two years. I was always thanked for it, and then another ring got broken.”',
      ],
      note: 'Every apprentice learns the front by heart. Nobody has turned it over for a long time, and Osric didn’t know there was anything on the back. He reads it twice. Then he goes home and finishes his stairs, which he’s been improving for nine years.',
    },
    {
      title: 'The bridge book, volumes one to four',
      lines: [
        'The first bridge. Fell at night. There was no wind.',
        'The second bridge. Fell at night. The watchman says he heard somebody sigh.',
        'The third bridge. Fell at night. The watchman says that the ground sank a little and rose again, as if something were breathing.',
        'The fourth bridge. Fell at night. Nobody will take the job of watchman any more.',
      ],
      note: 'You spend an evening on the scaffolding, with your ear against the iron. The watchman was right. The riverbed sinks by a hair’s breadth and rises again, very slowly, over and over. Something enormous is asleep under the river, and it breathes. A bridge that can’t move with it will always fall down.',
    },
    {
      title: 'A baker’s bill',
      lines: [
        'To the potter: three loaves, left at the gate. Not collected.',
        'And on the back: “I told them that our lamps were burning low, and they told me to clean the glass. I should have said I was frightened. They might have listened to me then.”',
      ],
      note: 'The baker had seen that the magic in the village was running out, and left that same night. Osric says that this is where the guild’s second rule comes from. If you see a crack, you shout, and you keep shouting until somebody comes down the ladder.',
    },
    {
      title: 'The pattern for an awning',
      lines: [
        'Wide stripes. Hang it at a slope, so the rain has somewhere to go.',
        'Leave a gap at the low end, and put a bowl under it. When the bowl is full, thank the rain.',
      ],
      note: 'The pattern came from some weavers, who arrived here in a dry year with their looms on their backs. “They’d worked for a woman who ordered the rain to stop,” says Osric. “She only wanted to help the harvest. But the rain was offended, and it never came back to their valley. So we’re always polite to it here.”',
    },
    {
      title: 'In chalk, under the bridge',
      lines: [
        'I practised here second. Fell in twice.',
        'You have to hold it up. It’s lighter than you’d think, but you can’t put it down, not even for a minute. Bend your knees.',
      ],
      note: 'The words run along the inside of the chalk line, and you need a boat and a lamp to read them. Osric calls down from the bridge to ask what they say, and you read them out. “Hold what up?” he says. You tell him you think it means the sky.',
    },
  ],
  rangers: [
    {
      title: 'The first map of the boundary',
      lines: [
        'Six stones. Surveyed and found correct. P. Holloway.',
        'The stones have moved. Map corrected. P. Holloway.',
        'They’ve moved again. Map corrected. P.H.',
      ],
      note: 'It goes on like that until the map is almost black with ink. P. Holloway was the first ranger. “She drew seven circles, and after that she could be in several places at once,” says Wren. “There are thirty of her on the guild’s list, and in the end they couldn’t agree which one was the real one.”',
    },
    {
      title: 'The rule for coming home',
      lines: [
        'When a patrol gets back, count everybody in. If there’s one more than went out, it’s one of P. Holloway’s selves. Give her some soup, and ask her who she’s looking for.',
      ],
      note: 'You ask if that’s ever happened. “Once,” says Wren. “She was an old woman in a surveyor’s coat. She was no trouble at all. She was looking for the others, so she could be one person again. She had her soup, thanked us and went on.”',
    },
    {
      title: 'On the back of Wren’s thank-you note',
      lines: [
        'You’re welcome. I was in the wood anyway, looking for the rest of me.',
        'Can you tell me what you call the thing that goes over a river? I’ve lost the word, and I think one of my other selves still has it.',
        'P.',
      ],
      note: 'The note was pinned to the second hide. Wren writes “bridge” underneath, in big letters, and pins it up again. The next morning the note has gone, and somebody has left a bunch of heather there instead.',
    },
    {
      title: 'The horse story, as rangers tell it',
      lines: [
        'There was once a boy who wanted a horse, and he lived next to a hill that looked like one. His father promised to wake it for him.',
        'Every night the boy went up and asked the hill if it was a horse yet. “Nearly,” said the hill, and went back to sleep.',
        'Then one night he went up there again, and…',
      ],
      note: 'The rangers tell it on watch, to anybody who can’t sleep. You ask Wren how it ends. “Nobody knows,” says Wren. “It comes from a shepherd whose son was ill. He told it to the boy every night, and the boy was always asleep before the end.”',
    },
    {
      title: 'Rules for the night watch',
      lines: [
        'Two to a watch. Never one.',
        'There was once a man who sat up alone every night, because his son was ill. We all knew about it. We said to each other that he would ask if he needed help. He never asked.',
        'So now it’s two to a watch, and nobody has to ask.',
      ],
      note: 'Wren’s name is on the list for tonight and for every night after it, and the second place is always empty. You borrow the pencil and write your own name next to the first few.',
    },
    {
      title: 'Cut into the underside of the seventh stone',
      lines: [
        'I practised here third. This one came out well.',
        'Leave a gap in the ring. Somebody might want to come in and help you.',
      ],
      note: 'You read it just before the last stone goes into the ring. “So that’s what they were waiting for,” says Wren. “They wanted another one to help them.” Afterwards you sit down in the warm grass, and you tell Wren you’ve thought of an ending for the horse story. The hill gets up, and the boy rides home on it. There’s no answer. Wren has been awake for three nights, and is fast asleep.',
    },
  ],
  mages: [
    {
      title: 'A schoolbook, with notes in green',
      lines: [
        '“On the Choice of Nights, by A. Finch. Chapter one: why tonight will not do.”',
        'And in the margin: “But it’s a lovely night. I.”',
      ],
      note: 'A. Finch waited all his life for the perfect night for the Waking, and it never came. The notes in the margin are his wife’s. Every first-year at the guild has to learn his book. “We all read her notes instead,” says Magister Sarn. “I did, too.”',
    },
    {
      title: 'The calendar in the great hall',
      lines: [
        'The best nights for a great work of magic.',
        'This year: none.',
        'Next year: none.',
        'In the hundred years after that: none.',
      ],
      note: 'The calendar follows A. Finch’s table, and nobody has ever dared to check it. One of the first-years puts a hand up and asks what would happen if you just did it on a Tuesday. Sarn opens the window and looks at the sky for a while. “I think it would work perfectly well,” says Sarn.',
    },
    {
      title: 'What the candle says at night',
      lines: ['One, two, three, four, five, six, seven, eight…'],
      note: 'You have to put your ear very close to the flame to hear it. It counts to eight, loses its place and starts again. The wisps on the window sill are counting with it. “It’s trying to stay awake,” says Sarn. “My mother used to do that when we were ill and she sat up with us.”',
    },
    {
      title: 'A first-year’s homework',
      lines: [
        '“What is a wisp?” by Dilly Marsh.',
        'A wisp isn’t an animal, because it doesn’t eat. It isn’t a lamp, because it goes where it likes. My gran says that wisps are little dreams. They come from somebody very big, who is trying not to fall asleep and nods off for a second.',
        'I followed one home. It went into a hole in the hill, and then I had to go back for tea.',
      ],
      note: 'Sarn gave it four out of ten. Under that, in smaller writing and added much later, it says: “Which hill?”',
    },
    {
      title: 'The notice on the door of the quiet room',
      lines: [
        'No talking. Somebody is resting in here.',
        'And below that, in another hand: “I sat in there all night, and they aren’t asleep. I think they’ve been awake for a very long time. They only want some peace and quiet.”',
      ],
      note: 'There’s a cup of tea on the floor inside the door, and it’s still hot. “We take it in turns to bring one,” says Sarn. “I’ve never seen anybody in there. But every morning the cup is empty, and somebody has washed it.”',
    },
    {
      title: 'On the floor of the quiet room, under the wax',
      lines: [
        'I practised here fourth. Burned my thumb.',
        'One candle won’t last all night, however big it is. Light the next one from it while it’s still burning. Then the first one can go out, because its work is done.',
      ],
      note: 'You and Sarn have to scrape the wax off the floor with a butter knife. By the time you’ve read the words, it’s getting light outside. Sarn looks at the sun for a while. “That’s a candle too,” says Sarn. “And it’s been burning for a very long time. I wonder who’s going to light the next one.”',
    },
  ],
  scholars: [
    {
      title: 'The first three finds from Crewe’s trench',
      lines: [
        '1. Spoon. Worn away on one side, so whoever used it was left-handed.',
        '2. Two bowls. One washed, one not.',
        '3. Piece of chalk. Worn away on the same side as the spoon.',
      ],
      note: '“They were drawing a great circle on the floor,” says Crewe, “and it stops in the middle of a line. There are two bowls, but only one of them was used. I think somebody didn’t come home for supper, and the other one went out to look for them.”',
    },
    {
      title: 'From Crewe’s notes on drains',
      lines: [
        'There’s more than one town down here. They lie on top of each other in layers, and they all have excellent drains.',
        'None of them burned down, and none of them was flooded. One evening, everybody in the town banked up the fire, put the cat out and went to bed. They never got up again.',
        'In forty years I haven’t found one broken cup.',
      ],
      note: 'There’s a question in the margin, underlined many times: “Did they ever wake up?”',
    },
    {
      title: 'A label from the jackdaw’s nest',
      lines: [
        'Please put this back where you found it. The owners will want it when they wake up.',
      ],
      note: 'It isn’t one of Crewe’s labels. The writing is very neat, and the string is hundreds of years old. There’s a whole bundle of them in the nest, and the jackdaw must have pulled them off a kettle, a pair of boots and a child’s hat. “Somebody came through here before me,” says Crewe, “and looked after everything while the people were asleep.”',
    },
    {
      title: 'A footnote by Dr Pell',
      lines: [
        'It’s usually said that the old makers failed because the Waking was too hard for them. I have now read everything they left behind, and I don’t agree. Every one of them could have done it.',
        'One was too shy to ask for help. One had a sick child to look after. One was very nearly there, and got frightened. I think that most of us would have done the same.',
        'I wouldn’t call that failing. They stopped, that’s all.',
      ],
      note: 'Crewe has written “Rubbish” next to it. That’s been crossed out, and now it says “Pell is right.”',
    },
    {
      title: 'The missing page',
      lines: [
        'Places to practise: the long field. The river, where it’s shallow. The wood, if the stones will let me in. The top of the tower. And one more, where nobody will look.',
        'Things to bring: chalk, a broom, sandwiches.',
        'What it’s for:',
      ],
      note: 'The rest has been torn off. You and Crewe go through the whole layer twice, and you don’t find it. “Five practice circles,” says Crewe. “Nobody needs that many to get one ritual right. They must have been practising for something that takes much longer.” You ask how the circles can be up here, when whoever drew them lived before any of the buried valleys. “They move,” says Crewe. “Every time a valley was buried, they came up again in the next one. Somebody wants them to be found.”',
    },
    {
      title: 'Under Professor Crewe’s chair',
      lines: [
        'I practised here last. This is the hardest part.',
        'You have to stay awake. It’s easy to begin with. Later it gets hard, and then it helps if somebody comes and sits with you.',
        'If you’ve got a minute, you could sit with me now.',
      ],
      note: 'Crewe has had a chair on that spot since spring, and has fallen asleep in it most afternoons. You fetch a second chair, and the two of you sit there until it gets dark. Nobody else is there, but it doesn’t feel as if you’re alone.',
    },
  ],
};

/** What the player gets once they have finished the quest line of every guild. */
export const ALL_GUILDS_STORY: Story = {
  title: 'Written on Marge’s tablecloth',
  lines: [
    'Look after it. Come back every day, even when it’s dull.',
    'Hold it up. Bend your knees.',
    'Leave a gap, in case somebody wants to help.',
    'Stay awake. It helps if somebody sits with you.',
    'Light the next one while you’re still burning, and then you can go out.',
  ],
  note: 'All five guild leaders have come to supper, and each has brought the words from their own circle. Crewe copies them out on the tablecloth, one under the other. “That’s not how you do the Waking,” says Osric. “It’s how you look after something.” Then Marge understands it. “Whoever woke the world has been looking after it ever since,” she says, “and they’re getting tired.” Nobody says anything for a while. Then Marge gets up and lays one more place at the table.',
};

/**
 * What the speaker of a guild says when the player asks about something. The keys are the ids of the
 * topics in guilds.data.ts.
 */
export const GUILD_ANSWERS: Record<GuildId, Record<string, string>> = {
  farmers: {
    aldery:
      '“So that’s whose bees they were.” Marge puts the kettle down. “She drew five of those circles all by herself, and Joss was standing just outside the gate. She only had to ask.” She goes out to tell the hives. When she comes back, she takes the jar of honey down from the top shelf and gives it to you. “You know where Joss’s house was,” she says. You leave it on the doorstep that evening.',
    mill: '“So eleven of them stayed,” says Marge. “We never knew how many. It’s easy to be angry with the ones who left, and I’m angry too. But all forty thought that somebody better than them ought to do it, and they sat there and waited for that person to speak up. If I’m ever at a meeting like that, I’ll give them my own name.”',
    weather:
      '“Was that you?” says Marge. “It rained on every field in the valley except mine, and I’d just cut the hay.” You tell her you asked the weather nicely, and it listened. “Then thank you very much,” she says. “And would you ask it for a wet April? But do say please. It’s a lot older than you.”',
    temple:
      '“I sent them a ham,” says Marge. You tell her that nobody lives up there. “Somebody lit that lamp,” she says. “When I’m up with a calf at three in the morning, there’s one other light on in the whole valley. You don’t know what that’s worth.” The next day the plate is back on her step. It’s been washed, and nobody saw who brought it.',
    keeper:
      '“They’ve been looking after the world on their own?” says Marge. “Since the first morning? Has anybody brought them something to eat?” You explain that they’re about as big as the sky. “I didn’t ask how big they were,” says Marge. When you leave, there’s a basket by the door for you to take with you. There’s enough in it for two.',
    awake:
      '“I thought you’d come,” says Marge, before you’ve even knocked. The kettle boiled as soon as she put it on, so she got out a second cup. She sits down with you and tells you all the news, just as she tells the bees. She tells you who’s getting married, and what she thinks of the new baker. You’re everywhere now, so you knew all of it already, but you listen to every word.',
  },
  builders: {
    vell: '“That potter made hundreds of rings,” says Osric, “and threw them all away because they weren’t perfect. We built this town out of the pieces.” He pats the wall. “Every brick in here was somebody’s mistake, and it’s kept the rain out ever since.” Then he looks across the road at his own house. It has a beautiful front door and no roof. “I know,” he says. “I ought to finish it.”',
    teasel:
      '“The weavers never said a bad word about her,” says Osric. “She went out into the yard every morning and apologised to the sky, and it never answered. I’ve thought about that a lot. If I’d made a mistake like that, I’d want somebody to come and stand next to me.” It starts to rain, and he goes to put the bowl out.',
    floorboards:
      '“I heard about it,” says Osric. “You’ve gone through two floorboards and a flagstone.” It’s true. You’re as heavy as a hill now, and your floor wasn’t made for that. He gives you a square of oak to put under your chair. “How many more circles are there?” he says. You tell him, and he goes and fetches three more squares.',
    temple:
      '“I’ve been round that gate three times,” says Osric, “and I can’t find out what’s holding it up.” He’s measured the doorstep, too. It’s worn down by the width of a hand, and that takes a thousand years of boots. “And not long ago it was a heap of stones,” he says. He thinks about it for a while. Then he asks if you need any help with the roof. He’s very good at other people’s roofs.',
    keeper:
      '“One person,” says Osric, “has been holding up the whole world.” He has to sit down on a bucket. Then he shows you how builders help a wall that’s leaning over, with a plank and two apprentices. “You get your shoulder under it, and you don’t push. You hold it where it is until it has settled. Take your time over it, and nothing will fall.”',
    awake:
      'Osric puts a marble down in the middle of the bridge, and it stays there. “It’s level!” he shouts up at the sky, because he knows you can hear him. “The river used to go up and down all night, and now it’s still!” He has started on his own roof at last. You keep the rain off until he’s finished.',
  },
  rangers: {
    holloway:
      '“There were thirty of her,” says Wren, “and they all got lost looking for each other.” The rangers have put up a signpost where all the paths meet. It has thirty arms, and every one of them points to the rangers’ hut and says “Home”. “If any of her are still out there, they’ll find it now,” says Wren. “We’ll keep some soup warm.”',
    marrin:
      '“When I was new, they told us about the shepherd as a warning,” says Wren. “He had seven circles finished, and he could have saved everybody, but he stayed at home with his sick son.” Wren puts another log on the fire. “I don’t think he did anything wrong. All he needed was for somebody to come and say: you go to bed, and I’ll sit with him.”',
    doors:
      '“You were here on Thursday,” says Wren. “You were also at the jetty on Thursday, because my cousin saw you there.” Wren knows what that means, because P. Holloway could do it too, and she got lost. So Wren opens the patrol book and makes every one of you sign it. Then you get a bowl of soup, and Wren doesn’t leave until you’ve finished it.',
    temple:
      'Wren gets out the first map of the boundary. Where the hill ought to be, somebody has drawn a roof, and beside it there’s one line standing up and one lying down. “We always thought it meant a good place to rest,” says Wren. “Every new ranger spends a night up there. None of them can tell you what happened. They only say they didn’t feel alone.”',
    keeper:
      '“I’ve done a double watch,” says Wren, “and I know what it’s like. At four in the morning you can hardly keep your eyes open. The only thing that helps is knowing when the next person will come.” Wren looks at the wisp on your shoulder. “So go and tell them that you’re coming. Tell them when. Even if it’s a long time from now, they’ll be able to wait for it.”',
    awake:
      '“The stones don’t walk any more,” says Wren. “They’ve turned round to face the hill, and now they stay where they are.” It’s three in the morning. There are two mugs on the wall, and one of them is yours. “I know you’re the one who looks after the world now,” says Wren. “It’s still two to a watch.” You sit there together until it gets light.',
  },
  mages: {
    finch:
      'Sarn reads the last volume standing up, and then goes to the great hall and takes the calendar off the wall. “I’ve taught that table for thirty years,” says Sarn. “And his wife told him the whole time that any night would do.” The next morning, there’s a new notice for the first-years. It says: “Astronomy lessons are outside from now on.”',
    hearth:
      '“Every lamp in the east wing lit up when you walked past,” says Sarn, and writes it down. There’s so much mana in you now that you’re as warm as a stove, and lamps and candles notice it. “Look at the candle stub,” says Sarn. “Its flame leans towards you. It has never done that for anybody else.”',
    sleep:
      '“How long is it since you slept?” says Sarn. You say you don’t need to any more, and that you’ve got used to it. “I’m sure you have,” says Sarn. “But that’s how it started for the other one, too.” Sarn has begun to take two cups of tea up to the quiet room in the evenings. The second one is for you.',
    temple:
      '“That lamp of yours burns the wrong way,” says Sarn. “I’ve been watching it for a week. There isn’t any wind, and the flame still leans to the north, as if somebody were breathing in.” You ask what that means. “I don’t know,” says Sarn. “But I’ve moved the first-years’ beds away from the north windows. I can’t give you a reason. I’d just like somebody to know I’ve noticed.”',
    keeper:
      '“So the one who woke the world has been drinking our tea,” says Sarn, and sits down on the stairs. “I thought it was a ghost.” After a while Sarn gets up again, finds an old piece of homework about wisps, and crosses out “four out of ten”. “Dilly Marsh had it exactly right,” says Sarn. “I’m going to tell her so.”',
    awake:
      '“I won’t ask what it’s like to look after the world,” says Sarn, on the stairs outside the quiet room. “I only want to know if you’re still getting the tea.” You say you haven’t missed a cup, and the lamp on the landing goes bright, because you’re so pleased about it. “Good,” says Sarn. “Then we’ll keep bringing it. And Dilly Marsh says hello.”',
  },
  scholars: {
    list: '“It’s the same handwriting,” says Crewe. The list of makers is on the table, next to the labels from the jackdaw’s nest. “Whoever tied a label to a child’s hat also wrote down how far each maker got. And then they scratched out the first name on the list. I think it was their own.” Crewe puts the spoon down next to the labels. “I used to want to catch them. Now I’d just like to give this back.”',
    workshop:
      '“Lamp oil, and something for supper,” says Crewe. “It’s a list of things to do. I’ve told my students for forty years that a king must have woken the world, and Pell said it was a giant. And it was somebody ordinary, who’d run out of lamp oil.” The old broom from the first workshop is leaning against the desk. Crewe picks it up and puts it in your hands. “It isn’t a find,” says Crewe. “They left it for the next person. That’s you.”',
    names:
      '“You’re telling me,” says Crewe, “that you can hear the true names of things now, and that thyme isn’t called thyme.” Crewe looks along the shelves. “I’ve labelled four thousand objects.” So you go along the shelves together. You read out the true name of each one, and Crewe writes it on the back of the label. It takes you three days.',
    temple:
      '“Forty hooks,” says Crewe, “and the only coat on them is yours. When people mean to come back, they leave something behind. These people took everything with them. They knew.” Crewe has read the whole visitors’ book as well. “It’s all about soup. They met every Thursday for a thousand years, and nobody ever wrote down what for. You’re only that careful if you’re ashamed of something, or if you’re afraid of being heard.”',
    keeper:
      'Crewe doesn’t say anything for some time. “I never found one broken cup,” says Crewe in the end. “Whole towns fell asleep in one evening, and nobody dropped anything. I could never explain it.” Now you both know why. The one who looks after the world was half asleep too, and still put every one of those people down gently.',
    awake:
      '“You’ve ruined my last chapter,” says Crewe. “It says that nobody ever hears from you again after the Waking, and here you are, sitting on the edge of my trench.” Crewe reads you the whole book out loud, and you make the wind blow whenever something is wrong. It takes two hours, and there’s a great deal in it about drains. You only have to correct it once.',
  },
};
