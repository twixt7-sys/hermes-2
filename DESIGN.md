# Design rules

The rules the website, the business card and the logo follow. Each rule says what we do about it.
Rules marked **✓** are tested by `node hermes.mjs check`, which also runs after every build. The rest are judged by eye.

**The idea in one line:** the frame. The two brackets of the logo open the page, and whatever is chosen has their shape. The scroll stops at every part of the page, goes through what is in it, and moves on.

| | |
|---|---|
| Colors | page `#101010`, surface `#181818`, line `#303030`, text `#F2F2F2`, second text `#A0A0A0`. A light version of the same five. |
| Violet | `#7C3CFF` for the frame, `#9B69FF` where it is text, `#150C28` where it fills a big area. `#6B21FF` and `#5A14E0` in the light version. |
| Film | `#080808` with `#8C8C8C` print on its edge, in the dark version and in the light one |
| Other colors | only from the screenshots, and only from the chosen ones |
| Typefaces | Anybody for names, labels and numbers: its letters can be half as wide or one and a half times as wide. Onest for sentences. Both come with the site, in `website/fonts`. |
| Logo | two violet brackets around a white T, and "Solutions" in violet. Always flat, on the website and on the card. |
| Every section | one question of a visitor, answered. Its name and one fact on a line across the page, one headline under it, then solid panels |
| The grid | one line down the whole page: five parts to its left, three to its right |
| What moves it | GSAP and Lenis while you scroll, WebGL for the three backgrounds, plain CSS for what goes round |

The numbers with a name (`--page`, `--line`, `--title` and so on) stand at the top of `website/style.css`.

## What this site is made of

1. **The frame.** Two violet brackets with cut corners, taken from the logo. They are flat: no metal, no pattern, never repeated as lines. They close around the T when the page opens, mark what is chosen, and grow as big flat shapes behind his photo and behind the form.
2. **Letters that stretch.** A headline comes in narrow and opens to its full width while you scroll. In the opening and on the first screen no letters stretch, because the browser would have to draw them again for every picture.
3. **The scroll is the time of a film.** Every scene is set by how far you are, so it runs forwards and backwards, as fast as you like. The opening is the only part that plays by itself.
4. **Two backgrounds that move.** Behind the first screen and under About lies a dark liquid, and the pointer stirs it. Behind him, when you scroll, and behind the form, the brackets of the logo open into smaller brackets, for as long as you look. Scrolling makes them faster.
5. **Parts that hold.** Every part between the first screen and the form stays in the window while the scroll goes through what is in it: every screen, every price, every step, every year. Then the page moves on. The next project is pulled over the last one along a slanted edge.
6. **The scales.** Thirty thin marks show how many days a project takes. Under "How I work" the panel itself is the path: its upper edge climbs one step for each step of a job, with the slant of the logo, and a violet line goes up along it. Under Experience a violet line goes through the years, and everything he did lights up when the line gets there. A year to come is only outlined.
7. **One bar at the top.** The mark, the sections by name, a pause button, the light switch, and the CV once there is one. The section you are in has a small violet pointer in front of it. The line under the bar says how far you have read. Below 1024 pixels the names wait behind a menu button.
8. **The photo.** He stands in the middle, between his name and the film, cut out, from the waist up, with nothing behind him. When you scroll, the page turns black behind him, and the flat brackets of the logo grow out from behind his shoulders in dark violet. No waves, and no texture. His four roles pass on both sides of him, the main one first.
9. **Left out on purpose:** negatives, red light, sprocket holes, a floating dock, sections that scroll sideways, blurred glass, green, dots that stand for people, a drawn eye.

## The idea

