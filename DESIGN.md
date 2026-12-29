# Design rules

The rules the website, the business card and the logo follow. Each rule says what we do about it.
Rules marked **✓** are tested by `node hermes.mjs check`, which also runs after every build. The rest are judged by eye.

**The idea in one line:** black tie. Everything Twixt makes is held between the two silver brackets of the Theria mark.

| | |
|---|---|
| Colors | black `#000000`, white `#ffffff`, silver `#c6c9cd`, and grays between them. Nothing else. |
| Where color comes from | only from the screenshots, and only from the one you are looking at |
| Typeface | Archivo, one family. Wide for names, normal for sentences. |
| Logo | two faceted silver brackets around a white T |
| Every screen of the page | one object in the brackets, one name, one line |

## Taken from KnowingEye and Theria Finance

1. **The dock.** Theria Finance's round home button, pill of icons and round white action button are the site's only menu.
2. **The label that opens.** In Theria Finance the active icon grows its name. The dock does the same.
3. **The ring.** Both apps show progress as a ring. Here a ring fills around the home button as you scroll, and another one shows how many days a project takes.
4. **The two-way switch.** Theria Finance's capsule tabs switch between prices, and between the smaller projects.
5. **The eye.** KnowingEye's eye follows the pointer. It is the KnowingEye icon in the dock, and it still follows.
6. **The photo as the room.** KnowingEye sits its panels on one full-screen photo. The portrait does that job on the first screen.
7. **No divider lines.** Theria Finance is borderless. Surfaces separate by shade.
8. **The brackets.** Theria Finance's own logo is two brackets with an F. Same brackets, now silver, with a T.
9. **Left out on purpose:** small capital labels, code-style lettering for tiny text, 01 and 02 numbering, blurred glass, green.

## The idea

10. One idea, used everywhere. If something does not fit "held in the brackets", it goes.
11. Say the idea in one sentence before drawing anything.
12. One memorable thing per page. Here it is the metal. Everything around it stays quiet.
13. The look must come from the owner. It uses his logo, his apps, his photo and his prices.
14. Try the swap test: if another developer's name fits on the page without changes, start again.
15. Do not decorate. Every mark on the page holds, names, shows or leads somewhere.
16. Before publishing, take one thing away.
17. Take one real risk. Here the menu, the title style and the whole page depend on two pieces of metal.

## Layout

18. One thing per screen. Each scene fills the window and shows a single system.
19. The work is the biggest thing on every screen.
20. The eye should land in the same order each time: object, name, line.
21. Use one spacing scale and never leave it: 4, 8, 12, 16, 24, 32, 48, 64, 96. **✓**
22. Line things up with something. Names line up with the left edge of the page, the dock with its center.
23. Let one thing break the frame. On a computer, the name overlaps the screen it belongs to. A bracket never crosses it, except in the opening scene.
24. Leave black empty. Empty space is what makes the metal look expensive.
25. Shape the frame to the content: wide for a dashboard, tall for phones, square for a code.
26. Corners tell you what is what: cut corners hold work, full rounds are buttons.
27. Never repeat a row of equal cards. **✓**
28. The page must work at 320 pixels wide and at 2560.
29. Check the short laptop screen (1366 by 768) first. Most offices have one.
30. Nothing may scroll sideways. **✓**
31. Keep the menu in the same place on every screen size.
32. Keep the menu clear of the text at every size.

## Type

33. One family. Make contrast with width and size before adding a second typeface. **✓**
34. No default typefaces: not Inter, Roboto, Poppins, Space Grotesk or the system font. **✓**
35. Check that the typeface has a real peso sign.
36. Names big, sentences small, nothing in between.
37. Big text gets tight spacing, small text gets normal spacing.
38. No weight below 400.
39. Never set labels in capitals with wide spacing. **✓**
40. Never color or slant one word of a heading to make it look designed.
41. Keep lines under 60 characters. **✓**
42. Prices and phone numbers use figures of equal width, so they do not jump.
43. Keep a number and its unit on one line: "7 days", "PHP 7,500".
44. No single word left alone on the last line.
45. Text must read before the typeface arrives, and not jump when it does.
46. The two T's in "Twixt Tamera" are the T from the logo. The name and the mark are the same person.

## Color and light

