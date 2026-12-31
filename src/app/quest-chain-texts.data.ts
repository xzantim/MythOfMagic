import type { QuestText } from './quest-texts.data';

/** The words of a chain: one text for each of its quests, and how the story ends. */
export interface ChainText {
  quests: QuestText[];
  /** One paragraph each. */
  ending: string[];
}

/**
 * The stories of the quest chains, by the id of the chain. Only the quest board uses them, so the
 * browser fetches them with the board. They hint at the main story and never explain it, because a
 * player can read them before the chapter that does.
 */
export const CHAIN_TEXTS: Record<string, ChainText> = {
  lamp: {
    quests: [
      {
        ask: 'My round-book is older than the bridge, and it says I’ve got sixty-one lamps. I’ve lit sixty every night for nineteen years. I’m going to walk the whole round again and count them. Would you catch a couple of wisps to come with me? And I need oil, because I’ll be out until morning.',
        thanks:
          'Sixty. I counted twice. But one of your wisps kept flying off to the same bit of empty verge, past the last house, where the road stops. I’ve marked it on this map.',
      },
      {
        ask: 'The road used to go further than it does now. You can feel the stones under the grass. Would you do a couple of digs, and see how far they go? And I need some logs, to put a fence round the hole. I’ve walked into enough things in the dark.',
        thanks:
          'So the road goes straight on, down into the hill. Nobody builds a road to nowhere. There must have been somebody down there who wanted to get home at night.',
      },
      {
        ask: 'We’ve found the bottom half of a lamp post! It’s the same pattern as mine, only the iron’s nearly rusted through. I need metal bars to mend it. And would you do some mining beside it? The top half must be in the rock somewhere.',
        thanks:
          'It’s in one piece again, and it’s got a number on it. I don’t need to tell you which. While I was mending it I learned how to make a bar go further, so let me show you.',
      },
      {
        ask: 'There are letters scratched into the post, under all that dirt. I want to know whose lamp it was. Bring me some soft cloth to clean it with. And would you clear out one dig until there’s nothing left? They may have dropped something.',
        thanks:
          'It says “B. Croft”. That’s my name, and I’ve never seen this post in my life. My gran was a B. Croft too, and so was hers. These bits of pot were lying next to it.',
      },
      {
        ask: 'The old lamps had yellow glass, so you could tell from far away that it was a lamp and not a star. I need metal essence to colour it. And would you refine some more while I’m blowing the panes? I always break the first few.',
        thanks:
          'Look at that. It’s like holding up a jar of honey. My gran’s book says that people used to leave the yellow ones lit all night, in case somebody was late.',
      },
      {
        ask: 'This lamp takes a wick as long as my arm. I’ve never seen one like it. It’s made to burn for a very long time without anybody coming to look after it. Would you make some cloth I can cut up for it? And bring me some fresh greens, to twist into the middle.',
        thanks:
          'It’s soaking now. I wonder how long they thought they’d be away, the people who made this. There was some mana left in the bottom of the old lamp, and it’s still good.',
      },
      {
        ask: 'It’s tonight. I’ll light the other sixty first, and then we’ll do this one together. I need plenty of oil. Catch a few wisps, make some mana for the first flame, and buy some more upgrades or buildings, so that the hill’s as bright as you can get it. If anybody’s down there, I want them to see it.',
        thanks: 'It’s lit. Sit down here a minute, on the verge. You’ll want to see what it does.',
      },
    ],
    ending: [
      'The sixty-first lamp doesn’t burn like the others. The flame sinks until it’s almost out, and then it rises again, slowly, over and over. Bettany checks the wick and the oil, and there’s nothing wrong with either. “There’s a draught,” she says. “It’s coming up out of the ground. In, and out.”',
      'You sit beside her until it’s nearly morning. At the darkest time of the night, a long way down where the buried road goes, you both see a small yellow light. It’s there for a moment, as if somebody had drawn a curtain back. Then it’s gone.',
      'Bettany takes out the round-book. She turns to a clean page, and writes “61, lit” under the date. “I’ll do this one last, every night,” she says. “Then it’ll still be burning in the morning.” She gives you the second key, in case she’s ever ill. “Somebody’s got to leave a light on for them.”',
    ],
  },
  bread: {
    quests: [
      {
        ask: 'My bread won’t rise. I’ve baked every morning for thirty years, and now it comes out as flat as a slate. I think it may be the flour, so I’ll try without. Bring me some greens I can dry and grind. And would you go out picking as well? I’d like to see which ones have still got some life in them.',
        thanks:
          'Flat, and green as well. The guests were very polite about it. So it isn’t the flour. Take what’s left over, please, before I’m tempted to try it again.',
      },
      {
        ask: 'It has to be the yeast, then. It just lies at the bottom of the jar as if it couldn’t be bothered. I need berries or mushrooms to start a new one, from out in the woods. And would you make some mana for a while? My cellar’s always warmer when you do.',
        thanks:
          'There was one bubble. I sat and watched it for an hour. Then it stopped, as if it had forgotten what it was doing. You’ve got good hands for this, though.',
      },
      {
        ask: 'Dr Imrie says that dough’s like people, and it won’t get up if it’s cold. So I’m going to have the hottest oven in the valley. I need logs to burn, and metal bars for a new door. And would you catch a wisp to put inside, so I can see what the dough gets up to?',
        thanks:
          'It didn’t get up to anything. The wisp went and lay down next to it. But that’s a beautiful oven, and I’ve learned a thing or two about fire you can have for nothing.',
      },
      {
        ask: 'I’ve asked everybody in the village to try. That’s thirty bowls of dough in thirty kitchens, all on the same night. I need cloths to cover them, and planks to carry them on. And please buy some more upgrades or buildings, because I want your kitchen in this as well.',
        thanks:
          'Not one of them rose. Do you know, I’m almost glad? I thought it was me. It isn’t anybody’s fault. It’s as if the bread were tired.',
      },
      {
        ask: 'Well, I’ve got thirty flat loaves and thirty people who feel sorry for themselves. So we’re going to have supper all the same. I need tonic for the jugs and a lot of greens to put on top. Chop some wood for the big fire, and catch a couple of wisps for the yard. Nobody’s to go home early.',
        thanks: 'They’ve all come, every one of them. Sit here by the fire, next to the bowl.',
      },
    ],
    ending: [
      'There’s one bowl of dough left over, and Widow Garrick puts it down by the fire and forgets about it. It’s a good supper. When the jugs are empty, somebody says there ought to be a story, one of the really old ones. Everybody knows which one they mean. “Once,” the miller begins, and there he stops. He can’t remember how it goes on.',
      'Nobody can. They try, though. One of them is sure there was a floor in it. Somebody’s aunt used to do a voice. They argue and laugh, and put it together wrongly in four different ways, until the fire has burned down. They don’t get past the beginning.',
      'Then Widow Garrick picks up the bowl, and she doesn’t say anything for a while. The dough has risen. It’s only by the width of a finger, and by morning it’s flat again. But everybody saw it. “Same time next week,” she says, and she fills a small jar from the bowl for you to take home. “And somebody ask their grandmother about that floor.”',
    ],
  },
  blanket: {
    quests: [
      {
        ask: 'I had such a strange dream. Somebody was sitting in the dark, and all I could see was their feet. They were so cold, the poor thing. I woke up and thought, I’ll make them a blanket. Could you bring me some cloth to begin with? And go out picking for a while, to see what there is for dyes.',
        thanks:
          'That’s a good beginning. I don’t know who it’s for, and I know how that sounds. But you didn’t laugh, and I won’t forget it.',
      },
      {
        ask: 'I had the dream again, and I got a better look. Those are very big feet. My loom’s only as wide as I am, so I’ll have to build a wider one. I need planks for the frame. And would you chop some wood too? The beam at the top has got to be as thick as a tree.',
        thanks:
          'I have to walk from one end of it to the other now. It’s doing me good. You can have my old pattern for cutting things out. It wastes less than yours does.',
      },
      {
        ask: 'It ought to be blue. Not a sad blue. It should be the colour you see in the window when you wake up a little too early. I need berries for the dye, or whatever else you can find in the woods, and some green plants to take the edge off it.',
        thanks:
          'That’s it exactly. I hung it on the line, and three people stopped at my gate and yawned. Here, I picked far too many of these.',
      },
      {
        ask: 'I’m sewing at night as well now. I have to, because it’s getting dark so early this year. Would you catch a few wisps for me to work by? And would you make some more cloth? I’ve reached the knees, and I’ve used up everything I had.',
        thanks:
          'The wisps are so good. They sit along the edge in a row and never say a word. They seem to like this blanket. I’ve worked out a quicker way to throw the shuttle, too. Look.',
      },
      {
        ask: 'Oh, I could cry. There are moths in it! I need tonic to wash the whole thing, and that’s a bathtub full. And would you brew some more here beside me? I think the smell keeps them away.',
        thanks:
          'We’ve saved nearly all of it. The holes are tiny, and I’ve darned them in yellow. They look like lamps, a long way off. I like it better than before.',
      },
      {
        ask: 'It’s so thick now that I’ve broken every needle in the house. I need metal bars for some really big ones. And would you refine some plants? If I put a drop of essence on the point, it goes through as if it were butter.',
        thanks:
          'This one’s as long as my arm, and the blacksmith asked me if I was going to war. I told him I was going to bed. You ought to try essence on your own tools.',
      },
      {
        ask: 'I’ve got to spread it out, or I’ll never see if it’s straight. It won’t fit in the house, so it’ll have to be the top field. Would you go over it and pick everything that has thorns? I need logs to hold down the corners. And drink a potion first. It’s a long way across.',
        thanks:
          'It covered the whole field, and it’s straight. Then the sheep went and lay down on it, all ninety, and we couldn’t get them to move for an hour. They were glowing a little when they got up. This came off them.',
      },
      {
        ask: 'There’s only the hem left. I want everybody to do a bit of it, so I’ve asked the whole valley to come. I need plant essence for the thread and a lot of cloth for the edge. And please make some of it here with me. I’d like the two of us to put in the last stitch.',
        thanks: 'There. It’s finished. Hold that end, would you, and help me fold it.',
      },
    ],
    ending: [
      'It takes twenty people to fold the blanket. While they’re doing it, they start to tell each other about their dreams. Dr Imrie has seen somebody sitting in the dark. So have two of the Marlow sisters. None of them had ever mentioned it. “Were they frightened?” asks Sorrel. Everybody thinks about it. “No,” says Dr Imrie. “Only very tired.”',
      'You ask where the blanket should go. Sorrel has no idea. She puts it in the big chest under her window, with lavender between the folds. “I don’t have the dream any more,” she says. “I think they know it’s ready. Somebody will come and fetch it, when they find out who it’s for.”',
      'She cuts a small blue square from what’s left, with one yellow star on it, and gives it to you. It’s warm, even when you’ve left it out all night. “In case it’s you,” she says.',
    ],
  },
  pause: {
    quests: [
      {
        ask: 'There are eleven clocks in my shop, and this morning every one of them was four minutes slow. One clock can be wrong. Eleven can’t all be wrong in the same way. I shall take them apart, and I need metal bars for new wheels. Would you improve some of your things here while I do it? I’d like a witness.',
        thanks:
          'I’ve replaced every wheel in the shop, and I’m told you now know what an escapement is. They were all right at breakfast. We’ll see.',
      },
      {
        ask: 'It’s happened again, and it was four minutes, as before. I suspect the shelf. If a shelf leans, a pendulum sulks. I need planks for a new one, perfectly level. And would you chop some wood outside, just as you usually do? I want to know if the blows shake the wall.',
        thanks:
          'I’ve never seen a more level shelf. The clocks are still slow. But I listened to your axe for an hour, and I can tell you exactly where you waste your time.',
      },
      {
        ask: 'I’ve been thinking about it. What if my clocks are right, and it’s the day that’s slow? Please don’t repeat that. When two of your familiars come home from their trips, would you ask what time it was where they’ve been? And bring me some ore for weights, so I can build a clock that nobody has touched.',
        thanks:
          'It was four minutes there, too, both times. I haven’t slept very well. One of your familiars brought me this. It thought that a map might cheer me up.',
      },
      {
        ask: 'My sister writes that it’s the oil. She has been saying that since we were children. To be fair to her, I’ll try it. I need the best oil you can brew. And would you refine some wood? I’ll use the pure essence in the smallest clock, and then she can’t say I didn’t.',
        thanks:
          'It isn’t the oil. But they run so quietly now that I noticed something. They don’t lose time all day long. They stop, all together, for a moment. Then they go on.',
      },
      {
        ask: 'I put my ear to the floor last night, at my age. The pause is louder down there. Would you do a couple of digs, and stop now and then to listen? And do plenty of mining. I want you to be as deep in the hill as you can get when it happens.',
        thanks:
          'So you felt it as well. You said that the rock went still. I’d hoped you would tell me I was imagining it. You’d better have these. They fell off my shelf during the last one.',
      },
      {
        ask: 'I’ve been going about this the wrong way round. I’ve tried to cure my clocks, and they aren’t ill. They’re keeping time with something. So I’m going to build one that does it properly. I need metal bars for the works and metal essence for the spring. Improve your own things while you wait, and catch a couple of wisps. I believe they can hear it too.',
        thanks: 'It’s wound. Would you give the pendulum a push? I find I don’t want to.',
      },
    ],
    ending: [
      'The new clock ticks nine times. Then it waits. You count under your breath, because there’s nothing else to do, and when you get to nine it starts again. Piers has gone pale. “I didn’t build that,” he says. “I left room for it, and it came in by itself.”',
      'All the other clocks in the shop are stopping and starting with it. So are the wisps. After a while you notice that the two of you have begun to breathe in time as well. It’s very restful, and Piers opens the window so that neither of you nods off.',
      '“I used to be able to set my watch by the world,” he says. “Now I think I ought to be glad each time it goes on.” He never sells that clock. He writes down the length of the pause each evening, in a column, and he doesn’t say why he’s started to use a new pencil for it. For you he makes a watch that waits, and it has never once been late.',
    ],
  },
  letters: {
    quests: [
      {
        ask: 'My bag’s had a false bottom all these years, and I never knew! It gave way this morning, and seven letters fell out. They’re older than the post office. I need some cloth to mend the bag. And would you catch a wisp for me, so I can make out the addresses?',
        thanks:
          'I can read them now, and I don’t know a single one of these places. But they’ve got stamps on. If it’s got a stamp on, it gets delivered. That’s the job.',
      },
      {
        ask: 'The first one’s for “The house with the turf roof, under the hill”. Well, I know a turf house, and you’ve been digging in it! Would you do a couple of digs there and find out who lived in it? And I need some planks. I’m going to put up a letter box.',
        thanks:
          'There’s nobody in, and there hasn’t been for hundreds of years. I put it through the box all the same. I found this map on the step. It wasn’t there when I arrived.',
      },
      {
        ask: 'This one just says “Seven Stiles, by the straight road”. There’s no such road. I’ve asked everybody. When two of your familiars get back from their trips, would you find out if they’ve ever come across it? And I could do with some greens for my sandwiches. I may be gone for a while.',
        thanks:
          'It’s a line in the grass, and you can only see it at sunset. I walked along it until it went into the ground. I left the letter there, under a stone. I know a lot more short cuts now.',
      },
      {
        ask: 'The next one’s addressed to somebody “care of the mill”. They don’t mean the new miller, because I asked, and he went a funny colour. It must be the drowned one. Would you do a couple of digs there? And chop some wood while you’re near the river. I’ll need a raft.',
        thanks:
          'There’s a hook by the door with a bundle of post on it, all neatly tied up, so somebody was expecting more. I hung mine up with the rest. You get a feeling for where things are, after a while.',
      },
      {
        ask: 'I was caught in the rain, and the ink’s started to run. I need oil to rub into the paper before it’s too late. And would you make some cloth I can wrap them in? I’ve kept these dry for one whole month. The last person managed it for a few hundred years.',
        thanks:
          'They’re safe. I had to open one to dry it. I didn’t read it, but I couldn’t help seeing how it began. It said, “I hope that this finds you awake.” Isn’t that an odd way to put it? Have some of this firewood.',
      },
      {
        ask: 'You won’t believe this. There was an answer in the letter box at the turf house! It’s covered in mud, and it’s addressed to me. I want to send something back. Could I have some ore, to weigh the box down? And improve your own things, please, because I’d like you to come with me, and I don’t know what we’ll meet.',
        thanks:
          'There wasn’t anybody there. The answer’s only four words long. It says, “Not here. Further down.” Your familiar sat by the box all night with me. It learned to sort by street.',
      },
      {
        ask: 'Further down it is, then! I’ve got two letters left, and one of them’s for a house that must be underneath all the others. Would you do some digs, as deep as you can? And do some mining as well, where the ground’s too hard for a spade. I’ll be right behind you with the bag.',
        thanks:
          'I pushed it into a crack in the floor, and I listened for it to land. I never heard it. But I’m sure that something down there sighed. Do take these. They came up with the spade.',
      },
      {
        ask: 'There’s one left. I’ve been putting it off, because of the address. I need some good cloth for a new uniform and metal bars for the badge. I want to do this one properly. Catch a few wisps to walk in front of us, and do a couple of digs on the way. You’ll see why when we get there.',
        thanks: 'Here we are. This is the right door, isn’t it? It’s for you.',
      },
    ],
    ending: [
      'The envelope says “To whoever has the workshop on the hill now”. The paper’s so old that it cracks when you unfold it. Somebody has scraped the letter out with a knife, one line after another, until there’s nothing left but a rough grey page.',
      'Nessa turns it over, and then she holds it up to the light. “They’ve missed a bit,” she says. Right at the bottom, where the paper was folded, the knife didn’t reach. It says: “so you see you aren’t the first. I left the kettle for you.”',
      'You’ve had that kettle for as long as you’ve had the workshop. You’ve never wondered where it came from. You put it on, and the two of you drink your tea without saying much. “Seven out of seven,” says Nessa in the end. She hangs her second-best bag on your door, for anything you might want to send. “It doesn’t matter how far down. If it’s got a stamp on, I’ll find a way.”',
    ],
  },
  club: {
    quests: [
      {
        ask: 'I’ve got a new club. It’s called the Finding-Out Club, and it’s for finding out what’s wrong. Something is, and nobody will tell me what. We need a clubhouse, so can I have some logs? And a wisp, because it’s got to have a light on. You’re member number two.',
        thanks:
          'It’s behind the hen house, and the password’s “marmalade”. Rule one is that you write everything down. You’re a good learner, so I don’t have to tell you rule two.',
      },
      {
        ask: 'Thing one is the river. My brother’s boat used to get to the bridge before me, and now I always win, and I’m not even running. Can one of your familiars look at it from far away, and come home and tell us? And can you mine some stones? I’m going to throw them in and see where they go.',
        thanks:
          'They don’t go anywhere! They used to roll. I’ve written down “river is slow”. Your familiar saw some lumpy ground too, so I did a map. It’s quite a good one.',
      },
      {
        ask: 'Thing two is that there aren’t as many stars. I counted. Mum says I counted wrong, so I need a better telescope. Can I have some metal essence for the mirror, and planks to stand it on? It’s got to be really shiny.',
        thanks:
          'I was right! There’s a whole bit where there aren’t any. And the ones next to it are blinking, like when you’re trying to stay up. I’ve told everyone you helped.',
      },
      {
        ask: 'Thing three is my great-uncle Bram. He fell asleep in his chair on Tuesday, and he hasn’t woken up. He isn’t ill, he just snores. Can I have some tonic for him? And can you brew some more next to his chair, so he smells it? He likes the smell.',
        thanks:
          'He smiled, but he didn’t wake up. Auntie’s put a cushion behind him. She says he’s had a long week. I think it’s a clue. I’ve written it down in red.',
      },
      {
        ask: 'Thing four is the hens. They go to bed at lunchtime! I shouted “It’s DAY!” and they looked at me and went anyway. Can I have some greens to keep them busy? And can you go and pick things near the hen house and be quite loud?',
        thanks:
          'It worked for one hen. Her name’s Captain, and she’s in the club now. We picked too much, so you can have the rest. Captain doesn’t like the stalks.',
      },
      {
        ask: 'We need secret ink, because my brother’s been reading the notebook. I need berries or something else that’s squishy. And can you refine some plants? If you put essence in, it only shows up when you really want to know what it says.',
        thanks:
          'He held it upside down and said it was blank! So he didn’t really want to know. You can have the recipe. It works for runes and things as well.',
      },
      {
        ask: 'I put my ear on the ground, and it’s making a noise. It’s like when Dad’s asleep in the next room. So we’ve got to have a hole for looking in. Can you do three digs? And I need some ore, to put round the edge, so Captain doesn’t fall in.',
        thanks:
          'I looked in for ages. I couldn’t see anyone. But it was warm, and it went in and out. I said hello, just to be polite. Captain found all these bits of pot.',
      },
      {
        ask: 'Thing five is the echo. When you shout into the quarry, it should come straight back, and now you’ve got to wait. Can you do some mining there and shout as well? Improve your things first, because it’s cold. And make lots of mana. I want to see if that makes it quicker.',
        thanks:
          'It was quicker with the mana! It was only a bit, but I counted. So that’s a real clue. You can go home the short way with me, I’ll show you.',
      },
      {
        ask: 'We’ve got five things now, so we’ve got to tell the grown-ups. I’m going to do a talk. I need planks for a stage, and cloth for the curtain, because they listen better if there’s a curtain. You stand next to me and nod.',
        thanks:
          'They clapped, and then they had cake. Nobody asked me anything. But one old lady at the back didn’t have any cake. She was looking at my drawing of the river. Your familiar held the curtain. It’s an honorary member.',
      },
      {
        ask: 'I know what’s wrong now. I worked it out in bed. But I’ve got to be really sure before I write it on the last page. Can you do two more digs, and I’ll listen again? I need tonic, to stay awake, and oil for my lamp. And three wisps, please. It’s the last meeting, so everyone’s got to be there.',
        thanks: 'OK. I’ve written it down. You can read it now, but use a clean finger.',
      },
    ],
    ending: [
      'The last page says: “WHAT IS WRONG. The river is tired and the stars are tired and the hens and Uncle Bram. It is all the same tired. Somebody is VERY tired and it is coming out everywhere.” Underneath it, Edda has written: “WHAT TO DO. When I am tired and I still have to do something, somebody helps me. SO SOMEBODY SHOULD HELP THEM.” She has underlined it three times.',
      '“It’s not finished,” she says, “because I don’t know who.” She looks at you as if you might be able to tell her. You tell her it’s the best notebook you’ve ever read, and that you’ll keep looking. You mean it. She nods, and gets you to sign the page, below her own name and the print of a hen’s foot.',
      'Then she pins a badge on you. It’s the lid of a jam jar, with a big yellow star on it and a number two. That night, when you’re locking up, you see a light on behind the hen house. She’s put her lamp down on the edge of the hole, where it’ll shine in. Next to it there’s half a jam sandwich, and a note that says: “For when you wake up.”',
    ],
  },
  bookmarks: {
    quests: [
      {
        ask: 'I’ve heard that you’ve started to write things down. Good. Then I’ve got something for you. People leave things in library books, to mark the page: ribbons, bills, and once a slice of ham. I’ve kept all of it in a drawer, and now the drawer’s broken. Could you bring me some planks for a new one? And it’s dark down there, so make some mana, or we won’t see what we’re doing.',
        thanks:
          'The new drawer runs beautifully. While I was moving everything across, I noticed how many of the bookmarks are only slips of paper with a number on them. I’d always thought they were prices. But who would write down a price twice, and with the time next to it?',
      },
      {
        ask: 'They aren’t prices. I’ve got forty of those slips now, and the ink on most of them has faded. They were in books about bees, and roofs, and French knots, so it can’t be anything to do with the books. I’ve heard that plant essence brings old ink back. Could you spare some? And catch me two wisps, so I can hold the paper up to them.',
        thanks:
          'It worked! Listen to this: “Lamp on the north shelf. Filled at six, out by nine.” And the next one: “North shelf again. Ten to nine.” They’re all like that. Somebody noticed how long the lamp lasted, and wrote it on the nearest bit of paper. Then they marked their page with it, and I suppose they went on reading.',
      },
      {
        ask: 'I want to try it for myself. I need oil, and it has to be good oil, or I’ll only be timing the oil. The old bracket on the north shelf has rusted through, too. Would you go and mine some ore for a new one? The smith says she’ll make it while I wait, if I bring her a book with pictures.',
        thanks:
          'I filled it at six, and it was out by twenty to nine. I wrote that on a slip of paper, straight away. And do you know where I found it this morning? In my own book, on page ninety. I don’t remember putting it there.',
      },
      {
        ask: 'I’ve sorted the slips by handwriting, and there are more than a hundred different hands. I need cloth to lay them out on, because the table’s too small and the floor has a draught. Some of those people have grandchildren in the other valleys. If your familiars are going that way, could they make a couple of trips, and ask if anybody ever mentioned a lamp?',
        thanks:
          'Everybody’s grandmother mentioned a lamp! There was a roofer, and a man who kept bees, and two sisters who lived in the same house and never told each other. Every one of them thought that it was only their lamp.',
      },
      {
        ask: 'I’ve been cross with them all week. A hundred people saw it, and not one of them said a word! So I’ve started asking the ones who are still alive. Could you bring some tonic, for the older ones? And do two digs for me, please. The oldest slip mentions a box of even older ones, and I think that’s under the ground by now.',
        thanks:
          'I’m not cross any more. They all told me the same thing. They meant to look into it. But they were so tired that evening, and the next morning it seemed silly. I nearly said, “How odd.” Then I thought of page ninety. So there’s a new rule in the library: nobody writes a slip on their own.',
      },
      {
        ask: 'I’ve invited them all, everybody who ever wrote a slip, and somebody from the family if they can’t come themselves. We’re going to read them out loud, in order. I need planks for more benches, and oil for the lamp on the north shelf. Catch three wisps for the people at the back, and make plenty of mana, so it’s warm. And you’ve got to come. Bring your journal.',
        thanks: 'Come in, come in, and shut the door behind you. We’re just about to light it.',
      },
    ],
    ending: [
      'It takes a long time to read out a hundred and twelve slips of paper. People stand up when it’s their turn. “Filled at six, out by nine,” reads an old roofer, and he sits down again and blows his nose. The two sisters read theirs together. Somebody has brought a pie. When you’ve read a page from your own journal, a woman at the back says, “Oh, thank goodness. I thought it was me.”',
      'It’s Lowen who notices. They’ve stopped in the middle of a sentence, and they’re looking up at the north shelf. The clock says a quarter past eleven. The lamp was filled at six, like all the others, and it’s still burning. Nobody has touched it. There are eighty people in the room, and every one of them is wide awake.',
      'Lowen has the slips bound into a book. They can’t decide what it’s about, so there’s nothing on the spine. It stands beside the door, where everybody has to walk past it. And they’ve given you the ribbons and the bills to keep, because you never know. The next evening they tell you when the lamp went out in the end, and you write it in your journal. It was at ten past three, just after the last of you had gone home.',
    ],
  },
};