10. One idea, used everywhere: the frame. If something does not open, hold or move on, it is an effect, and it goes.
11. Say the idea in one sentence before drawing anything.
12. One memorable thing per page. Here it is the first screen: him, big, in front of a film of his work with four frames circled in white. What comes after it is quiet and in order.
13. The look must come from the owner. It uses his title, his logo, his apps, his photo and his prices.
14. Try the swap test: if another developer's name fits on the page without changes, start again.
15. Do not decorate. Every mark on the page holds, names, shows or leads somewhere. Only the three backgrounds are there to be looked at.
16. Before publishing, take one thing away.
17. Take one real risk. Here it is a page that stops at every part. It has to be worth the stop, so each step shows something new, and none takes more than half a window.

## Layout

18. One thing at a time. Every part of the page answers one question, and nothing is told in two of them. A project has the window mostly to itself, and stays until the next one opens.
19. A project is one solid panel that fits into one window: the picture on the left, what it is on the right. Below 1200 pixels the picture lies on top. Whose work it is stands above its name from the first step on, and the last step is his own part in it, with the hard part of the job.
20. The eye should land in the same order each time: picture, name, line, facts, buttons. The buttons stand at the same height in every panel.
21. Use one spacing scale and never leave it: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. **✓**
22. One line runs down the whole page, five parts to its left and three to its right. The film, the projects, the step where the work is delivered, the years, the certificates and the message all meet it.
23. The film runs through the first screen from edge to edge and never ends. A sheet that fits exactly is only a grid of boxes.
24. Between two sections there is air: 64 pixels on a phone, 96 on a desk. Inside a panel things stand close together. That is what makes a page look put in order.
25. Shape the frame to the content: wide for a dashboard, tall for a phone app, letters as big as a poster for a code.
26. Panels, buttons and fields have two cut corners, like the logo. A browser that cannot cut them shows square ones. Only the glass and the ends of the brackets are round.
27. No row of three equal cards or more. What belongs together, like the steps under "How I work", shares one panel. **✓**
28. The page must work at 320 pixels wide and at 2560.
29. Check the short laptop screen (1366 by 768) first. Most offices have one. There every part fits into the window together with its headline, and the button that sends the message can be seen without scrolling.
30. Nothing may scroll sideways. Only the film, the line of roles and three phone screens run out of the window, and nothing on them has to be read there. **✓**
31. The bar stays at the top on every screen size.
32. A link to a section stops below the bar, never under it.

## Type

33. Two families. Anybody for names, labels and numbers, Onest for sentences. **✓**
34. No default typefaces: not Inter, Roboto, Poppins, Space Grotesk or the system font. **✓**
35. Check that the typeface has a real peso sign.
36. Names and prices big, sentences small. The one big sentence is the visitor's own message.
37. Big text gets tight spacing, small text gets normal spacing.
38. No weight below 400.
39. No small capitals. A label is written like everything else, only smaller.
40. Never color or slant one word of a heading to make it look designed. The one violet word is "Solutions", and it belongs to the logo.
41. Keep lines under 80 characters. **✓**
42. Prices and phone numbers use figures of equal width, so they do not jump.
43. Keep a number and its unit on one line: "7 days", "PHP 7,500".
44. No single word left alone on the last line. A sentence that no longer fits starts a new one.
45. Text must read before the typeface arrives, and not jump when it does. A narrow stand-in keeps its place. **✓**
46. The front of the card is the first screen of the site: the same letters, his photo, the film with one white circle. On the back the frame he circled is the code. The logo stands beside the name of the business on both sides.

## Color and light

