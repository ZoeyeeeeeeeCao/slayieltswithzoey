window.lessonFiveParts=[];
function addReading(id,title,label,source,raw,sections,rows){
 const passage=raw.trim(), questions=rows.trim().split('\n').map((line,index)=>{
 const [key,par,start,end,prompt,text]=line.split('|'),number=index+27;
 const a=passage.indexOf(start,passage.indexOf('('+par+')')),last=passage.indexOf(end,a);
 if(a<0||last<0||!text)throw Error(id+number);
 return {number,keys:key.split('/'),section:sections[number]||'',text:prompt.replaceAll('~','\n'),explanation:{text,evidence:{a,b:last+end.length,paragraph:id==='multitasking'&&number===30?'D–E':par}}};
 });
 window.lessonFiveParts.push({id,title,label,source,category:'3',passage,questions});
}
addReading('animal','The Animal Connection','The Animal Connection','https://ieltsm.com/tests/reading/reading-set-6-test-5/part-3/the-animal-connection/',`
Professor of anthropology Pat Shipman looks at the ways in which our relationships with animals have shaped our own human evolution.

(A) Travel anywhere and you see something so common it may not even catch your attention. Wherever there are people, animals are being walked, herded and fed. Many, such as dogs, cats and sheep, are domesticated, but you will also find people living alongside wild creatures like monkeys and wolves. Close contact with animals is not confined to one particular culture, region or ethnic group but is a universal human trait.

(B) On the face of it this makes little sense. No other mammal adopts individuals from another species, with good reason. Since the ultimate prize in evolution is perpetuating your genes, providing food for another species is counterproductive to success. Even if pets offer friendship, that cannot explain why our bond with other species arose in the first place. Who would bring a ferocious wolf into their home in the hope that thousands of years later it would become a loving pet?

(C) As an anthropologist I have tried to understand this puzzle by looking to the past for the origins of our link with animals. What I found was a long and unbroken evolutionary trail of evidence I call the ‘animal connection’. This trail links to three important developments in human evolution: tool making, language and domestication. If I am correct, and I believe that further research will conclusively show that I am, the animal connection is a hugely significant force instrumental in our global success.

(D) The trail begins at least 2.6 million years ago. That is when the first tools appear in the archaeological record. This development required the intellectual breakthrough of realizing that the properties of an object can be altered. Man learnt how to turn stone into small, sharp items that could cut up animal carcasses, providing them with an evolutionary shortcut to becoming predators.

(E) There were many consequences of the new hunting lifestyle. On the plus side, eating more meat and fat was a requirement for the increase in relative brain size. And since meat tends to come in bigger packages than leaves and roots, meat eaters could spend less time finding food and more on activities like learning and social interaction. On the minus side, preying on animals put our ancestors into direct competition with the other predators that shared their ecosystem, animals such as lions and hyenas. To get the upper hand, they needed more than just tools, and that is where the animal connection comes in. What made it possible for our ancestors to compete successfully with true carnivores was the ability to pay very close attention to the habits of both potential prey and competitors. Knowledge was power, so we acquired a deep understanding of the minds of other animals. Another significant consequence of becoming more predatory was the need to live at lower densities, as successful predators soon exhaust food supplies. The record of the geographic distribution of our ancestors provides further support for my idea that the animal connection has shaped our evolution. Early man lived in Africa and nowhere else, but then underwent a dramatic expansion in territory, forced by the search for new hunting grounds.

(F) Throughout the period of these enormous changes in the lifestyle of our ancestors, gathering, sharing and recording knowledge became increasingly advantageous, and examples of prehistoric art that appear in Europe, Asia, Africa and Australia allow us to eavesdrop on their conversations. Through the art, we realize the main topic was animals: their colours, shapes, postures and habits. This focus is even more striking considering that scenes of human life are rarely depicted. Pictures of people, social interaction and ceremonies are rare.

(G) This leads me on to the development of language. Nobody doubts this proved a major adaptive advantage to our ancestors in developing complex behaviours. How it arose, however, remains a mystery. I believe I am the first to propose a continuity between the strong human-animal link that appeared 2.6 million years ago and the origin of language. The complexity and importance of animal-related information, indicated by the predominance of animal images, spurred early humans to move beyond what other species could achieve. Vervet monkeys, for example, have different cries for eagles and snakes, but they cannot discuss what threats might appear tomorrow. The property of full language is that it is comprised of vocabulary and grammatical rules that can be combined in an infinite number of ways to convey fine shades of meaning.

(H) As our ancestors became more involved with animals, the third product of the animal connection appeared: domestication, which has long been linked with the keeping of animals like sheep. Domestic animals are usually considered as ‘walking larders’, or easy food sources, reflecting the idea that the basis of this change was a drive for greater food security. Looking at the origins of domestication for clues to its underlying reasons, I found fundamental flaws in this idea. Instead, my analysis suggests domestication emerged as a natural progression of our close association with, and understanding of, other species. If domestication was about knowing where your next meal was coming from, the first domesticate ought to have been a food source, yet analysis of fossils shows that the domestication of dogs pre-dated that of any other species, even plants, from wolves. Furthermore, if the objective was to have meat to eat, you wouldn’t select an animal that eats two kilograms of meat a day. It was familiarity with this species that led to eventual domestication.
`,{27:`Questions 27–31
Choose YES if the statement agrees with the information given in the text, choose NO if the statement contradicts the information, or choose NOT GIVEN if there is no information on this.`,32:`Questions 32–36
Complete the summary using the list of words. Choose the correct answer and move it into the gap.

Hunting and the animal connection
Around 2.6 million years ago, humans became predators after they realized the possibility of object 32 ___. Once humans were hunters, they benefited from better 33 ___ and extra time which could be spent on non-physical activities. However, the more humans came to depend on meat as a food source, the more 34 ___ there was between them and other predators. Humans needed to find an advantage over animals such as lions and hyenas. It wasn’t a spear or knife that gave them this advantage, but the 35 ___ skills that humans began to develop. Then, because humans were such successful predators, they required more 36 ___ and this led to groups of people moving away from Africa.

A. nutrition
B. competition
C. leadership
D. adaptation
E. territory
F. trade
G. connection
H. observation
I. behavior
J. worship`,37:`Questions 37–40
Choose the correct letter.`},`
NOT GIVEN|A|Travel anywhere|wolves.|Travellers are more likely to notice wild animals than domesticated ones.|圈出 more likely … than。作者列出家养和野生动物，只说人和动物相处太常见，容易被忽略。没有比较哪一类更引人注意，也没有给出相反的比较。
YES|A|Close contact|human trait.|All cultures demonstrate a need to have close contact with animals.|先读 not confined to，排除“只限于某种文化”。再看 but 后的 universal human trait，意思是各文化共有的特征，对应 all cultures。
NO|B|Since the ultimate|to success.|Animals benefit from allowing other animal species to share food resources.|Since 引出原因，主句主语是 providing food for another species。作者认为这样做不利于自身基因延续。counterproductive 与题干的 benefit 方向相反。
YES|B|Even if pets|loving pet?|It is unlikely that people initially domesticated wolves for future companionship.|作者用反问表达否定。谁会为了几千年后得到一只温顺的宠物而把猛狼带回家？题干的 unlikely 正好概括这层意思。
NO|C|What I found|connection’.|There are periods of human evolution for which we have little information about man’s relationship with animals.|题干说某些时期缺少资料。作者用 long and unbroken 形容证据链，强调从过去延续至今，没有中断，方向与题干相反。
D/adaptation|D|This development|becoming predators.|object ___|can be altered 表示物体的属性可以改变。下句以石头被加工成利器为例，object adaptation 在这里指改造物体。
A/nutrition|E|On the plus|social interaction.|better ___|better 后接名词。肉类和脂肪对应营养改善，觅食时间缩短对应 and 后的 extra time。把两项好处分开就能确定 nutrition。
B/competition|E|On the minus|hyenas.|the more ___ there was|看到 between them and other predators，回原文找双方关系。direct competition 指共同争夺猎物，正好补全 the more … the more … 结构。
H/observation|E|What made it|and competitors.|___ skills|长句主干是 What made it possible … was the ability …。真正的优势是密切留意猎物和对手的习性。把 pay very close attention 概括为 observation。
E/territory|E|Another significant|hunting grounds.|required more ___|捕猎效率高会耗尽当地食物，迫使人群分散寻找新猎场。expansion in territory 直接对应 required more territory，离开非洲是结果。
B|F|Throughout the period|and habits.|What is the writer’s main argument in the sixth paragraph?~A. Prehistoric art allows us to date human migration patterns.~B. Early man valued the communication of knowledge about animal behaviour and appearance.~C. There is evidence of big lifestyle differences between early humans in different regions.~D. There was little spoken interaction between different groups of people.|主旨要把两句合起来。sharing and recording 对应交流知识，colours 和 shapes 对应外形，postures 和 habits 对应行为。列举各洲只说明画作分布广，推不出生活方式差异。
D|G|I believe|could achieve.|What is the writer doing in the seventh paragraph?~A. rejecting an established theory about human evolution.~B. emphasizing the value of art in language development.~C. expressing doubt about the initial purpose of communication.~D. making a claim about the way that language developed.|题目问作者在做什么。I believe 和 propose 引出作者自己的假说，认为交流复杂的动物信息推动了语言发展。前面的 mystery 只是引入问题。
C|G|Vervet monkeys|of meaning.|The writer refers to vervet monkeys in order to:~A. indicate which animal species have a kind of basic language.~B. show how danger is a significant motivation for human communication.~C. highlight the sophistication of human communication.~D. suggest a possible influence on the way early humans interacted.|猴子可以用不同叫声报警，却无法讨论明天的威胁。下一句强调人类能组合词汇和语法来传达细微含义。举例的目的在于突出这种复杂性。
A|H|Domestic animals|other species.|The writer says that the ‘walking larder’ idea~A. fails to explain the purpose of domestication.~B. is true only for domesticated animals.~C. supports the idea the writer proposes.~D. is based on research the writer has carried out.|walking larders 指随时可用的食物储备。fundamental flaws 表明作者质疑这种解释。最早被驯化的狗自身还要吃肉，因此保障食物供应难以解释驯化的起因。
`);
addReading('memory','World Memory Championships','Memory Champions V2','https://bandwiseielts.com/ielts-reading-practice/memory-champions-or-just-good-at-tricks-2',`
(A) The Examinations School at Oxford University is where, last August, 34 contestants gathered at the World Memory Championships. It is an impressive historical venue, known for its austere yet grandiose setting of oak-paneled rooms, large Gothic windows, and looming portraits of eminent dukes and earls. It is here that generations of Oxford students have been tested in their final exams on their memory and knowledge, and it is here that these contestants were challenged to demonstrate their exceptional mnemonic abilities. Reciting poems, memorizing digit sequences, and recalling faces from photographs are just a few of the tasks that test the limits of human memory in this competitive setting.

(B) They are using a technique known as the loci method, reportedly originating in 477 BC with the Greek poet Simonides of Ceos. He was able to memorize the guest list at a dinner by closing his eyes and recalling each individual around the table. The loci method, which was rediscovered and popularized by Simonides, has become an integral part of historical and modern memory training. This method involves associating items to be remembered with specific physical locations, creating a mental map that facilitates recall. After Simonides's discovery, the loci method became widely embraced across ancient Greece, serving as a fundamental technique for orators and scholars. It was so effective that it was incorporated into educational curricula and became a cornerstone of rhetorical training. Aristotle wrote favorably about it, recognizing its value and effectiveness. Later, a number of treatises on the art of memory were published in Rome, further cementing its importance and utility in memory training. This method not only aids in memorization but also enhances the ability to retrieve information by navigating through these mental loci, effectively walking through a structured memory palace.

(C) One memory champion, Ed Cooke, can memorize the order of ten decks of playing cards in less than one hour or one deck of cards in less than one minute. Psychologists Elizabeth Valentine and John Wilding have teamed up with Eleanor Maguire to study how memory champions like Cooke operate differently from average individuals. Their collaboration aims to explore the neural underpinnings that might explain the exceptional memory skills exhibited by competitors in high-pressure environments such as memory championships. When the researchers analyzed the brain scans from the number memorization, they found that the memory champions were activating some brain regions that were different from those the control subjects were using. These regions are known to be involved in visual memory and spatial navigation.

(D) To enable himself to memorize quickly, Ed Cooke has memorized a specific human being, verb, and object that he associates with every card in the deck. This detailed and highly personalized system allows him to rapidly encode and decode information during competitions. When Cooke commits a deck to memory, he does it three cards in one go, with every three-card group forming a composite picture of a person doing something to an object. This method not only enhances the memorization process but also makes the recall process faster and more efficient. He then places those images along a specific familiar path in his mind, creating a vivid mental journey that he can easily traverse. When it comes to recall, Cooke takes a mental walk along his route and translates the images into cards, effectively and efficiently converting his vivid mental images back into the specific order of the deck. This innovative approach to memory exercises showcases the extraordinary capabilities of mental athletes and the sophisticated strategies they employ to achieve their remarkable feats.

(E) The term ‘photographic memory’ is frequently used to describe people with exceptional recall. Yet, most researchers agree there is no proof that such a memory truly exists. If it is indeed a myth, it highlights how learned strategies are often more effective than natural talent. The belief in ‘photographic memory’ remains a point of contention among the public and scientists alike. Despite the absence of solid scientific evidence, this myth endures, reflecting how society’s fascination with remarkable memory tends to ignore the practical techniques and training that genuinely drive mnemonic success.

(F) The most renowned of the naturals was the Russian journalist S.V. Shereshevski, who could remember long sequences of numbers learned decades before, as well as poems, strings of meaningless syllables, and nearly anything else he was asked to recall. Shereshevski also experienced synaesthesia, a rare sensory condition where the senses are interconnected, which significantly improved his memorization ability. His skills were not limited to these accomplishments; his remarkable memory covered an almost endless range of information, making him a figure of great interest and study. This synthetic trait not only made his memorization tasks easier but also more vivid and long-lasting. His case has been extensively examined, as it offers deep insights into the potential of human memory when enhanced by neurological variations.

(G) K. Anders Ericsson, a well-known psychologist, claims that anyone can develop memory abilities comparable to those of memory champions through consistent practice and proper techniques. During two years of experimentation, S.V. increased his ability to recall numbers from seven to over eighty. This study led Ericsson to conclude that there is no such thing as an innately superior memory. When he revisited original case reports of natural memorizers, he discovered that their remarkable abilities were actually based on the use of specific techniques — sometimes unconsciously — combined with extensive practice. Strategists are usually outstanding at remembering only certain kinds of material, whereas naturals exhibit strong memory across many types of tasks and can retain those memories more easily.
`,{27:`Questions 27–32
The text has seven paragraphs, A–G. Which paragraph contains the following information?`,33:`Questions 33–36
Complete the summary below. Write NO MORE THAN THREE WORDS from the passage for each answer.

• A 33 ___, an action, and a thing are assigned to consecutive cards in the pack.

• Combining these images allows Cooke to memorise 34 ___ at a time.

• The mind pictures are then positioned on a 35 ___.

• The pack of cards is remembered by going for a 36 ___ while the pictures are converted back into cards.`,37:`Questions 37–40
Complete each sentence with the correct ending. Choose the correct answer and move it into the gap.

Valentine, Wilding and Maguire’s experiment shows that the memory contestants 37 ___

After Simonides discovered the loci method in 477 BC, it 38 ___

Ericsson finds out that natural memorizers are better than strategic memorizers at 39 ___

According to K. Anders Ericsson, Shereshevsky’s skills were 40 ___

A. used mainly for educational purposes.
B. activated brain areas associated with visual and spatial memory.
C. became widespread in ancient Greece for memorizing speeches and texts.
D. the result of techniques and extensive practice.
E. retaining a wide variety of tasks
F. benefited from additional cognitive abilities.`},`
D|D|When Cooke|order of the deck.|a description of how a contestant remembers complex sequences|抓住 how。C 段只说 Cooke 记牌有多快。D 段才讲具体步骤，每三张牌合成一幅画，沿熟悉的路线放置，再按顺序还原。
G|G|During two years|over eighty.|an example of how one person’s memory was improved over time|over time 要找时间跨度和前后变化。两年内，S.V. 能记住的数字从七个增加到八十多个。F 段的 decades before 说的是能记多久。
A|A|The Examinations|competitive setting.|a description of a memorizing competition|A 段先交代牛津大学的比赛场地和 34 名选手，再列出背诗、记数字、认人脸等赛项。三项细节共同对应 competition。
E|E|The term|truly exists.|a commonly held belief about memory that many experts say is unproven|frequently used 表明“照相式记忆”说法很普遍。Yet 后的 most researchers 和 no proof 分别对应 many experts 和 unproven。缺少证据不能直接推成已证伪。
B|B|They are using|around the table.|a reference to the first recorded use of memorizing through location|first 让我们找起源。原文用 originating in 477 BC 引出 Simonides，他靠回想每位客人的座位记起名单。位置就是记忆线索。
F|F|Shereshevski also|memorization ability.|a reference to an unusual condition which results in improved memory|rare sensory condition 对应 unusual condition。which 引导的从句说明联觉显著改善了他的记忆能力，补全题干要求的因果关系。
specific human being|D|To enable|in the deck.|A ___, an action, and a thing|按并列顺序回填。an action 对应 verb，a thing 对应 object，第一项就取 specific human being。题干已有 A，填入三个词即可。
three cards|D|When Cooke|an object.|memorise ___ at a time|at a time 与 in one go 都表示“一次”。题目问一次记住的对象和数量，一幅组合画面代表三张牌，所以填 three cards。
specific familiar path|D|He then places|traverse.|positioned on a ___|题干把 places those images 改成被动语态 are positioned。沿着 along 往后找地点，保留两个修饰词 specific 和 familiar，连同 path 正好三个词。
mental walk|D|When it comes|order of the deck.|going for a ___|going for a 对应 takes a。回忆时他在脑海中沿路线行走，同时把画面还原成牌。mental 说明这是想象中的行走。
B|C|When the researchers|spatial navigation.|the memory contestants ___|用三位研究者的姓氏定位 C 段。brain scans 显示选手激活了与视觉记忆和空间导航有关的脑区，These regions 回指上一句的 brain regions。
C|B|After Simonides|rhetorical training.|After Simonides discovered the loci method, it ___|widely embraced 对应 became widespread。演说家和学者都使用地点法。后文虽提到课程，却没有说主要用于教育，A 的 mainly 缩小了范围。
E|G|Strategists are|more easily.|natural memorizers are better at ___|读 whereas 两边的对比。策略型记忆者擅长特定材料，另一类人在多种任务中都能保持记忆。many types 对应 a wide variety，at 后也需要动名词。
D|G|This study led|extensive practice.|Shereshevsky’s skills were ___|题目限定 Ericsson 的观点。G 段说他重新查看案例后，把出色表现归因于特定技巧和大量练习。F 段的联觉是个案描述，容易误选 F。
`);
addReading('australia','200 Years of Australian Landscapes at the Royal Academy in London','200 Years of Australian Landscapes at the Royal Academy in London','https://www.nextbandielts.com/ielts-reading-answers/200-years-of-australian-landscapes-at-the-royal-academy-in-london',`
This exhibition promises to chart the evolution of a nation through its art, but not everyone agrees with the reasons behind the choice of artwork.

(A) For the casual viewer, the exhibition of landscapes, Australia, selected by the Royal Academy of Art, will be a spectacular guide through Australian art history. Included in the exhibition are a range of artists and styles, dating from the earliest days of colonial art and progressing through expressionism and modernism to the greats of the 20th century, culminating with the current generation of Australian artists. It is hardly surprising, then, that this results in a flexible, wide-ranging notion of landscape.

(B) But this landmark exhibition gives rise to some questions, and perhaps problems, regarding Britain's relationship with its former colony. By choosing a style of painting at which British artists excel, the Academy could be seen as inviting criticism that hints at a telling attitude towards Australian art by comparison. But it is the very theme of landscape that provides the strongest connection to Australian art from Britain. To consider it condescending is perhaps too strong, but for Joanna Mendelssohn, an Australian critic and Associate Professor at the University of NSW's College of Fine Arts (COFA), there is a suggestion that British artistic values have directed this exhibition, rather than allowing Australia the freedom to demonstrate its maturity. What Mendelssohn found surprising about this exhibition was that the underlying rules for the selection of works seemed to have been so conservative. Since the landscape is a very strong British artistic theme, it appeared to her that when the British looked to the art of a former colony, there was a tendency for them to think that those colonies would continue to be like the British themselves. In reviewing Australia, the British insisted on looking at the genre of landscape painting.

(C) Because of colonial ties, it was inevitable during Australian art's formative years that it would reflect Britain's devotion to the beloved landscape before its own character and idiosyncrasies took shape. And while Mendelssohn's concern over the exhibition's conventional selection is valid, the Academy is nevertheless embracing the peculiarities of Australian art from the mid-19th century onward, albeit within the boundaries of landscape. Australia is curated by Kathleen Soriano, director of exhibitions at the Royal Academy. “Certainly the influence of English, French, or German art is much more evident in the early periods, in the early 1800s to mid-1800s,” she says. “What I wanted to show was how Australian art develops a real distinctiveness, associated with the landscape and the light.”

(D) The fusion of tradition of the European kind with something more specifically Australian, and often personal, is crucial to the exhibition, and extends particularly to some of the more contemporary artists involved. Sydney-born video artist Shaun Gladwell is a good example of this. Gladwell's most famous piece, which is featured in the exhibition, is Storm Sequence (2000), a video of Gladwell skateboarding on the Bondi seafront as one of Sydney's signature brutal storms lingers offshore. It is his acknowledgment of landscape (or seascape) tradition, colored by Gladwell's own individualism. “To exhibit my work in this show might make some sense because I was interested in Turner and the idea of atmosphere affecting vision, something I was really interested in around the time of Storm Sequence. I was thinking about this tradition of Romantic landscape, but I wanted to make it personal,” says Gladwell. But he didn't want to just embark on borrowing imagery from elsewhere. He wanted to bring it to his experience and his world through skateboarding and beach culture.

(E) So while it may seem narrow for Britain to reduce Australian art to the genre of landscape, there can be little denying that British landscape painting is still relevant to a current generation of Australian practitioners, however indirectly. Visitors to the exhibition encounter Australian Aboriginal art first, the idea being that these works warrant a prominent position because they were 'first'. Over the last couple of decades, London has hosted many successful exhibitions of Aboriginal art in smaller spaces, but for Soriano, Australia represents an opportunity to place such art in a broader context, with new relationships to the art of the settlers and white Australia. 'One of the reasons landscape makes sense as being the right theme was because Aboriginal art started in and on the landscape,' she says. '[The exhibition] is a beautiful meshing of the two different kinds of art, that allowed me to bring them together comfortably and honestly within this theme. It was important for me to present Indigenous art to audiences, and I felt it was most authentic that it was seen as part of Australian art history, rather than a separate area with a world of its own.'

(F) Meanwhile, Australian critic Mendelssohn also points out that London is increasingly less important to today's generation of artists, and this somewhat weakens the ceremony surrounding the exhibition in London. 'China is the most important art market in the world,' she says. 'If you've made it in Shanghai, you've made it. The world has changed. My students in Australia, who come from all over the world, really want to see Venice Biennale and Art Basel, but they're less interested in going to London. When I was growing up, London was the destination, and then when I was at university all the smart young things wanted to go to New York,' she added. 'Now they want to go everywhere. There's no such thing as the centre and the periphery like there used to be. It's much more complicated.'
`,{27:window.lessonFiveParts[0].questions[0].section,32:`Questions 32–36
Choose the correct letter.`,37:`Questions 37–40
Complete each sentence with the correct ending. Choose the correct answer and move it into the gap.

In spite of its conservatism, the Royal Academy exhibition 37 ___

Australian art of the early to mid-1800s 38 ___

The modern work by Gladwell chosen for the exhibition 39 ___

Including Aboriginal art in the exhibition 40 ___

A. reflects the mood created by the natural environment
B. demonstrates that the dominant art form in Australia is landscape painting
C. demonstrates an understanding of the historical importance of the land
D. showcases a very small number of artists
E. demonstrates a strong European flavour
F. shows an acceptance of the unique qualities of Australian art`},`
NO|A|It is hardly|of landscape.|As expected, the artworks chosen for the exhibition reflect a narrow interpretation of landscape.|As expected 和 hardly surprising 同义，但要判断的是后半句。wide-ranging 表示涵盖面广，与 narrow 相反。E 段的 narrow 评价的是只选风景这个题材。
NOT GIVEN|B|In reviewing|landscape painting.|The Academy rejected Australian suggestions for the subject of the exhibition.|原文说英国方面坚持看风景画。要证明 rejected，还需要澳方曾提出建议且英方拒绝。文中没交代这次沟通，不能从坚持某一主题推断出拒绝。
YES|C|Because of colonial|took shape.|The colonial relationship meant that early Australian landscape painting followed the traditions of English landscape painting.|Because of colonial ties 给出原因，formative years 指早期。澳大利亚艺术形成自身风格之前，延续了英国对风景画的偏爱。
YES|C|“What I wanted|the light.”|The exhibition reflects the fact that Australian art developed its own particular qualities.|策展人明确说想展示澳大利亚艺术如何形成独特风格。develops a real distinctiveness 对应 developed its own particular qualities。
NO|E|So while|indirectly.|Contemporary Australian artists have generally rejected British landscape traditions.|while 引出让步，主句的 little denying 表示几乎无法否认。still relevant 说明这种传统仍有影响，however indirectly 只限定影响方式。
C|B|To consider it|its maturity.|What is the writer's main point in the second paragraph?~A. Australian landscape painting derives from the British tradition.~B. Australian landscape painting is more highly regarded than British.~C. Britain is still imposing its principles on Australian art.~D. British art cannot be compared to Australian art.|抓住 British artistic values have directed this exhibition。批评者担心英国用自己的审美主导选展，限制澳方自主展示。A 讲历史渊源，属于下一段的内容。
B|B|What Mendelssohn|conservative.|What does Joanna Mendelssohn find surprising?~A. Modern Australian landscape painting has great variety.~B. The guidelines for the choice of work were very traditional.~C. Landscape painting remains a popular subject for British artists.~D. The British find the Australian landscape unsuitable as a subject.|读 What … was that … 结构，答案在 that 后。underlying rules 对应 guidelines，selection 对应 choice，conservative 对应 traditional。
A|D|It is his|individualism.|Shaun Gladwell's work is included in the exhibition because~A. it adopts a subjective approach to depicting the landscape.~B. skateboarding is an inspiration to many Australian artists.~C. storms are a significant feature in the Australian landscape.~D. Bondi is an iconic Australian location.|colored by 在这里表示带有个人色彩。own individualism 对应 subjective approach。滑板、风暴和海滩是画面内容，入选理由在于艺术家如何表现风景。
C|E|It was important|its own.'|What was the reason for Soriano including Aboriginal art in the exhibition?~A. It is not well known in London art circles.~B. Aboriginal landscape painting influenced Australian settlers.~C. It is part of the Australian art tradition and not independent of it.~D. Modern Aboriginal painting deals with changes to the landscape.|读清 rather than 前后的取舍。Soriano 希望观众把原住民艺术放回澳大利亚艺术史，避免将它单独割裂出来。伦敦此前已有多次成功展览，排除 A。
A|F|Meanwhile, Australian|she says.|By referring to China, Mendelssohn is making the point that~A. having an exhibition in London is not as important as it used to be.~B. young artists in Britain are not interested in Australian art.~C. art from Shanghai is more important than Australian art.~D. New York is still a preferred destination for young artists.|举例目的题先读例子前的观点。increasingly less important 说的是伦敦地位下降。上海的例子说明艺术家有更多选择，文中没有比较两地作品的价值。
F|C|And while|boundaries of landscape.|In spite of its conservatism, the Royal Academy exhibition ___|In spite of 对应 while 引出的让步。nevertheless 后是重点，embracing 对应 acceptance，peculiarities 对应 unique qualities。选展保守，依然能展示澳洲特色。
E|C|“Certainly the influence|she says.|Australian art of the early to mid-1800s ___|用 early 1800s to mid-1800s 定位。英国、法国和德国艺术的影响在早期尤其明显，把三个国家归为 Europe 即可。
A|D|“To exhibit|says Gladwell.|The modern work by Gladwell chosen for the exhibition ___|Gladwell 关心 atmosphere affecting vision。结合海上风暴的画面可知，作品表现自然环境营造的氛围。注意本题问作品呈现了什么。
C|E|Visitors to|she says.|Including Aboriginal art in the exhibition ___|两处 first 分别指展出顺序和历史先后。策展人又说这种艺术起源于土地，合起来就能看出土地在艺术史上的重要性。
`);
addReading('multitasking','The hazards of multitasking','The Hazards of Multitasking','https://ielts-rocket.com/reading-answers/the-hazards-of-multitasking',`
Doing more than one thing at once – is it always a good idea?

(A) You arrive at the office, review your to-do list and start to feel a headache coming on. You resolve to tackle the items as quickly as possible. While you return calls, you sort e-mail and other letters. You begin keying in slides for tomorrow’s presentation. Then your manager comes in wanting an immediate update on sales figures. You have just opened the spreadsheet when a very important customer calls. With the receiver held between your shoulder and your ear, you continue adding up the sales totals until, 15 minutes later, you finally manage, politely, to get rid of the client. You’ve been multitasking again.

(B) You may believe that anyone who wants to get ahead today should master the art of multitasking. However, a recent study by the Families and Work Institute in New York City has found that 45 per cent of US workers believe that they are asked or expected to work on too many tasks at once. Managers may be surprised to learn that they are actually wasting their workers’ time. As it turns out, the human brain cannot really master the computer’s art of crunching data in the background while moving between process windows. Instead, a growing number of studies show that trying to juggle jobs rather than completing them sequentially can take longer and leave workers with a reduced ability to perform each task. In addition, the stress associated with multitasking may contribute to short-term memory difficulties. The combination results in inefficiency, careless thinking and mistakes – not to mention the possible dangers of divided attention for drivers, air-traffic controllers and others who handle machinery.

(C) How can a time-management strategy that has become part of the common wisdom actually be so wrong? Exploring that question requires a closer look at an area of consciousness research that examines how the brain focuses attention. One of the modern foundations of current knowledge of multitasking was laid in 1935, when the American psychologist John Ridley Stroop reported that processing information from one task could cause interference with another. Stroop noticed that when study participants were asked to name the colour of a word – such as ‘green’ – printed in a different colour – red, for example – they experienced difficulty saying the name of the colour. This phenomenon is thought to occur when two tasks get tangled: the brain must suppress one that has been learned so well that it has become automatic (reading) to attend to a second task that requires concentration (naming the colour).

(D) During the past couple of decades, psychologists have probed more deeply into the nature and limitations of multitasking. Psychologist and brain-researcher Ernst Pöppel, of the Ludwig-Maximilian University in Munich, believes that it is impossible to carry out two or three different tasks simultaneously with the same degree of concentration. He says that seemingly simultaneous awareness and processing of information actually take place in ‘three-second windows’.

(E) In these three-second segments, the brain takes in, as a block, all the data about the environment streaming in from the sensory systems; subsequent events are processed in the next window. So a person can concentrate on a conversation for three seconds, then for three seconds on a crying child, and three seconds on a computer screen. While one subject at a time occupies the foreground of consciousness, the others stay in the background until they, in turn, are given access to the central processor.

(F) Another experiment by psychologist David E. Meyer, of the University of Michigan, quantified just how much time we can lose when we shuttle between tasks. The researchers asked test participants to write a report and check their e-mail at the same time. Those individuals who constantly jumped back and forth between the two tasks took about one and a half times as long to finish as those who completed one job before turning to the other. Each switchover from one task to another meant re-thinking and thus involved additional neural resources. In effect, the brain needs time to shut off the rules for one task and to turn on the rules for another. ‘Multitasking saves time only when it is a matter of relaxed, routine tasks,’ Meyer says. It also takes the brain longer to adapt when switching rapidly back to an interrupted task rather than waiting longer before switching back.

(G) By its nature multitasking is stressful, and the area in the brain most involved with multitasking is also most affected by the resulting stress. Located behind the forehead, the prefrontal cortex – which neuroscientists call the ‘executive’ part of the brain – helps us to assess tasks, prioritise them and assign mental resources. It also ‘marks’ the spot at which a task has been interrupted, so that we can return to it later. This stress can also affect brain cells in another region, the hippocampus, which is important for forming new memories; damage in that area also makes it difficult for a person to acquire new skills.

(H) Psychiatrists Edward Hallowell and John Ratey, of Harvard University, say that multitasking can bring about a brain condition that causes sufferers to constantly seek new information while having difficulties concentrating on its content. All in all, it may be wise to let the e-mail wait while you work on your presentation. You will save time and perform each task better.
`,{27:`Questions 27–31
Look at the following theories and the list of people below. Match each theory with the correct person or people, A–D. You may use any letter more than once.

List of People
A. John Ridley Stroop
B. Ernst Pöppel
C. David E. Meyer
D. Edward Hallowell & John Ratey`,32:`Questions 32–34
Choose the correct letter.`,35:`Questions 35–39
Complete the summary below. Choose NO MORE THAN TWO WORDS from the passage for each answer.

Multitasking and its effects on the brain

The stressful nature of multitasking has been shown to affect parts of the brain. The area most affected is the prefrontal cortex, which is found to the rear of the 35 ___. It is the part of the brain which judges tasks, then puts them in order of importance and allocates 36 ___; it also enables a worker to resume a task which has been put to one side.

A second area, the hippocampus, may also be affected by the stress of multitasking. If any 37 ___ in the hippocampus are affected, people may have problems with storing 38 ___, as well as learning 39 ___.`,40:`Question 40
Choose the correct letter.`},`
B|D|Psychologist and|of concentration.|Less attention will be paid to each task when more than one task is attempted at the same time.|Pöppel 认为同时做两三件事时无法维持同等的专注程度。simultaneously 对应 at the same time，concentration 对应 attention。
C|F|Each switchover|for another.|Repeated changes of task mean that the brain will take a while to adjust.|Meyer 解释了切换的时间成本。大脑要先停用旧规则，再启用新规则。needs time 对应 take a while，切换规则就是 adjust。
A|C|One of the modern|with another.|Using the skills required for one task may make performing another one more difficult.|Stroop 的关键词是 interference。熟练的阅读反应会干扰报出墨色，对应 make performing another one more difficult。
B|D|He says that|next window.|When multitasking, the brain can only focus on single tasks for very short periods.|He 回指 Pöppel。three-second windows 解释了 very short periods。后文用交谈、哭泣的孩子和屏幕举例，说明注意力轮流切换。本组允许重复选 B。
D|H|Psychiatrists|its content.|Multitasking can lead to a medical problem.|Hallowell 和 Ratey 提出多任务可能引发一种脑部问题。bring about 对应 lead to，brain condition 对应 medical problem。注意保留 can 表示的可能性。
B|A|You arrive|as possible.|What is suggested about the worker in the opening paragraph?~A. Anxiety deprived him of sleep the previous night.~B. He feels overwhelmed by his workload.~C. His manager has expressed disapproval.~D. He finds his work dull and uninteresting.|一看待办清单就头疼，急着尽快处理，暗示工作多到让他难以招架。经理要求马上更新数据，没有表达不满。文中也没提失眠或厌倦。
D|B|The combination|handle machinery.|Drivers and air-traffic controllers are mentioned in the passage because they~A. need to perform several tasks at once.~B. are unable to maintain concentration.~C. use their time efficiently.~D. cannot afford to make mistakes.|从职业名称往前读，possible dangers 说明分心出错的后果严重。cannot afford to 在这里指承担不起出错的代价。B 把可能分心说成没有集中注意力的能力。
C|C|Stroop noticed|naming the colour).|In John Ridley Stroop’s experiment, participants found it difficult to~A. tell one colour from another.~B. match up pairs of similar colours.~C. read out the name of one colour printed in another colour.~D. decide what colour looks appropriate for a particular word.|题库选 C，只有它提及字义与墨色冲突。选项的 read out 容易引起误解。实验实际要求报出墨色，例如看到红墨水写的 green 要说 red，并抑制自动读词的反应。
forehead|G|Located behind|mental resources.|to the rear of the ___|to the rear of 与 behind 同义。句首 Located behind the forehead 描述前额叶皮层的位置，题干已有 the，填 forehead。
mental resources|G|Located behind|mental resources.|allocates ___|依次核对三个并列动作。assess 对应 judges，prioritise 对应按重要性排序，assign 对应 allocates。第三个动词的宾语是 mental resources。
brain cells|G|This stress|new memories|If any ___ in the hippocampus are affected|原文 affect 的宾语在题干被动句中变成主语。are affected 提示复数，hippocampus 是位置，受影响的是 brain cells。
new memories|G|This stress|new memories|storing ___|which 引导的从句补充说明海马体的功能。题干用 storing 改写 forming，取原文两词 new memories，保留复数。
new skills|G|damage in that|new skills.|learning ___|as well as 引出第二个影响。learning 对应 acquire，宾语是 new skills。上一空讲记忆，这一空讲技能。
B|C|How can|focuses attention.|The main aim of this passage is to~A. describe areas where multitasking is useful.~B. challenge widely held opinions on multitasking.~C. show the physical damage that multitasking can cause.~D. call for better psychological experiments on multitasking.|common wisdom 对应 widely held opinions，反问 so wrong 表明作者在质疑。全文用干扰、切换耗时和压力挑战“多任务更高效”的看法。C 只概括后面的一部分。
`);