47. Real black, not dark blue or dark gray posing as black. **✓**
48. No color in the page itself. The site is black, silver and white. **✓**
49. Color means "this one is on". The screen in front of you has color, the others are silver.
50. No green anywhere in the brand. **✓**
51. Off-white for sentences, pure white only for names and the T. Pure white paragraphs glare on black.
52. Raise things by making them lighter. Shadows do not show on black.
53. Small text needs a contrast of at least 7 to 1. **✓**
54. The metal gets its light from a studio: one big lamp, one thin one, and the screen it holds.
55. The logo's flat version keeps the same light: bright on the upper left, darker on the lower right.
56. Dark is the default. A visitor who picks light gets a silver page, and the site remembers. **✓**
57. The light version is designed too. The T stays white because the page turns silver, not white.
58. No gradients as wallpaper, no glow, no grain. **✓**
59. The browser's own bars turn black with the page. **✓**

## Pictures and screenshots

60. Show the real thing. Every system has its real screen, not a drawing of one.
61. Sample data only. Never a real student, client or balance.
62. Say so next to the picture: "sample data". Nobody may mistake an invented result for a real one.
63. Pick the screen that explains the system without words.
64. Cut away what does not help: empty space, side menus, demo notices.
65. No fake laptop or browser drawn around a screenshot.
66. No tilting screenshots in space to look exciting.
67. Phones get phone screenshots. A shrunken dashboard is useless.
68. Take pictures at double size so text stays sharp.
69. Every picture has a description for people who cannot see it. **✓**
70. Give every picture its size in the code, so the page does not jump. **✓**
71. Keep each picture under 250 KB. **✓**
72. If a system can be shown working, show it working. The attendance code on the page is real and changes every 7 seconds.
73. The portrait: dark plain background, light from one side, waist up, room above the head.
74. The portrait is a real photo or nothing. No generated people, no stock photos.
75. The page must look finished without the portrait too.

## Motion

76. One thing moves: the brackets. They fly from one screen to the next and take their shape.
77. Motion explains. The brackets show which thing you are looking at now.
78. Tie the movement to the visitor's scrolling, so they are in control.
79. One arrival, once: the brackets close around the T.
80. No fading and sliding in on every section. **✓**
81. No cards that jump up when you point at them. **✓**
82. Answer a click within a fifth of a second.
83. Things that open grow from where you clicked.
84. Animate position and see-through only, so it stays smooth. The one exception is the dock's label, which opens to the width of its name.
85. Stop drawing when nothing changes, and draw no bigger than needed. The page must not drain a battery or stutter on an office laptop.
86. If someone asked their computer for less motion, the brackets stay still. **✓**
87. Never block scrolling, never take over the scroll wheel.
88. A pointer glow is a party trick. Here the pointer moves the lamp on the metal, and nothing else.

## Controls

89. The main action is always one tap away: the white button is on every screen.
90. Say what a button does. "Text me", not "Get started".
91. The same action has the same name everywhere.
92. Every target is at least 44 pixels on a phone. **✓**
93. Links are links and buttons are buttons, so right-click, middle-click and the back button work. **✓**
94. Pressing must feel like pressing. Buttons shrink a little under the finger.
95. The menu shows where you are.
96. Copying the number shows "Copied" on the button itself, not in a pop-up.
97. A text message starts already written, and the visitor can change it.
98. The site works without a mouse, from the first link to the last. The scene that has the keyboard focus fills the window.
99. The keyboard focus is always visible.
100. No pop-ups, no cookie notice, no chat bubble, no newsletter.
101. No dead ends. The last screen has four ways to reach him.
102. Whatever looks clickable is clickable, and nothing else does.

## Words

103. Fewer than 150 words from the first screen to the last. **✓**
104. One line per system, 12 words at most. **✓**
105. Say what it does for people, not what it is built with.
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
117. Everything within reach of a thumb sits at the bottom.
118. Respect the notch and the home bar.
119. Never switch off zooming. **✓**
120. Text fields use 16 pixel text, so the phone does not zoom in by itself. **✓**
121. Hover effects are for mice only. **✓**
122. Call and text buttons open the phone's own apps.
123. Test on a slow connection and a cheap phone.

## Speed

124. The name and the T are on screen before anything else loads.
125. No framework, no library. The page is plain files. **✓**
126. Load pictures when they are about to be seen. **✓**
127. The whole first view stays under 400 KB.
128. The page works with scripts switched off. **✓**
129. If a computer cannot draw the metal, or cannot keep up with it, the drawn silver version takes over.
130. If the typeface server is down, the page still shows.

## Everyone can use it