47. The page is near-black #101010, surfaces #181818, lines #303030. **✓**
48. Violet is the only color of the page itself. Everything else is black, white and gray. **✓**
49. Violet has one meaning: here. The frame, your place in the bar, how far you have read, the thing you chose. Other colors only come from the screenshots, and a small frame has to be chosen first.
50. No green anywhere in the brand. **✓**
51. Off-white #F2F2F2 for text and #A0A0A0 for what comes second. Pure white glares.
52. Raise things by making them a little lighter and giving them a thin line. No shadows.
53. Small text needs a contrast of at least 4.5 to 1. **✓**
54. The frames nobody chose are half as bright, so the four that matter stand out before you read a word.
55. The logo's flat version keeps the same light: bright on the upper left, darker on the lower right.
56. Dark is the default. A visitor who picks light gets an off-white page, and the site remembers. **✓**
57. The light version is designed too. It is a light table: the page is white and the film stays black.
58. No gradients as wallpaper, no glow, no grain. One material lies behind things: a dark liquid with wide, soft folds. It is drawn live behind the first screen and the text about him, and its brightest place is at most 30 steps away from the page. Behind him while you scroll, behind the form, and wherever a photo is still missing, there are flat shapes in dark violet: one color each, with a sharp edge and the angles of the logo. The buttons have fine slanted lines, like brushed metal. **✓**
59. The browser's own bars turn black with the page. **✓**

## Pictures and screenshots

60. Show the real thing. Every system has its real screen, not a drawing of one.
61. Sample data only. Never a real student, client or balance.
62. Say so next to the picture: "sample data". It is printed on the edge of the film and under every picture with invented numbers, and the page says once that the people are made up too. Nobody may mistake an invented result for a real one.
63. Pick the screens that explain the system without words. Up to five lie on top of each other, each with a name and one sentence. The scroll goes through them, and a click on a name leads to one. Without scripts they are a strip to swipe.
64. Cut away what does not help: empty space, side menus, demo notices.
65. A thin line around a screenshot and nothing more. No drawn browser windows, laptops or phones.
66. No tilting screenshots in space to look exciting.
67. Phones get phone screenshots. A shrunken dashboard is useless.
68. Take pictures at double size so text stays sharp.
69. Every picture has a description for people who cannot see it. A small frame that only repeats a picture goes by the name of its project. **✓**
70. Give every picture its size in the code, so the page does not jump. **✓**
71. Keep each picture under 250 KB. **✓**
72. If a system can be shown working, show it working. One step of the attendance system is the code itself. It is real, changes every 7 seconds and opens a check-in page on the phone that scans it. An old code is refused.
73. The portrait: cut out, with nothing behind him, so it stands on black, on white and on violet. From the waist up, a little room above the head, at least 1000 pixels wide.
74. The portrait is his real photo. The background was taken away, and nothing about him was changed. The four students in KnowingEye are generated, because a real student may never be shown.
75. The page must look finished without the portrait too.

## Motion

76. The page opens with the logo, small, in the middle of a plain page. The T and both brackets are drawn in thin lines as far as the page has really loaded, and a small percentage below says how far that is. Then the logo fills, rests for a moment, and goes the way it came: the fill fades and the lines run back. His name comes up line by line, he is uncovered from below, and the rest follows. Nothing flies, flashes or fills the window. Only places, sizes and opacities move, so the graphics card does it alone and it runs smoothly while the page is still loading. Scrolling, tapping or typing hurries it. Whoever comes in further down, by a link to a part or by a reload, sees only the whole logo for a moment. When the programs need more than five seconds, the logo fades and the page is there. It does not play for a page that was paused or made still, or in front of the attendance ticket.
77. Motion explains. In the tools, threads run from a project to everything it is made with. Under the prices, marks light up for as many days as the work takes.
78. Scrolling glides. The wheel is softened, so the page slides to a stop. Fingers, keys and the scroll bar work like on any page. Only the left and right keys and a swipe to the side do more: rule 98.
79. What moves on its own can be stopped. One button in the bar pauses all of it, and the page remembers. What nobody can see rests by itself. **✓**
80. What follows the scroll never runs ahead of it. What plays by itself takes at most 2 seconds. Small text is simply there. **✓**
81. No cards that jump up when you point at them. A frame you point at gets its colors, and that is all. **✓**
82. Answer a click within a fifth of a second.
83. Light and dark melt into each other in a third of a second.
84. Animate position, size, shape and see-through, so the graphics card does the work. Only headlines stretch, and only a few at a time.
85. Stop drawing when nothing changes or nobody can see it. The page must not drain a battery or stutter on an office laptop.
86. The page moves by itself for everybody, also on a device that asks for less motion: some phones ask for it without their owner knowing. There the button in the bar makes everything still, not only what moves on its own. Then everything is simply there, and the page remembers. **✓**
87. Never block scrolling, never snap, never turn the wheel into something sideways. A part stays in the window while the scroll goes through it, and every turn of the wheel moves something. On a phone every project stays until its last part was shown, and longer than on a desk, because a swipe goes further than the wheel. On a low phone its text moves closer together to make that possible. When the window is still too low for a part, it scrolls past like on any page. Projects that lie below each other instead of on the deck are uncovered with the same slanted edge, so no phone goes without it.
88. The pointer does something only where it means something: over a big picture it is a round magnifying glass, and in the liquid it makes waves.

