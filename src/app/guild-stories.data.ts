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
      lines: ['Tell the bees.', 'Tell a neighbour as well. Bees can’t knock on a door.'],
      note: 'All the farmers here tell their bees the news: who’s getting married, whose cow is stuck. You ask Marge how that started. “The first swarm came over the hill with nobody following it,” she says. “They’d come from a house where something was going on, and nobody had told them what. I’m told you’ve never heard bees so upset.”',
    },
    {
      title: 'A jar that turned up with the hedge',
      lines: ['Aldery. Heather honey. Keep for Joss.'],
      note: 'It was under the roots, and it’s much older than the hedge. Marge says honey keeps, and this will be as good as the day it was made. She’s asked at every farm for a Joss and hasn’t found one, so she won’t have it opened. She puts it on the top shelf, with the label facing out.',
    },
    {
      title: 'Inside the lid of the flour chest',
      lines: [
        'We were forty households. The meeting asked for one name, and we all went home to think about it.',
        'We’d thought about it as far as the top of the hill when it got dark behind us. By then we had the carts with us, and it seemed silly to go back.',
        'Signed by twenty-nine.',
      ],
      note: 'It’s the oldest thing the guild owns. The fourth name down is an Allerby. “That’s us, then,” says Marge. “That’s how we got here. We don’t bring it out at parties.”',
    },
    {
      title: 'From the farmers’ account book',
      lines: [
        'To the mice, two sacks a week, left at the gate as usual.',
        'To the mice, two sacks.',
        'To the mice, two sacks. One was sent back full, washed and ironed, with a note to say they were managing.',
      ],
      note: 'It’s been in the accounts since the first page. You ask Marge how big these mice are. She looks up at the roof of the barn, and then says she thinks it’s going to rain.',
    },
    {
      title: 'An old woman’s story, written down for her',
      lines: [
        'The book wanted one person to lie down in the ring, so that everything could rest on them. They were all frightened that it would kill whoever did it.',
        'I don’t believe it would have. I think you’d have got up the next morning a good bit heavier, and people would have leaned on you.',
        'I was nine. I’d have said yes, if anybody had thought to look down.',
      ],
      note: 'This is a copy that Marge’s grandmother made from another copy. “We have to write it out again every so often,” says Marge. “It’s the only bit of paper we’ve got that wears out from being read.”',
    },
    {
      title: 'Pressed into the clay of the Long Field',
      lines: [
        'Practised here first.',
        'You have to look after it. That’s most of it. Come back every day, even when it’s dull.',
      ],
      note: 'It’s in the very middle of the circle, in small round letters. You kneel down to read it, and there are two dents in the ground just where your knees go. Behind you they’re carrying out chairs for the supper. You count forty-one of them for forty people. “There’s always one over,” says Marge. “It’s for whoever puts their name down.”',
    },
  ],
  builders: [
    {
      title: 'Scratched on the back of a tile',
      lines: ['Off the rubbish heap behind the kilns. I can’t see anything wrong with it.'],
      note: 'It hangs over the door of the guild, where you’d expect a coat of arms. It’s a curved piece, as if it came out of a big ring, and a cat has walked across the glaze. Osric says the lad who drove the potter’s rubbish cart kept it, and later on he founded the guild. You tap it with a knuckle and it rings. You feel that in your feet.',
    },
    {
      title: 'The first rule of the guild',
      lines: [
        'Stop when it’s good.',
        'And on the back: “I said that to them over the fence every week for two years. They always thanked me, and went back in and broke another one.”',
      ],
      note: 'Every apprentice learns the front by heart. By the look of the dust, nobody has turned it over for a long time. Osric reads it, and then he goes and stands across the road from his own house for a while. He’s been doing the stairs for nine years.',
    },
    {
      title: 'The bridge book, volumes one to four',
      lines: [
        'The first bridge. Fell at night. No wind.',
        'The second bridge. Fell at night. The watchman says he heard somebody sigh.',
        'The third bridge. Fell at night. The watchman says the ground went down a bit and came up again, like somebody’s chest.',
        'The fourth bridge. Fell at night. We don’t pay for a watchman any more.',
      ],
      note: 'You spend an evening on the scaffolding with your ear against the iron. The watchman was right. The riverbed sinks by about a hair, and rises again, and it’s so slow that you wouldn’t notice unless you’d been told. It takes you until midnight to realise that you’re breathing in time with it.',
    },
    {
      title: 'A baker’s bill',
      lines: [
        'To the potter: eleven loaves, left at the gate. Not collected.',
        'And on the back: “I told them our lamps were burning low, and they told me to clean the glass. I should have said I was frightened. I made it sound as if it was about the lamps.”',
      ],
      note: 'The baker left the village that same night, on the rubbish cart. Osric says that’s where the other rule comes from. If you see a crack you shout, and you keep shouting until somebody comes down the ladder.',
    },
    {
      title: 'The pattern for an awning',
      lines: [
        'Wide stripes. Hang it at a slope, so the rain has somewhere to go.',
        'Leave a gap at the low end, with a bowl under it. When the bowl’s full, say thank you.',
      ],
      note: 'It came from some weavers, who turned up in a dry year with their looms on their backs. Osric thanks his bowl every time, and he’s not sure why. “They’d worked for somebody who told the rain to stop,” he says. “She was a lovely woman, they said, and she meant it for the best. But it took offence.”',
    },
    {
      title: 'In chalk, under the bridge',
      lines: [
        'Practised here second. Fell in twice.',
        'You have to hold it up. It’s not as heavy as you’d think, but you can’t put it down to scratch your nose. Bend your knees.',
      ],
      note: 'It runs along the inside of the chalk line, and you need a boat and a lamp to read it. Osric calls down from the bridge to ask what it says, and you tell him. “Hold what up?” he says. You both look at the bridge. Then, and you couldn’t say why, you both look at the sky.',
    },
  ],
  rangers: [
    {
      title: 'The first map of the boundary',
      lines: [
        'Six stones. Surveyed and found correct. P. Holloway.',
        'They’ve moved. Corrected. P. Holloway.',
        'They’ve moved again. Corrected. P.H.',
      ],
      note: 'It goes on like that until the map is mostly ink. Wren says P. Holloway was the first ranger. “Or the first few rangers,” says Wren. “She’s on the roll thirty times. We’ve still got the hats.”',
    },
    {
      title: 'The rule for coming home',
      lines: [
        'When a patrol gets back, count everybody in. If there’s one more than went out, give them some soup and ask who they’re looking for.',
      ],
      note: 'You ask if that’s ever happened. “Once,” says Wren. “She was an old woman in a surveyor’s coat. She was no trouble at all. But she kept looking at the empty chair next to her, all through supper, as if somebody was late.”',
    },
    {
      title: 'On the back of Wren’s thank-you note',
      lines: [
        'You’re welcome. I was going past anyway, in both directions.',
        'Can you tell me what you call the thing that goes over a river? It’s been bothering me for years.',
        'P.',
      ],
      note: 'It was pinned to the second hide. Wren writes “bridge” underneath, in big letters, and pins it up again. The next morning the note has gone, and there’s a bunch of heather on the nail.',
    },
    {
      title: 'The horse story, as rangers tell it',
      lines: [
        'There was once a boy who wanted a horse, and he lived next to a hill that looked like one.',
        'Every night he went up and asked it if it was a horse yet. “Nearly,” the hill said, and went back to sleep.',
        'And then one night he went up there, and...',
      ],
      note: 'They tell it on watch to anyone who can’t sleep. You ask Wren how it ends. “Nobody knows,” says Wren. “We got it from a shepherds’ valley. Whoever told it there never had to finish it, because the lad was always asleep by then.”',
    },
    {
      title: 'Rules for the night watch',
      lines: [
        'Two to a watch. Never one.',
        'There was a man who sat up every night by himself, because it was his boy who was ill. We knew about it. We said to each other that he’d ask if he wanted any help.',
        'So it’s two to a watch, and nobody has to ask.',
      ],
      note: 'Wren’s name is on the list for tonight, and for every night after it, with a blank next to each one. You borrow the pencil and fill in the first few.',
    },
    {
      title: 'Cut into the underside of the seventh stone',
      lines: [
        'Practised here third. This one came out well.',
        'Leave a gap in it. Somebody might want to come in and take a turn.',
      ],
      note: 'You read it just before the stone goes into the ring. “So that’s what they were waiting for,” says Wren. “Somebody to take a turn.” Afterwards you sit down in the warm grass. “I’ve got an end for the horse story,” you say. “One night he goes up and asks, and the hill gets to its feet.” There’s no answer. Wren fell asleep before the horse.',
    },
  ],
  mages: [
    {
      title: 'A set book, with notes in green',
      lines: [
        '“On the Choice of Nights, by A. Finch. Chapter one: why tonight will not do.”',
        'And in the margin: “It’s a perfectly nice night. I.”',
      ],
      note: 'Every first-year has to learn it. The guild has had the same few copies since it began, and there’s green pencil on every page. Magister Sarn knows that the first-years only read the margins. “So did I,” says Sarn.',
    },
    {
      title: 'The calendar in the great hall',
      lines: [
        'Good nights for a great work.',
        'This year: none.',
        'Next year: none.',
        'After that: please see the calendar for the year in question.',
      ],
      note: 'It’s worked out from A. Finch’s table, and nobody has ever dared to check it. One of the first-years puts a hand up and asks what would happen if you just did it on a Tuesday. Sarn opens the window and has a good look at the sky. “I don’t know,” says Sarn, and seems quite cheerful about it.',
    },
    {
      title: 'What the candle says by moonlight',
      lines: ['One, two, three, four, five, six, seven, eight...'],
      note: 'You have to put your ear almost in the wax. It gets to eight, loses its place and starts again. When you look round, the wisps have lined up on the window sill, and they’re all counting along. “It’s keeping itself awake,” says Sarn. “My mother used to do that when she was sitting up with us.”',
    },
    {
      title: 'A first-year’s homework',
      lines: [
        '“What is a wisp?” by Dilly Marsh.',
        'A wisp isn’t an animal, because there’s nothing in it. It isn’t a lamp, because it goes where it likes. My gran says it’s what you get when somebody very big is dropping off to sleep, and they start to dream, and then they catch themselves.',
        'I followed one home, but it went down a hole in the hill and I had to be back for tea.',
      ],
      note: 'Sarn has given it four out of ten. Under that, in smaller writing, it says “Which hill?”',
    },
    {
      title: 'The notice on the door of the quiet room',
      lines: [
        'No talking. Somebody is asleep in here.',
        'And below that, in another hand: “I sat in there all night, and they aren’t asleep. They’ve been awake for a very long time, and they’re keeping quiet so as not to disturb us.”',
      ],
      note: 'There’s a cup of tea on the floor inside the door, and it’s still hot. “We take it in turns to bring one,” says Sarn. “I’ve never seen anybody in there. But the cup’s always empty in the morning, and it’s always been washed.”',
    },
    {
      title: 'On the floor of the quiet room, under the wax',
      lines: [
        'Practised here fourth. Burned my thumb.',
        'One candle won’t last the whole night, however big it is. Light the next one from it while it’s still going, and then you can let it go out. It won’t mind. It’s had a long day.',
      ],
      note: 'You and Sarn scrape the floor clean with a butter knife. By the time you’ve read it, it’s getting light outside, and Sarn is looking at the sun over the top of the hills. “That’s been going for a while,” says Sarn. “How low would you say it’s got?”',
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
      note: '“They’d drawn something on the floor, a good deal of it,” says Crewe. “It stops very suddenly. Then they went off without finishing their supper, or else somebody never came home for theirs. I’ve been going back and forth about that for years.”',
    },
    {
      title: 'From Crewe’s notes on drains',
      lines: [
        'There’s more than one town down here. They’re stacked up like plates, and they all have excellent drains.',
        'None of them burned, and none of them flooded. People banked up the fire, put the cat out and went to bed.',
        'In forty years I haven’t found one broken cup.',
      ],
      note: 'There’s a question in the margin: “Did they get up?” It’s been underlined until the pencil went through the paper.',
    },
    {
      title: 'A label from the jackdaw’s nest',
      lines: ['Please put this back where you found it. They’ll want it when they wake up.'],
      note: 'It isn’t one of Crewe’s. The writing is very neat, and the string is hundreds of years old. There are eleven more in the nest. They came off a kettle, a pair of boots and so on, and one was on a child’s hat. “So somebody has been through here before me,” says Crewe, “and tidied up.”',
    },
    {
      title: 'A footnote by Dr Pell',
      lines: [
        'It’s usually said that the makers failed. I have now read everything they left, and I can’t find one who wasn’t able to do it.',
        'One was too shy to ask for help. One had a child to look after. One was within a hair of it, by my reading, and got frightened, and I’d like to meet the person who wouldn’t have.',
        'I can’t in all conscience call that failing. They stopped.',
      ],
      note: 'Crewe has written “Rubbish” next to it. That’s been crossed out, and now it says “Oh, all right.”',
    },
    {
      title: 'The missing page',
      lines: [
        'Places to practise: the long field. The river, where it’s shallow. The wood, if the stones will let me. The top of the tower. Where nobody will look.',
        'Things to bring: chalk, a broom, sandwiches.',
        'What it’s for:',
      ],
      note: 'The rest has been torn off. You and Crewe sift the whole layer twice and don’t find it. “It’s always the bit you want,” says Crewe. “Practise for what? You don’t need five goes at drawing a circle.”',
    },
    {
      title: 'Under Professor Crewe’s chair',
      lines: [
        'Practised here last. This is the hard one.',
        'You have to stay awake. It’s all right to begin with. After that it helps if somebody comes and sits with you.',
        'If you’ve got a minute, you could sit down now.',
      ],
      note: 'Crewe has had a chair on that spot since spring, and has fallen asleep in it most afternoons. “I thought it was my reading,” says Crewe. You fetch another chair, and the two of you sit there until the light goes. It’s surprisingly good company, for a hole in the ground.',
    },
  ],
};