131. One main heading, then the rest in order. **✓**
132. A "skip to the work" link for keyboard users. **✓**
133. Icons have names for screen readers. **✓**
134. Decoration is hidden from screen readers. **✓**
135. Nothing depends on color alone.
136. The page states its language. **✓**
137. Text can be made twice as large without breaking.
138. The metal is only decoration. Take it away and nothing is lost.

## What strong portfolios have

139. The name, what he does and proof, before any scrolling.
140. His face. People hire people.
141. Few projects, the best first. Four big ones, then a short switch for the rest.
142. Real systems that real people use, before school exercises.
143. The system he would pitch today comes first.
144. His part in each project is clear and honest, including team projects.
145. A link to try it, wherever a live one exists.
146. A link to the code, wherever it is public.
147. Results in numbers where they exist.
148. Prices, time and terms in plain sight.
149. One clear way to start.
150. Contact on every screen.
151. Where he is, when he answers and which languages he speaks.
152. The site itself is a sample of the work. It has to be the best thing on it.
153. One detail worth telling a friend about: point your phone at the attendance code.
154. A personality. A tux is a choice, a stock photo is not.
155. No skill bars, no percentages for programming languages. **✓**
156. No wall of technology logos. **✓**
157. No "Hi, I'm" and no waving hand. **✓**
158. No résumé pasted into the page.
159. Nothing unfinished in public. Drafts stay out until they are confirmed.
160. The link looks good when shared in a chat: black picture, silver mark, name.
161. Its own address, once bought.
162. Easy to update. Change a line in `data/`, build, done.
163. Private things stay private: no birth date, home address, client names or income goals.

## Signs of a site made by AI, all kept out

Collected from published lists of giveaways. One alone proves nothing. Several together do.

164. Purple or blue-violet gradient. **✓**
165. Headline filled with a gradient. **✓**
166. Near-black page with one acid green or orange accent. **✓**
167. Cream page, large serif headline, terracotta accent.
168. Newspaper look with hairlines and square corners.
169. Small capital label above every heading. **✓**
170. Typewriter font for small labels. **✓**
171. A little pill above the headline saying "New" or "Available for work". **✓**
172. Colored dot in front of a label with no real status behind it. **✓**
173. Three equal boxes with an icon, a title and two lines.
174. "Bento" grid of rounded boxes.
175. Same corner, same gray shadow on everything. **✓**
176. Blurred glass panels. **✓**
177. Glow behind things, or a glow that follows the pointer. **✓**
178. Film grain over the page. **✓**
179. A stripe of color on the left edge of a card. **✓**
180. Sections that fade up as you scroll. **✓**
181. Cards that lift on hover, buttons that only fade on hover. **✓**
182. Centered headline with two buttons under it.
183. Row of big numbers with small captions.
184. Row of gray client logos.
185. 01, 02, 03 on things that are not steps. **✓**
186. An arrow after every link. **✓**
187. Words separated by middle dots. **✓**
188. Long dashes everywhere. **✓**
189. Emoji as icons. **✓**
190. One set of thin line icons for everything. Here each system has an icon taken from itself.
191. One italic word in the headline.
192. Uneven spacing. This is the one people feel without knowing why. **✓**
193. Gray text on gray that nobody can read. **✓**
194. Questions nobody asked, answered in a folding list.
195. Quotes from people who do not exist.
196. Stock photos, or drawn people with no faces.
197. Copy that fits any business. **✓**
198. A dashboard made of made-up charts as decoration.
199. Marquee text sliding across the page.
200. A page that looks finished and says nothing.

## Where these came from

Your own apps first: KnowingEye's theme and pages, Theria Finance's theme, dock and splash screen. Then:

- [Rauno Freiberg's interface guidelines](https://github.com/raunofreiberg/interfaces) and [Vercel's](https://vercel.com/design/guidelines): controls, touch, focus, motion.
- [Linear's design refresh](https://linear.app/now/behind-the-latest-design-refresh): "don't compete for attention you haven't earned" and "structure should be felt, not seen".
- [Raycast](https://www.raycast.com/): one lit object on black, one sentence, one button.
- [rauno.me](https://rauno.me/): a portfolio that moves like a device and needs one sentence of introduction.
- [20 signs a website was made by AI](https://scalr.sg/blog/20-signs-a-website-was-made-by-ai/), [AI slop tells](https://www.925studios.co/blog/ai-slop-design-tells) and [the tells of Claude Code and Codex](https://falia.co/en/insights/web-design/spot-ai-built-website/): the last section.
- [21 developer portfolios](https://colorlib.com/wp/developer-portfolios/): what the good ones have, and what they all share.