## Controls

89. Contact is always in the bar, and the first screen has a button for it.
90. Say what a button does. "Text me", not "Get started".
91. The same action has the same name everywhere.
92. Every target is at least 44 pixels on a phone. **✓**
93. Links are links and buttons are buttons, so right-click, middle-click and the back button work. **✓**
94. Pressing must feel like pressing. Buttons shrink a little under the finger.
95. The bar shows where you are, and the line under it how far you have read.
96. Copying the number shows "Copied" on the button itself, not in a pop-up.
97. The message writes itself like a postcard: one sentence with gaps for the name, three choices and an email address. Asking about a price fills in the first choice. The form, the text and the stamp with its code for a phone all carry the same words. After it the page ends quietly: a small logo, thin lines, four facts, and a map in which the long parts of the page are wider. No giant name.
98. The site works without a mouse, from the first link to the last. The menu closes with Escape and gives the focus back. The left and right keys, or a swipe to the side, turn a page: they go to the part before or after, the way a link in the bar does, and every project is a page of its own. They rest in fields, behind the menu and the ticket, and at the edges of a phone. Nothing on the page mentions the keys or the swipe. On phones and tablets a small note on the first screen says "Scroll down", and goes as soon as somebody does. **✓**
99. The keyboard focus is always visible.
100. No pop-ups, no cookie notice, no chat bubble, no newsletter.
101. No dead ends. The last screen has a form, a text, a call and two profiles. When a message cannot be sent, its words stay and can go as a text.
102. Whatever looks clickable is clickable, and nothing else does.

## Words

103. Fewer than 900 words from the first screen to the last, without the names of the certificates. **✓**
104. One line per system, 12 words at most. **✓**
105. Say what it does for people first. The role and what it is built with stand under it.
106. Use a real number where there is one: 1,500 students, 7 seconds, PHP 3,500.
107. Only claims that are true today. No invented clients, quotes or results.
108. Write like he talks. Short words, "I", no "we" for one person.
109. Cut the word that a competitor could also use.
110. Banned: seamless, elevate, empower, leverage, robust, cutting-edge, innovative, passionate, solutions that. **✓**
111. No long dashes, arrows, dots between words, emoji or exclamation marks. **✓**
112. No "Not X, but Y" and no lists of three for the rhythm.
113. Capital letter at the start, not On Every Word.
114. Show the price. Hiding it wastes everyone's time.
115. If the picture already says it, delete the sentence.

## On a phone

116. Design the phone screen on its own, not as a squeezed desktop.
117. The menu opens over the whole screen, with names big enough for a thumb.
118. Respect the notch and the home bar.
119. Never switch off zooming. **✓**
120. Text fields use 16 pixel text, so the phone does not zoom in by itself. **✓**
121. Hover effects are for mice only. **✓**
122. Call and text buttons open the phone's own apps.
123. Test on a slow connection and a cheap phone.

## Speed