/** What the player gets once they have finished the quest line of every guild. */
export const ALL_GUILDS_STORY: Story = {
  title: 'Written on Marge’s tablecloth',
  lines: [
    'Look after it. Come back every day, even when it’s dull.',
    'Hold it up. Bend your knees.',
    'Leave a gap, in case somebody wants to take a turn.',
    'Stay awake. It helps if somebody sits with you.',
    'Light the next one while you’re still going, and then you can go out.',
  ],
  note: 'All five of them have come to supper, and each has brought what was written in their circle. Crewe copies it out on the tablecloth. Nobody says much until the pudding. “That’s not how you do the Waking,” says Osric. “It’s what you do afterwards.” “It’s a job,” says Marge. Wren wants to know who’s been doing it all this time, and whether there were ever two to a watch. Sarn is looking out of the window at the sun going down, and it does look tired. Then they all turn and look at you, and Marge puts another potato on your plate.',
};

/**
 * What the speaker of a guild says when the player asks about something. The keys are the ids of the
 * topics in guilds.data.ts.
 */
export const GUILD_ANSWERS: Record<GuildId, Record<string, string>> = {
  farmers: {
    aldery:
      '“So that’s whose bees they were.” Marge puts the kettle down. “Five of those circles, all by herself, with Joss just outside the gate. We’d have gone round. Somebody would have turned up with a pie, and then she’d have had to say something.” She goes out to tell the hives, and it takes her a while. When she comes back she gets the jar down from the top shelf and gives it to you. “You know where the step is,” she says. You leave it there that evening.',
    mill: '“Eleven of them stayed, then,” says Marge. “We never knew how many.” She straightens the salt. “It’s easy to be cross with us for going. I’m cross with us. But every one of those forty thought it ought to be somebody better than them, and they sat there and waited for that person to speak up. If I’m ever at a meeting like that, I’ll say my own name first and be frightened later.”',
    weather:
      '“Was that you? The rain stopped halfway down over my bottom meadow, and the ducks haven’t been the same since.” You say you’re sorry about the ducks. “They’ll live. But if you’re on speaking terms with it now, we could do with a wet April. And do say please. It’s a lot older than you.” She gives you a second look. “It is older than you?”',
    keeper:
      '“On their own?” says Marge. “Since the first morning? And has anybody taken them something to eat?” You explain that they’re about the size of the sky. “I didn’t ask how big they were.” There’s a basket by the door when you leave, with a cloth over it and a label that says “For whoever’s up”. It’s heavy. She’s put in enough for two.',
    awake:
      '“I thought you’d drop in,” says Marge to the empty kitchen. “The kettle boiled before I’d filled it.” She sits down and tells you everything, the way she tells the bees: who’s getting married, whose cow is stuck, what she thinks of the new vicar. You knew all of it already, and you listen to every word. “There,” she says at the end. “Nobody’s going to say you weren’t told.”',
  },
  builders: {
    vell: '“Eleven kilns,” says Osric. “I’ve seen the heap. You could build a town out of what that potter threw away. We did, in fact. You’re standing in it.” He pats the wall. “Every brick in here was somebody’s not good enough, and it hasn’t let the rain in once.” He looks across the road at his own house, which has a beautiful front door and no roof. “I know,” he says. “I know.”',
    teasel:
      '“The weavers never said a word against her,” says Osric. “They said that she apologised to that sky every morning, in her good boots, and it wouldn’t look at her. I’ve thought about it. If I’d done it, I’d want somebody to come out and stand in the yard with me. They wouldn’t need to say anything.” It starts to rain, and he goes to put the bowl out.',
    floorboards:
      '“I heard,” says Osric. “Two floorboards and a flagstone.” He walks all the way round you, the way he does with chimneys. “You’ve settled, that’s all. Everything settles. You only need to worry if you do it more on one side.” He gives you a square of oak to put under your chair. “How much more are you planning to take on?” You tell him, and he goes and fetches three more squares.',
    keeper:
      '“One support,” says Osric. “For the whole lot.” He has to sit down on a bucket. When he’s got his breath back he shows you how it’s done, with a plank and two apprentices. “The new one gets their shoulder under it before the old one lets go. For a bit you’re both holding it, and that’s how it should be. Then you count to three, out loud. I’ve seen more things dropped by people being polite than by people being weak.”',
    awake:
      'Osric is on the bridge with a marble. He puts it down in the middle, and it stays there. “Dead level!” he shouts, more or less at the sky. “It’s never done that before! The whole river used to go up and down!” He watches it for some time. “I’ll have to do all my shelves again,” he says, a bit more quietly. “I’d allowed for it.” He’s started on his roof. You keep the rain off until he’s done.',
  },
  rangers: {
    holloway:
      '“Thirty of her,” says Wren, “and I think I’ve met three.” The rangers have put up a signpost where all the paths meet. It has thirty arms, every one of them says “Home”, and they all point at the rangers’ hut. You mention that it’s wrong for everybody else. “Everybody else has a map,” says Wren. “We leave the soup on.”',
    marrin:
      '“When I was new, they told us about him as a warning,” says Wren. “He had seven circles, and he could have saved everybody, and he sat by a bed instead.” Wren turns a log over. “I’ve got older since. I think if it can’t wait for a sick child, there’s something wrong with it, and not with him. All it needed was for somebody to go up there and say, you get some sleep, I’ll do the horse.”',
    doors:
      '“You came past here on Thursday,” says Wren. “You were also on the jetty on Thursday, because my cousin gave you half his sandwich.” Wren gets out the patrol book. “I’m not telling you off. But everybody who goes out has to sign in again, however many of them there are.” You sign it three times. Wren checks that the handwriting matches, gives you a bowl of soup and stays there until you’ve finished it.',
    keeper:
      '“I’ve done a double watch,” says Wren. “At about four in the morning you start to see things. With me it was sheep in hats. So that’s all the wisps are?” You say you think so. Wren looks at the one on your shoulder with a lot more sympathy. “What gets you through it is knowing that somebody’s coming at six. So go down there and tell them when you’re coming. Even if it won’t be for ages. It’ll help.”',
    awake:
      '“The stones don’t walk any more,” Wren reports. “They’ve all turned round to face the hill, and they look comfortable.” It’s three in the morning. There are two mugs on the wall, and one of them is yours. “Two to a watch,” says Wren. “I don’t care what you are these days.” You sit there together until it gets light. You could make that come sooner, and you don’t.',
  },
  mages: {
    finch:
      'Sarn reads the last volume standing up, and then goes out to the great hall and takes down the calendar. There’s a pale square on the wall where it used to be. “I’ve taught that table for thirty years,” says Sarn. “And his wife was telling him all along. We made them learn his half and told them off for reading hers.” The next morning there’s a new notice up for the first-years. It says “Astronomy: go outside.”',
    hearth:
      '“Every lamp in the east wing came on when you walked through it,” says Sarn. “There’s nobody in the east wing.” Sarn holds a thermometer near your sleeve and writes something down. “About as warm as a cat. Do you know that the candle leans towards you? I’ve had my eye on it since you came in. In all the time I’ve been watching it, it hasn’t leaned towards anybody else.”',
    sleep:
      '“You haven’t slept since when?” says Sarn. You say it’s all right, you’ve got used to it. “I’m sure you have. It’s just that the quiet room sounds different now. It used to be one person being quiet, and now it’s two. The first-years noticed before I did.” Sarn has started taking two cups up in the evenings. You ask if the second one is for you, and Sarn says that it would be rude not to.',
    keeper:
      '“So that’s who has been drinking the tea,” says Sarn, and sits down on the stairs. “We thought it was a ghost. I’ve done my marking in there.” It goes quiet for a while. Then Sarn gets up again, finds an old piece of homework about wisps, and crosses out “four out of ten”. “She had it exactly right,” says Sarn. “She even had the right hill.”',
    awake:
      '“I won’t ask what it’s like,” says Sarn, on the stairs outside the quiet room. “People must ask you that all day. I only want to know if you’re still getting the tea.” You make the lamp on the landing nod. “Good. The first-years would like to know if you take sugar.” There’s some whispering from further down. “And Dilly Marsh says hello. She says you’d know which hill.”',
  },
  scholars: {
    list: '“It’s the same hand,” says Crewe. The list is on the table, with the labels from the nest laid out around it. “Whoever tied a label to a child’s hat also wrote down how far everybody got. Then they went back to the first name on the list, and scraped at it until the paper gave way. Nobody does that to somebody else’s name.” Crewe puts the spoon down next to the labels. “I used to want to catch them at it. Now I’d just like to give them this back.”',
    workshop:
      '“Flour, lamp oil, string,” says Crewe. “I’ve told forty years of students that it must have been a king. Pell said a giant. And it was somebody small, who was up early and needed string.” Crewe has got the broom ready for you by the door. It’s the only thing in the whole trench without a label. “It’s not a find,” says Crewe. “It was left for somebody. You’d better take it.”',
    names:
      '“You’re telling me,” says Crewe, “that thyme isn’t called thyme.” You say that it was quite firm about it. Crewe looks along the shelves. “I’ve labelled four thousand objects.” So you go along them together, and you ask each one what it’s called, and Crewe writes it down. It takes three days. The large jug says that it’s been called “large jug” for years now and has got used to it.',
    keeper:
      'Crewe doesn’t say anything for some time. “Not one broken cup,” says Crewe in the end. “I could never explain that. Whole towns went to sleep, and nothing fell over. I told Pell that somebody must have put them down gently, and Pell asked me who.” Crewe picks up a cup, looks at it and puts it back on the shelf with both hands. “They were half asleep themselves, and they still didn’t spill anybody.”',
    awake:
      '“You’ve ruined my last chapter,” Crewe tells the trench. “I can’t write ‘nobody knows what happened next’ if the person it happened to can hear me.” Crewe reads you the whole thing out loud, so that you can put it right. It’s two hours long, and there’s a good deal in it about drains. You’re a foot taller in it than you ever were. You decide to let that stand.',
  },
};