124. The name is on screen within a second, with or without its typeface.
125. No framework, and nothing from another server. Two libraries, GSAP and Lenis, lie in `website/vendor` with their licences, together under 160 KB. Without them the page stands still and is complete. **✓**
126. Load pictures when they are about to be seen. Only the portrait and the small frames of the first screen come at once. **✓**
127. The whole first view stays under 400 KB, without the portrait. **✓**
128. The page works with scripts switched off. **✓**
129. If a computer cannot draw the backgrounds, they go away, and the page stays.
130. The typefaces come with the page. No other server has to answer before it looks right, and none hears about a visit. Only a sent message leaves it, to the service that turns it into an email.

## Everyone can use it

131. One main heading, then the rest in order. **✓**
132. A "skip to the work" link for keyboard users. **✓**
133. Icons have names for screen readers. **✓**
134. Decoration is hidden from screen readers. **✓**
135. Nothing depends on color alone.
136. The page states its language. **✓**
137. Text can be made twice as large without breaking.
138. The frame is only decoration. What it says, a screen reader hears from the page itself.

## What strong portfolios have

139. The name, what he does and proof, before any scrolling.
140. His face. People hire people.
141. Few projects, the best first. Four big ones, then a short list for the rest.
142. Real systems that real people use, before school exercises.
143. The system he would pitch today comes first.
144. His part in each project is clear and honest, including team projects.
145. A link to try it, wherever a live one exists.
146. A link to the code, wherever it is public.
147. Results in numbers where they exist.
148. Prices, time and terms in plain sight. A price that can grow says "Starts at", and what comes after the work, like maintenance, has its price there too. It lies in a strip below, because it is not a third thing to choose.
149. One clear way to start.
150. Contact in the bar on every screen.
151. Where he is, when he answers and which languages he speaks.
152. The site itself is a sample of the work.
153. One detail worth telling a friend about: point your phone at the attendance code.
154. A personality. A suit and a look into the camera are a choice, a stock photo is not.
155. No skill bars, no percentages for programming languages. **✓**
156. No wall of technology logos. The tools are words in groups, tied to the projects that were made with them. What no project here shows stands below in one line.
157. No "Hi, I'm" and no waving hand. **✓**
158. Experience is four lines with dates, not a pasted résumé. It is the only place that tells what he did in which year.
159. Nothing unfinished in public. Drafts stay out until they are confirmed. The exceptions say so themselves, in the place where the real thing will stand: rule 207.
160. The link looks good when shared in a chat: his name, him, the logo.
161. Its own address, once bought.
162. Easy to update. Change a line in `data/`, build, done.
163. Private things stay private: no birth date, home address, client names or income goals.

## Signs of a site made by AI, all kept out

Collected from published lists of giveaways. One alone proves nothing. Several together do.

164. Purple or blue-violet gradient. The violet here is one flat color, and it comes from the logo. **✓**
165. Headline filled with a gradient. **✓**
166. Near-black page with one acid green or orange accent. **✓**
167. Cream page, large serif headline, terracotta accent.
168. Thin lines only work with real content between them. An empty layout stays empty.
169. The label above a headline says where you are, and the one at the end of its line gives one fact. No label only for looks.
170. Typewriter font for labels. There is none here, and no text under 12 pixels. **✓**
171. A little pill above the headline saying "New" or "Available for work". **✓**
172. Colored dot in front of a label with no real status behind it. **✓**
173. Three equal boxes with an icon, a title and two lines.
174. "Bento" grid of rounded boxes.
175. Same corner, same gray shadow on everything. **✓**
176. Blurred glass panels. **✓**
177. Glow behind things, or a glow that follows the pointer. **✓**
178. Film grain over the page. **✓**
179. A stripe of color on the left edge of a card. A thin gray line between two columns is fine. **✓**
180. Sections that move far, slowly, or every time you pass them. **✓**
181. Cards that lift on hover. **✓**
182. Centered headline with two buttons under it.
183. Row of big numbers with small captions, when nobody asked for the numbers.
184. Row of gray client logos.
185. Numbers only for show, like "01" and "02". The numbers on the film are its frames. **✓**
186. An arrow after every link. **✓**
187. Words separated by middle dots. **✓**
188. Long dashes everywhere. **✓**
189. Emoji as icons. **✓**
190. One set of thin line icons for everything. Here there are three, next to the ways to reach him. A system is shown by a frame of itself.
191. One italic word in the headline.
192. Uneven spacing. This is the one people feel without knowing why. **✓**
193. Gray text on gray that nobody can read. **✓**
194. Questions nobody asked, answered in a folding list.
195. Quotes from people who do not exist.
196. Stock photos, or drawn people with no faces.
197. Copy that fits any business. **✓**
198. A dashboard made of made-up charts as decoration. Every screen here is a real screen of a real system, and the page says "sample data".
199. A line of text that slides past on its own and says nothing. The one here holds his four roles, every one of them is true, and it can be paused.
200. A page that looks finished and says nothing.

## Proof, samples and what is missing

201. A claim about a project can be checked. A count comes from its code, a share of the work from its history, and a number nobody has measured says "Figures to come".
202. "How I work" promises only what the agreement in `templates/` promises too. Changing one means changing the other. Every promise stands under the step where it counts.
203. A sample says so at the top of its page, links back here, and asks search engines not to list it. **✓**
204. A sample brings everything with it: nothing comes from another server, its form sends nothing, and nothing is cut off between 320 and 1440 pixels. **✓**
205. Every address that leads into this website leads to something that is there. **✓**
206. What stands on a plate fits on it, and a name stands on one line inside its own button, in every window. **✓**
207. Something that is missing says what it is waiting for: "Quote to come", "Address to come", "Photo to come". It is set in the second text color, it never looks like a button or a link, and it goes the moment the real thing is in `data/`.

## How the files are kept

208. One thing, one place: what the page says is in `data/`, how a part is built is in `lib/site/sections`, how it looks is in `lib/site/styles`. Every file in those two folders is used. **✓**
209. `data/` holds only what the page says. A name Hermes does not know, a missing picture or a note about a project's state stops the build. **✓**
210. `website/` is what the build makes from `data/`. Nobody edits `index.html` or `style.css` by hand. **✓**

## Where these came from

[Jude Michael Arriba's portfolio](https://arribajudemichael.vercel.app/) set the standard: near-black, condensed type, a portrait in the middle of the first screen, solid areas, scrolling that glides, a form at the end. How that page looks in detail is its author's own and is not used here: no name in capitals across a portrait, no browser windows on changing sides, no "01 / 04", no keyboard. Your logo gave the frame, the violet and the brackets behind the form. The film and the white circles come from photography, the form from a postcard. Your own apps gave the code and the threads. Then:

- [Rauno Freiberg's interface guidelines](https://github.com/raunofreiberg/interfaces) and [Vercel's](https://vercel.com/design/guidelines): controls, touch, focus, motion.
- [Linear's design refresh](https://linear.app/now/behind-the-latest-design-refresh): "don't compete for attention you haven't earned" and "structure should be felt, not seen".
- [Raycast](https://www.raycast.com/): one lit object on black, one sentence, one button.
- [rauno.me](https://rauno.me/): a portfolio that moves like a device and needs one sentence of introduction.
- [20 signs a website was made by AI](https://scalr.sg/blog/20-signs-a-website-was-made-by-ai/), [AI slop tells](https://www.925studios.co/blog/ai-slop-design-tells) and [the tells of Claude Code and Codex](https://falia.co/en/insights/web-design/spot-ai-built-website/): the last section.
- [21 developer portfolios](https://colorlib.com/wp/developer-portfolios/): what the good ones have, and what they all share.
- [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Onest](https://github.com/simpals/onest): the two typefaces.
- [GSAP](https://gsap.com/) and [Lenis](https://github.com/darkroomengineering/lenis): the two libraries behind the scrolling. [Web3Forms](https://web3forms.com/) turns the form into an email.
