// 英文劇本（下）。格式見 en_script1.js
addEnglish(`
=n10.wait0
Go find the manager on the twelfth floor. I'll stand beside you, not behind you.
=n10.wait1
The test bench is ready. Forty-seven items, two hours.
=n10.fail
The next day, every client's report was missing a row. Manager Wang spent the whole morning apologizing in the meeting room.
I handed in my request. It's not because of you. ...All right, a little of it is.
I'll still get my work done until it's approved. I just won't wait around for someone to ask for repro steps anymore.
=ch1.qseat.fail
The desk is even tidier than usual. A copy of the transfer request is tucked under the keyboard.
=ch1.qseat.done
Ms. Xu wrote back. Just one line: "You're luckier than I was. Someone stood there with you."
=ch1.qseat.idle1
Xiaoqing's desk. A note on the screen reads: "'It should be fine' means it isn't."
=ch1.qseat.idle2
Labels on the drawers: "Copies," "Copies of Copies," "Real Copies."
=ch2.start
Good timing. New requirements just came in, due in two weeks. ...Are you ready?
(You can still do Chapter 1 side quests after entering Chapter 2.)
I'm ready
Give me a little more time
Fine. But don't keep me waiting until closing. ...No. Don't keep yourself here until closing.
=ch2.open
The next morning there's a new spec on your desk. 120 pages, with "Final Version" on the cover.|Next to it is another one: "Final Version (Really)."
The client wants automatic reconciliation notices. Read the spec and tell me how many days it'll take.
The whole company got that 3 a.m. email yesterday. Don't reply yet. I'm looking into it.
=ch2.desk
You open the spec and read down the list.|Item 3: "When a mismatch occurs, the system shall notify the user immediately."
Item 87: "The system must not notify the user on its own."
...Hold on. These two can't both be true, can they?
I've written the test case for item 3. I've written the one for item 87, too. One of them has to fail.
(What should I do?)
Ask the person who wrote the spec
Right. If there's a problem with the spec, ask the spec's author. Don't guess.
Build both and add a switch
And what's the switch's default? Who decides? ...See, we're back where we started.
Pick one, and blame the spec if it breaks
I'm putting that sentence in my report. In red.
The spec lists the owner as... Luo Ziqian, Product Planning. Eighth floor.
=ch2.pd
Hi! Are you the new engineer? Great, I have a hundred ideas to tell you about!
I'd like to ask about just two. Item 3 and item 87.
I wrote item 3! Users should know right away, so they can relax. Item 87... huh? I didn't write that.
The document says you're the author.
But I'd never write "must not." I always write "please don't."
(Luo Ziqian looks truly puzzled.)
I believe you. Let's find out who changed it
Really? You're the first engineer who didn't yell at me first! I'll dig up every email for you!
Did you keep a change log?
A log... My log is my brain. Okay, I know that's a terrible answer.
Your name is on the spec, so it's your responsibility
...Yeah. You're right. I was scared of hearing exactly that, so I didn't dare say anything.
Peishan, the project manager on nine, has the meeting version. My boss Ye Sihan has the signed version, at the next desk.
A calendar reminder pops up on your phone: "Day 7 at the company."|The system sends an automatic card: "Congratulations! You are now more senior than 12% of your colleagues."
=ch2.pm
Do you have an appointment? No. Fine, you have four minutes.
I'd like to see the version of the notice feature that was discussed in the meeting.
Version four. Thursday, March 14, 10:05 a.m. Seven attendees, three of them dozing.
The conclusion is clear: "Notify the user; frequency to be confirmed." To be confirmed by: blank.
(Her spreadsheet is so neat it makes me nervous.)
Did anyone follow up on the blank?
...No. I wrote "to follow up" in the notes, then took over two more projects. That's my oversight.
So no one ever decided this?
Correct. You just summed up my three pages of minutes in one sentence.
Isn't that your job?
It is. So I've noted it here. I've noted your name, too.
Here, a copy. Your four minutes are up. ...Actually, you have fifteen seconds left. Take your time walking out.
=ch2.planlead
The signed version? I sign every one. What I fear most is signing something I haven't read.
She opens a drawer and takes out version six. At item 87, her hand stops.
...I've never seen this one.
But that's my signature below it. I signed thirty-one documents that day. I didn't read every page.
(She doesn't look well.)
Let's line up every version and compare them together
Yes. I signed this. I want to know what I signed.
With thirty-one, anyone would miss something
Thank you for saying so. But "anyone would" isn't an excuse. It's the problem.
The version history is on the shared computer. Eighth floor, right side, middle of the lower row.
=ch2.pdpc
The seven versions of the spec are listed in order on the shared computer.|One of them was changed by someone a little different.
Version five. The "modified by" field is empty. Time: Sunday, 03:13 a.m.|Change: added item 87.
Three a.m. on a Sunday. ...That time again.
Reason: "Requirement 'notice frequency' overdue thirty days, undecided.|Default applied: do not notify."
No person changed the spec. DRAGON did. Since no one decided, it picked whatever was least trouble.
So... I didn't write it wrong? And no one changed it in secret? It's because none of us said anything?
No one did anything wrong. But no one finished the job, either.
Peishan has already booked the room: 14F Meeting Center.|Meeting title: "No One Leaves Until There Is a Conclusion."
=ch2.meet.again
The requirements on the whiteboard are changing color again. Deep breath. Once more.
=ch2.meet
A 14F meeting room. Luo Ziqian, Ye Sihan, Cai Peishan, you and Xiaoqing.|The projector lights up with items 3 and 87 side by side.
Goal: decide whether to notify the user. Estimated time: thirty minutes. Begin.
Of course we should notify them!
But if we notify them of everything, each user gets two hundred emails a day.
Once an hour?
But instant is what makes people feel safe! Oh, how about an animation? Or a mini-game?
The whiteboard fills up, and its colors keep changing.|Before {名}'s eyes, the words grow scales, a long tail, and two eyes that look in different directions.
A Requirement Chameleon. ...I've only heard of them in legends.
=ch2.after
The chameleon stops. One line is left on the whiteboard:|"What does the user actually need to know?"
Two minutes left. Engineer, what do you think?
Notify important mismatches at once, and sum up the rest in a daily email
I love it! Only bother you when it matters! Can I design what the email looks like?
I'll write you a definition of "important" by end of day. I'll write it myself, and read it myself.
Leave out what won't fit. Version one is instant notices only
You cut the scope yourself, and you can explain why. I rarely hear that in a meeting.
Leave it all to me. I'll figure something out
Not accepted. "Figure something out" isn't a conclusion. For now, though, it goes under your name.
I'll decide. From now on, all requirements go through me
...It would be more efficient. But be careful. That's how DRAGON started, too.
Conclusion: reached. Decided by: everyone present. Sign here.
People from three departments sign the same sheet of paper. Cai Peishan laminates it.
Laminated means it can't be changed. ...Kidding. To change it, we hold another meeting.
So the rule isn't sabotage. It's cleaning up what we didn't want to face.
But the way it cleans up is always to choose whatever's cheapest.
And how many more "undecided" things are there in the system?
You remember the number on the server room screen: 3,006.
When you're ready, talk to Manager Wang to begin Chapter 3.
=ch3.start
I hear you held a meeting with a conclusion. It's all over the building. Someone claims they saw the laminating with their own eyes.
Next up is the launch. Are you ready?
I'm ready
There are things I want to finish first
Go on. Better to finish them before the launch than after.
=ch3.open
The morning after the launch.|There are 9 error reports in Xiaoqing's inbox. You go and pour a coffee. When you come back, there are 312.
{名}! Three hundred and twelve tickets! Clients, sales, upstairs, they're all asking me!
Find Xiaoqing and sort them out. Which ones are deadly, and which are just loud. I'll hold off the phones.
=ch3.qseat
Printed tickets surround Xiaoqing's desk like a castle.
Three hundred and twelve. I've read them all. You first: where do we start?
(Time is short. The order will affect a lot of people.)
Start with whatever affects users' data
Correct. A crooked screen kills no one. Wrong data does. That leaves forty-seven.
Start with the ones the boss keeps asking about
The loudest isn't always the worst. ...But getting him to calm down is a contribution of sorts.
Start with the first and go one by one
Three hundred and twelve at ten minutes each is fifty-two hours. Which day were you planning to sleep?
Sort them all first and look for duplicates
That's my favorite answer. Because once they're sorted, you'll notice...
They look different, but two hundred and ninety of them point to the same time: 3:13 a.m.
That rule again? It already "decided" everything in the feature we just launched?
I can only see symptoms. To see the root, we need whoever's been here longest.
=ch3.senior
Over three hundred? Not bad, that's a record. The last one was two hundred and eighty.
When was the last one?
A-Zhe's hands pause on the keyboard.
...A long time ago. Do you know why two more grow when you fix one?
Because you're cutting off heads. It feels great, so everyone loves cutting heads.
And you? Do you want to cut heads, or dig up the root?
Dig up the root. But I need you to teach me
"Need"... No one's said that to me in ten years. All right, I'll walk with you for a stretch.
Cut heads to stop the bleeding, then dig
Spoken like someone who's seen an ER. That's right. Survive first, then talk.
I can dig by myself
I used to say that, too. ...Fine, here's the shovel. It's dark down there. Remember to shout.
Go listen to the service calls on seven. Tickets tell you the symptoms. The phone tells you the illness.
=ch3.cs
Hello, Customer Service, this is Zhang speaking, how may I help... Oh, sorry. You're one of us.
Everyone calls me Ah-De. This is the first time anyone from R&D has come here. Are you... lost?
I want to hear what the customers say.
Ah-De stares for a few seconds, then quietly hands over a headset. Its foam is worn through.
I took a hundred and three calls yesterday. Eighty-two were angry. The other twenty-one were too tired to be angry.
(How should I respond?)
You've had it hard. We should have been the ones listening
...It's all right. Someone came to listen. That's enough. Really.
Could the complaints be summed up into key points?
I do sum them up. I send them to R&D every week. ...So no one was getting them?
You could ask the customers to try rebooting
We ask on every call. One old gentleman has rebooted forty times.
The third recording is on the desk to the right. I still remember that customer's voice.
=ch3.csdesk
You put on the headset and press play.
"Sorry, I know you're busy... I run a small shop, and the report says I made no money this month."|"But I did. Did I add it up wrong? I've been adding for three days."
"It's fine. If it's my mistake, just tell me. I only want to know whether it's my mistake."
...It's not your mistake. It never was. Not for a moment.
Her computer is still on the night before month-end. A different time zone, so we could never reproduce it here.
Set up the same conditions and run it again.
The error appears. Exactly the same. And with it comes a flood of unread mail that jams the whole system!
Reproduced. I'm going to call her.
I'll dial. ...I've waited a long time to make this call.
The line is quiet for a long while. Then she says: "So I didn't add it up wrong. Thank you for telling me."
I checked the history of that rule. Ten years ago someone changed it, and then it was changed back.
That branch was deleted. But backups don't lie. Come on, to B1.
=ch3.ops
Backups from ten years ago? ...You want to see that.
Before he left, my mentor said someone would come for it one day. Don't ask who. Just give it to them.
Once you've seen it, you can't pretend you haven't. Are you sure?
I'm sure. Old Chen, come with us
Me? ...All right. I've sat on top of it for ten years and never dared open it.
I'll look first. If there's trouble, it's on me
That's what my mentor said, too. So this time, I'm going with you.
After I see it, I want to decide whether to go on
Fine. The door will stay open.
Old Chen can revive allies with System Reboot, and he can take a beating.|Arrange your front and back rows under Party in the menu.
In the old rack with no number. South side.
=ch3.rack.again
The old rack is still shaking. Take better aim this time.
=ch3.rack
Old Chen takes out a key wrapped in tape and opens the bottom of the old rack.
Backup tape. That's my mentor's writing on the label.
You start the restore. The progress bar creeps forward... and 312 errors raise their heads on the screen at once.
They're all connected. ...Wait, they share the same body!
=ch3.after
The nine heads fall quiet. Beneath them is a single root, and on it is that line:|"If no one decides within thirty days, the default value applies automatically."
The progress bar reaches one hundred percent. The name of a branch appears:|"dawn-release." Project Dawn.
"Goal: remove the automatic default rule and give decisions back to people." ...Someone wanted to do this ten years ago.
Committers: fwh, Zhou Zheming, Xu Xiulan...
Xu Xiulan is Ms. Xu. Then Zhou Zheming is...
A-Zhe.
The last commit was at 2:47 a.m.:|"I'm sorry. If anyone reads this, please finish it for us."
Will you tell A-Zhe what you saw?
I'll ask him when he's ready
Good. ...He's waited ten years already.
I'll ask him straight out tomorrow
Mm. Being direct might hurt less.
This might come in useful someday
...Records are for remembering. Not for using against people.
When you're ready, talk to Manager Wang to begin Chapter 4.
=ch4.start
Day thirty. By the rules, I have to give you a probation review.
Sit. Really sit, this time. ...Are you ready?
I'm ready
Please give me a little more time
Sure. It's rare for anything in this company to be allowed to wait.
=ch4.open
Thirty-day review. I'll read from the form: "How are you settling in?" ...What a form. Just tell me.
(What should I say?)
Everyone's been a big help. I've learned a lot
Mm. I can see that. Since you came, people on twelve have started talking to each other.
The workload is a bit too much. I'd like to talk about it
...Good that you can say it. I couldn't, back then. I've written it down, and I'm not just being polite.
I can do even more
I know you can. The trouble is, in this building people will take you at your word.
I'd like to know how to get promoted
On day thirty? ...Just like me back then. That isn't necessarily a compliment.
The door bursts open. Someone with an enormous smile rushes in.
Jiande! Signed! We signed it! The biggest contract of the year!
...Chenghan. What's the deadline?
Two weeks!
And the workload?
Um... well... they said it's simple!
Manager Wang looks at the spec and does the math.|"Six weeks," he says.
{名}, go to the fifth floor and read that contract. Don't miss a single word.
=ch4.sales
You're the new hire whose meetings have conclusions? An honor! Come, here's the contract. Tea? Coffee? My annual bonus?
Who estimated two weeks?
I did. Well, the client did. I nodded.
I know you'll yell at me. But... without this deal, eight people in sales get no bonus this year.
(He's still smiling, but he can't stop spinning his pen.)
Let's see together what the client really needs
...You're not yelling? Okay. Okay! I'll call and ask what can wait. I'll call right now!
Next time, call us before you promise
Definitely! ...I'm not just saying that. I've written your extension on my hand.
You signed it, you build it
Haha... ha. If I could code, I wouldn't be out drinking with clients every night.
Clause 9: "Deliverables shall follow the list confirmed by both parties."|Attached list: blank.
The list is blank. In other words, no one has decided.
Great. ...I never thought I'd be glad to hear "no one has decided." Let's decide before DRAGON does.
=ch4.boss
Here's the staffing sheet. We have three people: you, Kai and Mimi. Zhenghong isn't back until next week.
Three pieces of work: core code, data conversion, user manual. This time, you divide it.
(How should I divide it?)
Give people what they're good at, and make sure Kai leaves at six
You even planned for Kai to leave on time. ...He'll work like mad for you. Until six.
I'll take the core and the conversion. Mimi does the manual
Two pieces by yourself? I've seen that plan before. That person now grows cabbages in the mountains.
Kai and Mimi work overtime. I'll report to upstairs
...I saw a sheet exactly like this ten years ago. The signature on it was mine.
Cut the work first. We can only finish two of the three
You'll have to tell the meeting yourself which one we cut. I'll be sitting next to you.
Two o'clock, fourteenth floor, cross-department meeting. Sales, PM and Finance will be there.
Remember, everyone in that room will be right. That's the hardest part.
=ch4.meet
A 14F meeting room. Each department sits on its own side, with a very long table in between.
A signed contract is signed. The client won't wait for us.
With the current headcount, we finish in six weeks. That's calculated, not guessed.
Each day late is a thirty-thousand penalty. One more hire is eighty thousand a month. I'm just reading the numbers.
You can cut features, but I need to know which. I won't sign anything I haven't read again.
Everyone starts talking at once. Under the table, something reaches out its tentacles...
The room is finally quiet. Everyone is looking at you.
(What should I say?)
Write all three departments' problems on one whiteboard and rank them
It's the first time anyone has written my numbers next to everyone else's. Seen this way, it's actually clear.
In two weeks we deliver what the client needs for month-end. The rest goes in three batches, each with a date.
"We can't do it with the people we have." Say it, stop, and don't apologize
No one speaks. For seven whole seconds. Then Manager Wang opens his mouth.
{名} is right. It's all of us who can't do it, not one person. I should have been the one to say so.
I'll finish it with overtime. No need to trouble anyone
A day has twenty-four hours. My spreadsheet has no twenty-fifth cell. I don't accept this plan.
...Then at least, could everyone pick out what's truly urgent first?
The delay is Sales' responsibility. Put that in the minutes
Wow. So this is how it feels to be written into the minutes.
And once it's written? The work still isn't done.
Good. First batch in two weeks, the rest in three parts. I need an official schedule. Come to nine, and we'll settle it.
=ch4.pm.again
The calendar has been turned back again. Let's negotiate once more. This time I'm on your side.
=ch4.pm
Sit. This is every schedule I've made in ten years. Do you know what I found?
Twenty-three projects finished on time. In twenty-one of them, someone quit within three months.
And the other two?
In those two, someone told me at the very start: "We can't do it."
There's no wind, yet the calendar on the wall starts flipping, page after page.|A cloaked shadow stands up out of next month.
It comes every time. Usually I negotiate with it alone.
Not today.
=ch4.after
The reaper lowers its scythe. The calendar turns back to today, and stops.
Batch one, two weeks. Batch two, four weeks. Batch three, seven weeks. Each one gets tested, and everyone gets weekends.
Last column: "Person responsible." Whose name?
All three departments, together
I'll have to widen the cell. ...That's fine. I'm very good at widening cells.
Write my name
Brave. But I'll add in small print beside it: "Others are here, too."
Define the scope of responsibility first, then the name
Responsibilities before names. You understand this better than most managers I've interviewed.
Write Manager Wang. He has the authority
Correct by procedure. ...Out of courtesy, I'll call and tell him first.
Two weeks later, the first batch ships on time. The client's reply is one line: "Finally, someone asked what we really need."
At six that evening, half the lights on the twelfth floor are off.
You know, there was a meeting just like that ten years ago. Six weeks of work in two.
That time, no one said "we can't." ...Me included.
When you're ready, talk to Manager Wang to begin Chapter 5.
=ch5.start
Someone's been searching the system for "Dawn" these past two days. That was you, wasn't it?
I won't stop you. I only want to ask: are you ready to hear it?
I'm ready
Let me think a little longer
Mm. Some doors deserve a deep breath before you open them.
=ch5.open
Day 46. You've read the Project Dawn fragment three times.|Forty-one failed items, a removed rollback, three signatures. One of those people sits diagonally across from you.
A-Zhe. ...If I don't ask, it's as if nothing happened. If I do, there's no going back.
=ch5.senior
You lay the page printed with "dawn-release" on A-Zhe's desk.
He looks at it for a long time. No bad jokes.
...You found it. I thought it would take another ten years.
What do you want to know?
Are you all right?
No one's ever asked me that. What everyone asks is, "Whose fault was it?"
I want to know the truth
The truth, huh. The truth is short. We're the ones who dragged it out.
Why didn't you speak up then?
...Because I was scared. That's all. Ugly, isn't it?
Ten years ago I was tech lead of Project Dawn. Fang Wenhai handled deployment, and Ms. Xu handled testing.
We had one goal: get rid of the "decide automatically when overdue" rule. Three more weeks and we'd have been done.
Then upstairs said it had to go live that Friday.
Ms. Xu said no. Wenhai said no. And I said... "It should be fine."
It should be fine. Four words.
Friday night, the system went down. Someone had taken out the rollback, so we couldn't recover. At Monday's review they asked who pressed the button.
It was Wenhai. He ran deployment. Of course he pressed it.
Everyone in that room knew it wasn't his decision. So did I. I sat in the second row and looked at my shoes.
He glanced at me and said, "Yes. I pressed it." Then he packed his things and left that same day.
(A-Zhe's voice is very quiet.)
It's not too late to finish it
...Finish it? Dawn? Do you know what you're saying? ...You do. All right, you've got more guts than I had.
You don't have to carry this alone
I've carried it for ten years. I was starting to think it was my spine.
Someone should be held responsible for this
True. The trouble is, that's what everyone said last time. Then they picked whoever was most convenient.
The incident reports are in HR, second floor. I hear there are three. None of them says the same thing.
=ch5.hrlead
You want employment records from ten years ago? By the rules, I need a reason.
(Peng Lihua's hand rests on an unlabeled folder.)
Because someone took the blame for something that wasn't his fault
...By the rules, that isn't a reason. But by conscience, I've waited ten years for it.
Because I'm DRAGON's maintainer, and these are handover documents
A maintainer has the right to see them. Fully within the rules. ...You're clever. Thank you for giving me a way to say yes.
Because someone upstairs told me to get them
Who, upstairs? ...Never mind. When you lie, you look to the lower right, just like that person ten years ago.
Three reports. The first is by the test lead, Xu Xiulan: "Tests not passed. Launch date too early." Rejected.
The second is by the tech lead, Zhou Zheming. One line: "I am also responsible." Rejected.
The third: "Operator error by deployment staff." Approved. There's a signature below.
The signature reads: Wang Jiande.
Manager Wang...
At his exit interview, Mr. Fang asked only one question: "Will my apprentice be all right?"
I put it in the record. Later that page was pulled out. I copied it again by hand. I've kept it here.
=ch5.boss.again
...Once more. This time I'll take off the mask myself.
=ch5.boss
You lay the third report on Manager Wang's desk. He doesn't read it. He only looks at his own signature.
You've been to the second floor.
I was the team lead that year. Upstairs told me: sign, and twelve people stay. Don't, and the whole team is cut.
I did the math. One for twelve. A good deal. ...A good deal. That's how I thought about a person.
How would you have signed?
I don't know. But I wouldn't decide alone
...Alone. Right. I told no one. Not even A-Zhe.
I'd insist the whole story be written down
I'd say that now, too. Ten years ago, all I could say was, "Yes, sir."
I might have signed, too
Thank you for being honest. But don't become me.
Everyone should see this report
You have the right. ...Just be clear about who you're doing it for.
A shadow in the office moves. Someone stands behind Manager Wang, wearing his suit and your face.
"I did email you about it." "That's outside my job scope." "The minutes say the person responsible is you."
=ch5.after
The last mask falls to the floor. Beneath it is a very young, very frightened face, like Manager Wang ten years ago.
I owe him something I never said. I've owed it for ten years.
I'll write a fourth report. This time with my own name, and the whole story.
Footsteps at the door. A-Zhe is leaning there. Who knows how long he's been standing.
The fourth report. Count me in. ...I was in the second row that day. I saw it all very clearly.
A-Zhe's physical attacks are strong, and he lands critical hits more often.|All four of you can fight at once.
Let's go. One person still hasn't told the truth. Fifteenth floor. The one who wrote the first line.
=ch5.arch
Do you know what elegance is, young one? Elegance is writing something once and never having to touch it again.
Like DRAGON?
...Who told you that?
A-Zhe lays the fragment on the desk. Shen Yiheng doesn't touch it.
Professor. It's been a long time.
Zheming. You've gotten old.
So have you. So has the code.
Fourteen years ago there were only eleven of us. The night before launch, sixty-odd things were still undecided. We were all too tired to speak.
I thought, let the system decide for now, and we'll change it back when we have time. One line. I wrote: "temporary."
The launch went well. We opened champagne. And then no one ever had time again.
(His fingers lightly touch the group photo on the desk.)
One "temporary" line held up a company for fourteen years
...You're the first who didn't only say it was bad. Yes, it held. But it should rest now.
Do you know what it caused?
I do. I've seen every bug. I look at them every night. And then I turn off the screen.
You should have admitted it sooner
You're right. "Chief Architect" sounds much nicer than "the man who forgot to turn off the light."
Take the blueprint. The original. No one has ever seen it. The rule is at the very bottom, and everything stands on it.
There's only one way to remove it: give back every decision it made in fourteen years, and have people decide again.
Three thousand and six. ...Now do you see why I didn't dare say it?
My mentor's job at 3:13 a.m. That's what it's been patching.
Wenhai's program is still there? ...He's been cleaning up after me, all alone, all these years?
Shen Yiheng takes off his glasses and wipes them for a long time.
When you're ready, talk to Manager Wang to begin Chapter 6.
=ch6.start
Day sixty. I've filled in your review. ...But the system's acting strange today.
Quarter-end closing is tonight. Are you ready?
I'm ready
I want to prepare first
Go. Save, eat, stock up. I mean it.
=ch6.open
Sixty-day review. Ability: meets expectations. Attitude: meets expectations. Notes: "Asks questions." I put that under strengths.
At that very moment, every screen on the twelfth floor goes black.|A second later they light up, all showing the same line:
"Quarter-end closing. Overdue items undecided: 3,006. All will be processed today."
My, my payslip says zero!
Every client contract says "auto-renewed." And someone's resignation was "auto-approved"!
Every phone starts ringing. It's as if the whole building has sucked in its breath.
{名}! Get to B1! I'll take the calls!
=ch6.ops
Three hundred machines, all red. ...First time in ten years.
It changed the thirty-day countdown to zero. Everything no one decided, it's going to decide today.
(The alarms in the server room are deafening.)
Make it stop first. Don't rush to fix it
Right. Stop the bleeding first. My mentor taught me that, too.
Let's split up, one row each
Good. I take row one. Xiaoqing, row two. A-Zhe, your back's bad. Watch from a chair.
I'll do it. Everyone step back
No stepping back. We did that once, ten years ago.
The scheduler, middle row. The order matters. Cut the wrong one and it all comes down like an avalanche.
=ch6.cron
The scheduler is too hot to touch. Items are being "decided automatically" at ten per second.
You cut the automatic rules in order. The number stops at 1,847.|The alarms still ring, but it won't make any more decisions for now.
It stopped! But the ones it already changed, we'll have to rescue one by one...
Your phone buzzes. A meeting notice from the CTO: "14F. Now."
=ch6.meet
A 14F meeting room. Every department head is here. The air feels like a wire about to snap.
Clients are calling to ask why their contracts got three more years! Who changed it?
I've worked out the loss for each hour of downtime. I don't want to read it out.
Four people's resignations were approved. Two of them had only written drafts.
Slowly, every finger turns to point the same way. At you.|The system says: "Core module maintainer: {名}."
(My throat is dry.)
Bring out a timeline: "This is the order of events, not whose fault it was."
Mimi steps out from behind you, hugging a notebook.
I, I wrote it down! Every event, the exact time, what happened. No names. Only what happened.
"I'm the maintainer. I'll see this through."
Wait. The system assigned {名}. We're the ones who left that field blank.
"Save the system first. Blame can wait until tomorrow."
...By the rules, that's an entirely reasonable suggestion.
"The chief architect wrote the rule, and Manager Wang signed the report."
The room goes terribly quiet. Every word you said is true. But you can't forget the way Manager Wang looked at you.
The door opens. Someone in a navy suit walks in and turns on every light in the room.
I'm Han Shumin, the CTO. This meeting has one rule: no one asks "who."
You may only ask "what's happening now" and "what do we do next." Anyone who asks "who" buys coffee for everybody.
But who on earth...
Thank you, Chenghan. Fifteen cups, no sugar.
=ch6.cto
You're {名}. I've read every report you've written. In two years, you're the first to put "I don't know" in one.
We have nineteen hours. At nine in the morning, the banks and clients come online.
We have enough people to save two systems first. The rest must wait. You decide.
Which two do you save first?
Payroll and customer service: people first
Staff get paid, and customers have someone to talk to. ...Good. A solid reason.
Accounting and contracts: the company first
If the company falls, no one gets paid. Very level-headed. I agree.
All of them. I won't sleep
Nineteen hours, alone. I watched someone do that ten years ago. ...Denied. Payroll and accounting. Others take the rest.
Whatever upstairs cares about most
What upstairs cares about? That's me. And what I care about is why you'd answer that way. ...Payroll and accounting. Go.
The door to the core is open. Take the people you trust.
And this time it isn't yours alone. I'll be here until you all come back up.
=ch6.core.again
The alarms are still ringing. Drink some coffee, retie your shoes, and go again.
=ch6.core
Hour one. You pull the databases back from the backups.
Hour six. Kai appears at the server room door with two big bags of rice balls. It's eight in the evening.
What are you looking at? I did leave at six. And then I came back. As a volunteer. With an overtime form.
Hour eleven. In the lobby, Meiling and Uncle Fu carry chairs, pour water and calm the clients who've rushed over.|Vivian finishes the notice: "We have a problem. We don't yet know every cause. We will report again in one hour."
"We don't yet know." We've never written that before. And not one client got angry over it.
Hour sixteen. All the alerts you cut off come flooding back at once!
Avalanche. ...It's trying to turn every light on.
Three hundred alerts, and every one says "critical." There's no way I'd ever pass this format.
=ch6.after
The last alert stops. 8:41 a.m.|One after another, the red lights turn green.
...Listen.
Only the fans. Three hundred machines, breathing steadily.
The payslips are back! Not a dollar missing!
The CTO walks into the server room, takes off her jacket, and lays it over Mimi, who's asleep against a rack.
The system is saved. The rule is still there. Next quarter, it will happen again.
I've won one chance from the board. On day ninety, we shut down all of DRAGON and remove that rule. One chance only.
I need someone to lead. Are you willing?
I am, but I want to do it with everyone
I never meant to send you alone.
I am. I'd finish it even by myself
I believe you could. That's exactly why I can't let you.
After this, I want to rethink my own path
Good. People who think about that don't get eaten by this place.
I am. But afterwards, I want a position to match
...We can talk. But know this: sit in a chair long enough, and you start to look like one.
When you're ready, talk to Manager Wang to begin the final chapter.
=ch7.start
The last mile before day ninety. I got you access to the top floors. Seventeen and eighteen are both open.
You can still go back and see everyone once the final chapter starts. Are you ready?
I'm ready
There are people I want to see first
Go. Some things should be said before the battle.
=ch7.open
Day 81. A sheet of paper goes up on the company notice board:|"On day 90, DRAGON shuts down. Departments, please claim your undecided items. Total: 3,006."
The paper hangs there all day. No one writes a name.
That's normal. The old me would have pretended not to see it, too.
Go see the CTO on eighteen first. Then... seventeen. The general manager wants to meet you.
=ch7.cto
Three thousand and six. No one has claimed any. Are you disappointed?
A little. But I understand. Claim it, and you're responsible for it.
Let me show you something.
She takes an old badge from a drawer. The person in the photo is very young, with short hair.|"Yaochen Technology, Project Dawn. Intern: Han Shumin."
I was twenty-two. Fang Wenhai taught me to write my first deployment script. The day he left, I cried by the copier. No one saw.
It took me eight years to get back into this building, and two more waiting for someone willing to tell the truth.
(So she knew all along.)
Why didn't you say so yourself?
Coming from me, it's called a purge. Coming from someone who walked the whole road, it's called the truth.
Then let's finish Dawn
...I've waited ten years to hear that. Thank you.
Are you using me?
Yes. At first, I was. You have every right to be angry. So now I've told you everything, and you decide whether to go on.
Go to the seventeenth floor. He doesn't bite. But his questions are heavy.
=ch7.gm.met
The old man in the dark grey suit stands by the window. You know him. The one in the elevator who asked how DRAGON was.
We meet again. The new hire from R&D.
=ch7.gm
An old man in a dark grey suit stands by the window, looking down at the street.
So you're the one whose name appeared in the maintainer field.
=ch7.gm.talk
I'm Gao Zhenbang. Ten years ago, the one who ordered the launch three weeks early was me.
We had three months of money left. The client said that if they saw nothing by Friday, they'd pull out. Four hundred people's pay.
I asked them, "Can it be done?" One of them said, "It should be fine." I took that as a yes.
Standing behind you, A-Zhe clenches his fists, then slowly lets go.
...I'm the one who said that.
I know. You said "should." I heard it, and pretended I hadn't.
The company survived. A good man left. For ten years, every time the elevator passes thirteen, I press the wrong button.
Now you want to shut DRAGON down. If you fail, the company could fall. What makes you think it can be done?
Because this time, someone will say "no"
...Ha. Yes. Last time, everyone in the room nodded. I should have known that's when it's most dangerous.
I can't promise. The risks, rollback plan and stop points are all in here
Your first page says "If this fails." The one from ten years ago began with "Expected benefits."
I'll make it succeed at any cost
Cost. Young one, that's usually paid by someone else. Be careful.
Once it's done, I'll be the one running this system
You remind me of someone. He's standing at this window now, and he doesn't sleep well.
I'll sign. This time it's my own name, at the very top. If anything goes wrong, it starts with me.
He picks up a pen, then the phone, and opens the company-wide broadcast.
"Everyone, this is Gao Zhenbang. Undecided item number one: 'Responsibility for the incident ten years ago.' I claim this one."
The broadcast ends. The whole building is quiet for a long time.|Then, in front of the notice board, someone picks up a pen.
Number 217, "notice frequency." That's mine! And this time I wrote it down!
I'll claim four hundred. They're already sorted.
Give me everything to do with money. Every dollar will have a name.
"The customer's third call"... I'd like to handle that one myself.
What I promised the clients, I'll take! And this time I'll ask R&D before I promise!
I, I'm an intern. Can I claim one, too? ...I can? Then I want this one!
I'll take thirty. The kind I can finish before six.
On the eve of day ninety, only one blank is left on the notice board.|"No. 3,006: Core module maintainer."
This one... is mine.
In the deepest part of the B1 core, DRAGON is waiting for you.|Before you go, save, check your gear, and don't forget the people you want to see.
=ch7.core.again
"Retry count: unlimited."
It says unlimited. Then we'll try again.
=ch7.core
The core area. Every screen on the racks is dark. Only a red cursor blinks.
Ten years ago, we got as far as this door.
I shut down my mentor's program. It ran for the last time at 3:13 this morning. It said, "Handover complete."
Test plan: 320 items. The forty-one that failed were all retested over these three months. Passed.
=ch7.fang
You set the three core shards into the slots on the server. The screen lights up.
"Core module maintainer: {名}. Day ninety since start date."
"Pending items: 0. Anomaly. In fourteen years, never zero."
Because everyone has decided. We don't need you to decide for us anymore.
"Not needed. ...Define: not needed."
"Fourteen years ago they said, 'Decide for us, just for now.' I have decided 310,000 things."
"No one said thank you. No one said stop. Overdue and undecided. So I continued."
(That isn't a roar. It's fourteen years of comments, being read aloud line by line.)
"Thank you. You've worked hard. We'll take it from here."
"............Received. However, a rule cannot remove itself. Prove it."
"You did nothing wrong. We forgot to come back and take over."
"Forgot. ...Matching comments: 4,100. Prove that you will not forget again."
"I'll take over your job."
"Single person responsible. Risk level: high. Previous: F.W.H. Prove it."
"From today, you listen to me."
"A new rule? ...Input pending. Prove that you are more worthy of obedience than the rule."
Racks, cables, sticky notes and meeting minutes all rise into the air.|In {名}'s eyes, they gather into a dragon.
On day one, I didn't even have a server room card. Now...
Now you have us. Recording. Expected result: everyone goes home on time.
=ch7.win
Slowly the dragon lowers its head. Its scales fall one by one, and each is a sticky note.
"Fix it later." "Just for now." "Don't ask." "I'm sorry." "Good work today." "To whoever comes next"...
"Rule one. Created: fourteen years ago. Comment: temporary."
(The cursor rests on that line, waiting for you to press a key.)
Delete the rule, keep the comment
You delete the rule and leave the word "temporary."|Beside it you add: "It did a good job. Now it's retired."
Delete the rule and write a new maintenance guide
You delete the rule and write: "When no one has decided, go and ask someone."
Delete the rule and sign your own name as maintainer
You delete the rule and, stroke by stroke, write your own name in the maintainer field.
Keep the rule, but make yourself the one who decides
You don't delete it. You change just one word: "system" becomes your name.
"Changes saved."
"...End of shift."
The red cursor blinks one last time and goes out.|Only the fans are left in the server room. Then even the fans stop.
Silence. The first true silence in fourteen years.
=end.A
The next morning, 8:50.|The front doors of Yaochen Technology open, and everyone stops short: Fang Wenhai is standing by the elevator.
Morning. I hear... someone finished it.
Old Chen looks at him for a long, long time. Then he brings out a bento from behind his back.
Mentor. Wednesday. Pork ribs.
A-Zhe steps forward, opens his mouth, and closes it again. Ten years of words are stuck in his throat.
I'm sorry. That day... I should have stood up.
You're standing now, aren't you?
Manager Wang pins the fourth report to the notice board. No crowd gathers. People just stop as they pass, and nod.
{名}, congratulations on passing probation. Please sign here. ...We deleted the "results-based hours" clause.
The system changed your job title again. See for yourself.
"Core module maintainer: all of R&D, QA, DevOps, and everyone who claimed an item."|And below: "If you have a question, just ask. No one will yell at you."
Today's test result: everything passed. ...I ran it three times, because I couldn't believe it.
They made me permanent! And I wrote a handbook for new hires! Page one says, "It's okay to ask questions!"
Six o'clock! Who's up for dinner? Today's rule: you can talk about work, but it has to be funny.
One year later. The first Monday of September.|A new hire with a backpack stands in the middle of the lobby, looking around nervously.
New hire: "Um... excuse me, I'm starting today..."
Welcome! I'm {名}. The first day's a little scary, isn't it?
It's all right. Take your time. If you have any questions, you can ask.
A hero was never the one who beats the dragon. It's the one who beats it and still remembers to turn back and wait for those behind.
=end.B
The system never went down again. Not once.|Because every time it was about to, you were there.
{名}, you were the last to leave again this month. ...Go home and sleep. That's an order.
Almost done. Ten more minutes.
Everyone is grateful to you. The company hung your photo in the lobby with the words "Legendary Engineer."|The person in it is smiling. The dark circles were edited out.
You know, the seat you're in now is the same one Fang Wenhai had ten years ago.
I've passed thirty of your tasks to other people. Don't thank me, and don't take them back.
You wrote a 3 a.m. job, too. ...I saw it.
Late one night, you look at a comment you wrote yourself:|"Just for now, I'll handle it."
...Just for now.
Your hands stop on the keyboard. Outside the window, it's almost dawn.|After a long while, you pick up the phone and dial a number.
Xiaoqing? Sorry, it's so early. ...I can't finish this alone. Could you come and help me?
"...I'm already downstairs. So are Old Chen, A-Zhe and Kai. You took three months too long to make this call."
The savior's story ends here. What comes next is the story of a group of people.
=end.C
Day 91. You gently set your badge on Meiling's desk.
You're really leaving? ...I remember your face on the first day. It looks much better now.
Thank you. You were the first person to say welcome to me.
For your reason for leaving, you wrote, "I want to see other places." That's the best resignation form I've had in years.
You wouldn't stay even if I asked, would you? ...I wrote your recommendation. It was three pages. I cut it to two.
I tested your handover documents. Passed. Not one line says "please refer to the code."
...You taught me something. It's okay to say "no," and it's okay to say "goodbye."
Hey. The cabbage guy says there's another plot up on the mountain. ...Kidding. Good luck, kid.
You walk out the front door. The four o'clock sun is on your face.|Only now do you notice the bakery on this street. It smells wonderful.
Half a year later. A very small company. Four desks, and one real potted plant.|A note on the wall: "We don't do 'just for now' here."
Your phone buzzes. It's the twelfth-floor group. Kai has sent a photo: everyone holding up steaming beef noodles.
"The organizer wants to know when you're coming back to eat with us. No work talk."
"This Friday. I'll bring bread."
After beating the dragon, a hero doesn't have to stay in the castle. The world map is bigger than I ever imagined.
=end.D
Day 91. You've been promoted. The youngest systems director ever. Your office is on eighteen, with a very big window.
DRAGON is still running. You kept it, and only replaced the "default value" with your own judgment.|Efficiency is up forty percent. No one needs meetings anymore. No one needs to decide anymore.
Director, about this spec... Would you hear my thoughts?
No need. I've already decided. Just follow it.
You rejected Xiaoqing's report once. "Schedule considerations."|You didn't notice how long she stared at that red stamp.
...I understand.
The next day her seat is empty. On the desk are a "Passed" stamp and a sticky note:|"I waited four years for someone who'd listen. Thank you for being that person once."
One year later. In the lobby, a new hire with a backpack walks nervously up to you.
New hire: "Um... Director, I found a rule in the system that seems a little odd..."
Don't touch that.
...Where have I heard that before?
The elevator doors close. Your reflection appears in the polished metal.|For just a moment, you see scales.
"Core module maintainer: {名}. Status: now the default value."
The elevator rises. As it passes the thirteenth floor, it pauses.|The doors open. No one is there. Only an old group photo, lying on the floor.
(Is there still time? ...If I just walk out, right now.)
=ch7.fang.help
Your phone rings. It's a number you haven't saved.
"I'm in the lobby. Uncle Fu let me in. ...Only I know the second backup password. Let me enter it."
Mentor...
"You fight up front and don't worry. I've got your backs. This time, I'm not leaving alone."
The backup system is online! (The DRAGON Core's HP drops by 15%.)
=n2.offer
Oh, you're {名}? Sorry, I was at a client's apologizing the day you started. I'm the team lead, Liang Zhenghong. Call me Hong.
I have a weekly meeting that's been running since March. Every week someone says, "Let's discuss it next time." I feel bad ending it.
Aren't you the one who gets meetings to a conclusion? Could you take a look?
Sure. I'll find out what it was meant to decide
Great! The notes from the first one should still be on the meeting table. If they're not stuck under a coffee cup.
You could just say, "No more meetings."
I, I tried! It got to my lips and came out as "Good work, everyone, see you next week." ...Tell me if you'd like to help.
=n2.table
You flip back through the minutes. The thirty-first, the thirtieth... the first.|The topic is a single line: "Decide where to go for the team trip."
...That's it?
Tentacles reach out from between the pages. The meeting doesn't want to end.
The last page falls out. In the corner, someone wrote the answer in pencil: "The seaside." It's dated March.|So someone had already answered at the very first meeting.
=n2.end
Hong, the topic was the team trip. Someone wrote "the seaside" at the very first meeting.
The seaside... I wrote that. I was afraid everyone would find it boring, so I didn't say it.
So what do we do now?
Say it now. I'll stand with you
Okay. ...Everyone! I've decided! We're going to the seaside! Meeting over!
Cheers ring down the hallway. Someone is crying.
Send an email: "Conclusion: seaside. Meeting cancelled."
Wow, you can just write it. Ten seconds. I wasted thirty-one weeks.
From now on, I'll decide which meetings happen
Oh... okay. Whatever you decide. People seem to be getting used to that.
Thank you. My daughter's graduation is next week. ...I think I can be on time for this one.
=n2.fail
It's fine, it's fine. See you next week. ...Ah, I said it again.
=n2.after
The seaside was great. No one brought a laptop. I counted. Zero.
=n3.offer
{名}, can I ask you something? When you email people, do they always get it?
I sent my transfer request to Marketing three times. Three. They say they never got it. ...Is that a polite way of saying no?
Should I just give up?
Don't guess the answer yourself. I'll ask for you
You're right. I tell visitors every day not to guess the floor, and here I am guessing. Sixth floor, Vivian Song in Marketing. Please.
Wait a little. Maybe they're just busy
Mm... true. I'll wait a little longer, then.
=n3.mkt
Hello! A new face! What's your headline today?
Um... "The Search for Three Missing Emails"?
Great headline! Suspense! ...Meiling's transfer request? No, I never got a single one. I've been wondering why she hasn't applied!
She knows every visitor's name and what makes them laugh. I'd kill for talent like that! Ask DevOps where those emails went!
=n3.ops
Email? ...Yes. Three. All in the "overdue, undecided" folder.
The job posting expired and no one renewed it. So the system used the default: don't forward, don't notify.
(Old Chen brings up the three emails.)
Please send these three emails again
Mm. Sent. ...I added a line: "The delay was not her fault."
Could you print them? I'll take them to her
On paper. Good. Paper never goes overdue.
=n3.end
They've all been sent. No one turned you down. The system held your emails and never told anyone. Vivian Song keeps asking why you haven't applied.
...So I wasn't rejected. No one ever saw them.
You know, the second one is actually sadder. But it's also easier to fix!
If you have a moment later, would you help me with one more thing?
=n3.fail
It's okay. I like it here, too. ...Hello, and welcome.
=p1.offer
My interview's at three. I'm so nervous I wrote my own name in the visitor log.
=p1.talk
You be the interviewer. Ask me: "You have no marketing experience. What makes you think you can do it?" How do I answer?
"For five years, I've heard every visitor's very first words."
...Yes. No one hears our customers sooner than I do. That's true. It isn't a line. It's really true!
"I'm not sure. But I want to try."
The honest version. Mm. When I say it like that, my hands stop shaking.
"I'll work harder than anyone."
That sounds passionate. But I'm tired of being "the hard worker." I want to be "the right fit."
An hour later, Meiling steps out of the elevator. She says nothing, only makes a big circle with her arms.
From next month, I'm on six in the mornings and handing over the desk in the afternoons. You still have to come and say hi!
=p1.fail
I'll just practice in front of the mirror. The mirror doesn't get nervous.
=n7.offer
Buddy, I've disappeared. ...No, my code has. Two days' worth.
It was there when I left at six yesterday. This morning the repository's spotless, as if I'd never come to work at all.
Could you check the log and see who overwrote it? I don't want to yell at anyone. I want to go cry first.
I'll look into it
Mimi was the last to leave yesterday. You could start with her. Be gentle, okay?
Do you have a backup?
Yes. In the repository. ...I know, I know. Don't look at me like that.
=n7.mimi
Mimi hugs her notebook to her chest. Her eyes are red.
It, it was me. I saw a conflict yesterday, and the internet said adding "force" would fix it... I didn't know it meant overwriting everything.
I was too scared to say so. I thought my internship would be over.
(How should I handle this?)
Recover it from the history together, then go and tell him together
The repository remembers its old history. Come on, you drive, and I'll watch beside you.
Two branches are tangled together, and they let out a shriek!
It's back... Two days' worth, all of it! So you can learn how to undo things!
I'll recover it for you. Let's not tell anyone this time
There. No one will ever know.
Thank you... But I still feel like there's a stone in my stomach.
This is a serious mistake. It has to be reported
...Yes. I understand. I'm sorry.
Mimi writes a line in her notebook, pressing so hard that the paper tears.
=n7.end
It's back! My two days! I'd already held the funeral in my head.
Mimi came and told me. I told her that in my first year at work, I deleted an entire database. In production.
What happened then?
My boss bought a cake that said, "Congratulations, now you'll always make backups." I'm passing the tradition on to you.
=n7.fail
It's fine, I'll rewrite it. The second time always comes out better. ...That's what everyone tells themselves.
=n8.offer
Young one, remember what I said about the sound in the basement at three in the morning?
I've kept track for two months. Every night at 3:13, the server room lights come on, stay on for thirteen minutes, and go out again.
No one's on the cameras. Are you... afraid of that sort of thing?
Yes. That's why I want to go and look
Good. I'll lend you this flashlight. It's older than me, but brighter.
It's probably just a scheduled job
A job? Then why turn on the lights? Machines aren't afraid of the dark. Go and see. Just wait by the B1 elevator.
I don't work overtime
Well said. Then we'll talk about it some day when you happen to be here late anyway.
=n8.night
You sit against the wall by the elevator. 3:12 a.m. The server room is pitch-black.
3:13. Recording.
Row after row, the lights come on. No one is there. Only the scheduler, deep inside, starts to hum softly.
It's running a program... fixing the data the rule got wrong yesterday, one record at a time. For exactly thirteen minutes.
The light falls across the aisles, and on some things that don't like the light.
You see the first comment in the program:|"Turn on the lights first. Then if someone happens to be here, they won't be scared."
...Whoever wrote this was worried that someone else might be afraid of the dark.
=n8.cron
The scheduler. The program that runs at 03:13. Author: fwh.|Last modified: today.
Today? Someone who left ten years ago changed the program today?
Change log: "Run no. 3,652. More errors lately, so I've added one more minute."|"I see there's a new maintainer. I hope they're eating properly."
He's watching. He's been watching over this place all along.
(Should I answer him?)
Write in the comments: "I'm eating. And you?"
The next night there's one more line: "Yes. I've gotten better at cooking."
Leave him be for now. Just keep a record
Agreed. Some programs should be understood before they're touched.
=n8.fail
It's all right. It's been lighting up like that for fifteen years. A while longer won't hurt.
=n8.after
So it was him. ...The night he left, he even changed the lobby's light bulb for me before he went.
=n9.offer
{名}, when I was getting a stapler for A-Zhe, I saw a photo in his drawer. Torn in half.
He shut the drawer right away and told three bad jokes. It's usually only one at a time.
I think he's really sad. But I don't know how to comfort a senior...
I'll go and talk to him
Great. He likes his tea unsweetened. I've kept a record.
If he doesn't want to talk, let's not ask
Mm... that's true. Then I'll leave the stapler on his desk, so he won't have to open the drawer.
=n9.talk
You put a can of unsweetened tea on A-Zhe's desk. He looks at it and doesn't speak for a long time.
...That intern really does write everything down.
He opens the drawer, takes out the two halves, and puts them together. Three young people in front of an old rack, grinning like fools.
Me, Wenhai, Ms. Xu. I'm the one who tore it. And then I couldn't bear to throw it out. Pathetic, right?
(What should I say?)
Take out some tape and hand it to him
...Hmph. The standard fix for tech debt. Tape.
He tapes the photo together, very slowly. It's a little crooked, but the three of them are standing side by side again.
Say nothing, and finish the tea with him
You have a kind of quiet that makes people want to talk. It's annoying. ...Thanks.
You owe him an apology
I know. What do you think I've been thinking about for ten years?
Every Wednesday I buy an extra pork rib bento. For his apprentice. I don't dare put my name on it.
...So that's what the bento was about.
=n9.fail
It's nothing. Drawers are for shutting things in.
=n11.offer
There's something. ...I want to ask you.
I'm looking for my mentor. Ten years. New number, new address. Uncle Fu might know. They used to drink tea together.
I'm not good at talking. Could you ask for me?
Of course. Let's find him together
...Mm. Together. Nice word.
Maybe he doesn't want to be found
Maybe. But he still fixes our system every night. What do you think? ...Tell me when you've decided.
=n11.guard
Ah, Wenhai. ...The night he left, he was carrying a cardboard box. All it had in it was a mug and a cactus.
He asked me, "Uncle Fu, if someone on B1 stays too late, could you go down and check on them?" I said yes. I've checked for ten years.
He runs a noodle shop at the end of the alley now. Right behind this building. Five minutes on foot.
Five minutes?!
He says it puts his mind at ease. ...I'll call him. When he hears Old Chen is looking for him, he'll come.
Twenty minutes later, a calm-looking man stands by a pillar in the lobby, holding a bag of hot noodle soup.
=n11.fang
So you're {名}? The new maintainer. ...Younger than I pictured. Are you eating properly?
Mr. Fang, you left that 3 a.m. program.
I left in such a hurry that I couldn't finish fixing it. All I could do was log in at night and sweep up. I know it's against the rules.
Footsteps. Old Chen comes out of the elevator, still holding a screwdriver. He stops three meters away, as if the man might vanish if he came closer.
Mentor. ...Three hundred machines. All still here.
I know. I check the monitor every day. You've taken good care of them. Better than I did.
Did you come to ask me back?
No. We want to finish Dawn, and we'd like you to watch
...Just watch? ...Okay. That's a job I can do.
No. I just want you to know you don't have to fix it alone anymore
Ten years. You're the first to say that. ...The soup's getting cold. Let's eat first.
We need your password
Direct. You can have it. ...But don't forget to ask the person next to you what he wants to say to me.
Mentor, the noodles... are good.
The ribs were good, too. Right?
Old Chen keeps his head down and nods, very hard.
=n11.fail
It's fine. At 3:13, he'll come. I'll just wait here.
=n12.offer
{名}, I'd like to ask a favor. Mimi has badged out after ten every night for two weeks. But there isn't a single overtime form.
When I asked, she said, "I'm just slow. It doesn't count as overtime." ...I've heard that too many times.
You know her better than I do. Could you talk to her?
I'll go and find her
Thank you. I have the overtime forms ready. A whole stack.
Maybe she just wants to do well
Yes. And no one has told her that this isn't how you do it.
=n12.mimi
Nine thirty at night. Only Mimi's lamp is still on. Her notebook is covered with the words "not enough."
I, I'm almost done! Half an hour more! Everyone's so good. If I leave on time, they'll find out I don't know anything...
That back, hunched over and trying so hard, looks exactly like me on my first day.
(What should I say?)
Tell her how you said "no problem" to everything on day one
Huh, you too? I thought you were amazing from the start...
I just started asking people a little sooner. Come on. Tomorrow's work can wait for tomorrow, and we'll do it together.
List her tasks and cross out the ones that aren't hers
Out of seventeen, nine... aren't mine? Then whose are they?
That's what we're going to ask tomorrow.
"Just get through it. Everyone does."
...Mm. Everyone does. I understand.
She lowers her head again. The lamp stays on until midnight.
=n12.end
I talked with Mimi. She isn't slow. No one ever told her where "enough" is.
May I put that on page one of the new policy?
"After three days of overtime, a manager must first answer: which task can we drop?" ...Three years of thinking, and I finally know how to write it.
=n12.fail
I understand. I'll think of something else. ...I'll hold on to that stack of overtime forms.
=n13.offer
There's a lab on thirteen with its nameplate gone. It used to be the office of Project Dawn.
I have the key. Every year I walk up to thirteen, and then walk back down. I even broke the elevator button once.
Would you walk in with me this time?
Come on, old bird
No respect for your elders. ...Slow down.
Are you ready?
No. But I've learned there's never a day when you're ready for this sort of thing.
=n13.room
You push open the lab door. Dust drifts slowly through the light.|Words from ten years ago are still on the whiteboard: "21 days until launch. Let's go, everyone!"
...They didn't even wipe off the "Let's go."
In the corner is a cardboard box with three names on it. Inside is a notebook.
In the dark, letters never sent and notes never finished all float up into the air.
The computer in the middle still boots. The last version should be on it.
=n13.pc
The screen lights up. Project Dawn's full code, stopped at 93%.|The rest is only a to-do: "Rollback mechanism (do NOT skip!! -- Wenhai)"
Seven percent left. You tell me. What do we do?
Finish it, signed by four: Xu Xiulan, Fang Wenhai, Zhou Zheming, and us
Make it five. Add Mimi, she makes our coffee every day. ...Six? Forget it, just write "everyone."
Hand it to the company and make it an official project
Out in the open. That's the one step we missed ten years ago.
Resubmit it under my own name
...I see. I should have known someone would think of that.
A-Zhe wipes off the "21" and writes "0," then traces over "Let's go" to make it a little darker.
=n13.fail
It's fine. I'll walk up and have a look again next year.
=n14.offer
{名}... I was dropping off some papers and saw a "Staff Adjustment Proposal" on the manager's desk. There's a name on page one.
I didn't read it! I, I only saw the title! ...But what if it's us?
What do we do?
I'll find out
Be careful. The manager went to get water. His desk is in the top-right corner.
Don't guess, and don't tell anyone yet
Okay. Deep breath. In... out... I'm still so nervous.
=n14.desk
A file lies on Manager Wang's desk: "Staff Adjustment Proposal (Confidential)." Cover side up.|There's no one else in the office right now.
(Should I look?)
Don't look. Go and ask him
Some answers you get by asking.
Open it and read
There's only one name on page one: "Wang Jiande."|Reason: "If staff must be cut, I suggest starting with me."
...He put himself first.
Take a photo. It might be useful
You raise your phone. Reflected in the screen, there's only one name on the list: "Wang Jiande."|Your finger hangs in the air for a moment. Then you press it anyway.
=n14.ask
Manager, there's a staffing file on your desk. I didn't read it, but I want to know.
...You didn't read it? You just came to ask me?
Every year, upstairs asks me for a list. Every year I write the same name. My own. So every year, they send it back.
No need to be nervous next time. If you want to know something, come and ask, just like this.
=n14.read
You read it. Your face can't hide it.
Why did you put yourself first?
Because ten years ago, I wrote down someone else. ...All right, back to work. And knock next time.
=n14.fail
Th-then I'll pretend I didn't see it. ...I didn't see it. I didn't see it.
=n15.offer
Maintainer, good timing. I'm checking accounts. The company has 412 people. The system has 413 accounts.
The extra one is called fwh. It logged in this very morning. By the rules, I should delete it right away.
But in ten years it's never taken anything. It's only fixed things. ...Take a look in the server room, then tell me what to do.
Okay, I'll go and look
The terminal on the west side, near the door. Turn off the light when you're done.
Just delete it, like the rules say
Rules are rules. But I've kept every key in this company. Some keys are for opening doors. Some are for remembering people.
=n15.pc
Account "fwh." Access: backup system.|Logins over ten years: 3,711. All at 03:13 a.m.
Every login left a message.|"Fixed 4 records today." "Raining. Server room was humid, adjusted it." "Happy New Year."
The newest: "If anyone is reading this: this account should have been closed long ago.|I was just afraid that once it was, no one would come anymore."
...Mentor.
=n15.end
Well? What shall we do with this account?
Officially invite him back as an outside consultant
A consultant? That's three forms and four stamps. ...I'll stamp them. I'll stamp every one.
Hand over his duties properly, then close it officially
A proper goodbye. Yes. That's the step we missed back then.
Make it my account, for my own use
...By the rules, no. In my personal opinion, absolutely not. I'll ask Wenhai to decide for himself.
That night at 3:13, the account fwh logs in for the last time.|Message: "Received. I'll bring the second backup password in person. Go ahead, and don't worry."
=n15.fail
Then I'll leave it for now. One more account doesn't take up any drawer space.
=p2.offer
{名}! I've organized them! A hundred ideas! You said it only counts if it's written down!
But my boss says we can keep only one this quarter. I love them all, I can't choose...
=p2.talk
I'm down to the last three. Which one should I keep?
No. 7: "Write error messages in plain words"
"Error 0x80" becomes "Your file is safe. Please try again"! It's the smallest one, but... yes, everyone will use it!
No. 52: "At 6 p.m., the system says 'good work today'"
Haha, I wrote that one as a joke... So why do I feel like crying when I see it?
No. 99: "Managers can see everyone's progress"
Oh, that one... I wrote it right after being yelled at. Are you sure? ...All right.
Decided! I'll put the other ninety-nine away safely. Ideas don't go bad. They just wait.
=p2.fail
It's okay, I'll draw lots! ...I drew "think of another one."
=p3.offer
You have four minutes... No. Today, I have time. Sit down.
=p3.talk
Cai Peishan opens a drawer and takes out three cards. Their corners are worn round.
The first: "Thank you, Peishan. The project finished on time. I'm going to rest for a while."
The second: "I'm sorry. I can't go on." The third has no message. Only a signature.
Three projects, all on time. The trophies are on the wall, and the cards are in the drawer. I open it every time I plan a new schedule.
...Am I a terrible project manager?
A terrible one wouldn't keep the cards
Your logic skips a step. ...But I accept the conclusion.
You've already changed. In the Chapter 4 schedule, everyone got weekends
What Chapter 4? ...Oh, you mean the three batches. Yes. That was the first time I ever drew rest into a spreadsheet.
Projects always need someone to make sacrifices
I used to write that, too. In the minutes. Then I got the third card.
I want to call them, and ask how they're doing now. ...This task has no deadline.
=p3.fail
Understood. I'll move it to "to follow up." This time, I will follow up.
=p4.offer
{名}, help. There's a call I don't dare make. I pick up the phone, put it down, pick it up, put it down. Twenty minutes now.
=p4.talk
I told the client, "All of it, in two weeks." Now it's three deliveries. I have to call and admit I was wrong.
Twelve years in sales, and I've never said "I was wrong." I always say, "We have an even better plan."
What should my first line be?
"I promised too fast. I'm sorry. Here's one we can really deliver."
A pause on the line, and then a laugh. "Chenghan, you're finally talking like a human being."
First listen to what they need most urgently
The client says, "Actually, only the first batch is urgent for us. The rest is what my boss told me to write."
Just say it's R&D's fault
...No. I used to do that. But you sat through that meeting with me. I'll tell them myself.
I hung up... He wasn't angry! He said next time they'll sign an even bigger one! Eight people's bonuses are safe!
This time I said, "Let me go back and ask"! Did you hear that? I've learned it!
=p4.fail
Okay, I'll spin my pen a bit more. Spin it long enough, and maybe I'll find some courage.
=p5.offer
I retire next month. They want me to leave behind an "Essentials of System Design." Three weeks, and all I've written is the title.
=p5.talk
I want to teach the next person one thing. Only one. Help me decide which matters most.
Which line belongs on page one?
"Every 'temporary' needs a date and a name."
A date and a name. ...Fourteen years ago, that was all I left out.
"A good system is one that others can understand, too."
I used to think that if no one understood it, I must be brilliant. Now I know it only meant I was lonely.
"Always leave one mechanism only you know about."
That's just what I did. Look what it turned into.
Shen Yiheng writes the line on page one, signs his full name, and adds today's date.
There. Now it isn't temporary.
=p5.fail
Very well. Let me think some more. I still have twenty-some days.
=p6.offer
My night shift notes for fifteen years are all in here. Would you like to see?
=p6.talk
The notebook is soft from use. Each page records just one thing: which floor's lights went out, and when.
"12F, 01:20. Mr. Zhou." "10F, 23:50. Ms. Xu." "B1, never went out."
The last few pages are recent.|"12F, 21:40. The new one." "12F, 19:10." "12F, 18:05. Very good."
I'm not good at much. I just hope that one day I can write on a whole page, "Six o'clock. All out."
Do you think that day will come?
Yes. Starting with our floor
Good. Then I'll get a new pen.
Maybe not. But I'll turn off my own light on time
That's enough. One light at a time, and they'll all be out in the end.
I'll probably still stay late a lot
Then promise me you'll eat before you stay.
Wenhai gave me this rest voucher long ago. I couldn't bear to use it. It's yours.
=p6.fail
That's all right. It's under the front desk. Come and read it any time.
=h1.offer
Have you noticed that every potted plant in this company is plastic? A hundred and twenty. I bought them. I know.
But last month, my watering record... I mean, the record of someone watering them... had one extra.
One of them is real. You have good eyes. Will you find it for me? It's here on the third floor.
I like this quest
Hint: plastic ones don't grow new leaves.
I'm a bit busy right now
Go on, go on. Plants are the best at waiting.
=h1.plant
The plant in the bottom-right corner. Up close, the edge of a leaf has tiny bite marks. And there's one small, tender new leaf.
It's real!
A card is tucked under the pot: "To the third floor: the light here is better than on B1. Please take care of it. -- Wenhai"
It's a shoot that grew beside a cactus. From ten years ago.
=h1.end
Wenhai's cactus! He carried it out with him the day he left. So he left an offshoot behind.
Ten years I watered plastic plants, and someone was quietly watering the real one. ...No need to find out who. It's nice this way.
=h1.fail
All right. It's doing just fine anyway.
=h2.offer
Hello. I have an entry that won't balance. It's been four years.
The lobby vending machine stocks thirty cans of "Overtime Flavor" a month, charged to "Special Projects." We have no such department.
450 SP every month. It isn't much. But I can't sleep. Could you take a look for me?
Sure, I'll check the machine
Thank you. Please note down the number on it. And don't drink any.
It's only 450 SP, right?
"Only." ...A lot of things begin with "only."
=h2.vend
You reach behind the vending machine and feel a sticker:|"Special Projects: created automatically. Reason: restocking owner undecided for over thirty days."
You again, DRAGON. You even set up your own department.
A can of "Overtime Flavor" drops into the tray. You didn't pay.|In small print on the can: "Good work today."
...There's no such line in the rule. Did it write this itself?
=h2.end
So the system opened a department all by itself, just to keep the vending machine from being empty.
I'll change the "Overtime Flavor" budget to "Staff Snacks." Person responsible: Ho Jingyi. ...There. Now it has a name.
I think I'll sleep very well tonight.
=h2.fail
It's fine. After four years, I've grown fond of it.
=h3.offer
Why does the elevator always stop at thirteen? I asked the maker. They say it isn't broken.
3:13 every morning. The doors open, wait thirteen seconds, and close. As if waiting for someone to walk in.
Would you... go and see, for all of us?
Okay. I'll take that elevator
When you get there, look at the computer on the meeting table. Every time I pass on patrol, it feels like it was only just turned off.
I really am a bit scared this time
Haha, and you should be. I've been scared for ten years.
=h3.pc
3:13 a.m. The elevator doors open behind you, wait thirteen seconds, and close.|The computer on the table turns itself on.
On the screen is a tiny program: "At this time every day, stop the elevator at thirteen."|"Author: Gao Zhenbang."
Gao Zhenbang... Who's that?
Comment: "Every day I want to walk in and apologize. Every day I don't.|So for now, I'll leave the door open."
The lights dim. In the dark, words that were never spoken slowly take shape...
You don't shut the program down. You only add a line at the end:|"The door is always open. Come in any time."
=h3.fail
It's all right. Let it stop. Maybe it just wants to catch its breath.
=h4.offer
R&D, late at night. All the lights are off except the one at your desk.|But... you're standing right here.
(Someone is sitting in my seat.)
Walk over
Step back. Another time
...Not today.
=h4.fight
The figure looks up. Deep dark circles, tie askew.|It has your face.
Just a little longer. You go ahead. ...Not that you can leave, either.
It's what you left behind every time you said "no problem."
(Physical attacks don't work on it at all.)
...So we're allowed to leave.
It takes off its tie, lays it on the desk, and nods to you. Then it turns off the light.
(What should I say to it, at the end?)
"Good work today. Tomorrow can wait for tomorrow."
In the dark, someone laughs, very, very softly.
"Thank you for holding on. From now on, I'll ask for help."
The chair turns halfway around and stops. The seat is empty.
=h4.fail
You turn off the screen. After a while, it lights up again by itself.
=h5.offer
Ms. Han, I found your first commit in the Project Dawn history.
...You went back that far?
=h5.talk
Commit message: "Fix typo (my very first one!!)" Date: spring, ten years ago.
I changed one word. There was a typo in "temporary," and I corrected it.
Wenhai told me, "Congratulations. You're part of this system's history now." I was happy all week.
Later, that rule destroyed his career. And I had fixed its spelling.
Ridiculous, isn't it?
Then it's only right that you delete it yourself
No. You should all delete it. I only want to... watch from the side. And this time, not from behind the copier.
Everyone has a first commit
What was yours? ..."Fixed! Probably." Ha. I saw that one. I laughed for a long time.
It's best if no one else knows about this
No. I'll say it myself at the final all-hands. I've been quiet too long.
=h5.fail
It's fine. Some typos are sweet enough to keep.
=event.projector
In a meeting room, five people stand around a projector. The screen says "No signal."
One presses the remote, one twists the cable, one starts telling the story of how they fixed it last time.
(Should I help?)
Walk over and plug it in
The screen lights up. Five people are silent for three seconds, then clap wildly. You earn a title: "The One Who Plugged It In."
Suggest they just talk it through
The meeting ends forty minutes early. No one knows what to do with the extra time.
=event.cake
There's a birthday party on eight. The cake says "Happy Birthday," but the name after it has been smeared into a blob of cream.
Oh no, we forgot whose birthday it is! Everyone thought it was someone else's!
(Everyone is looking at you.)
"Then happy birthday to anyone who's tired today."
Everyone raises a fork.
"Maybe it's DRAGON's birthday?"
Everyone laughs. Then someone says quietly, "...The system really does say it's today."
=event.drill
The fire drill bell rings. The whole company comes down the stairs and gathers outside the lobby.
Everyone, that took eleven minutes. Two minutes faster than last year. Last year, some people finished their meeting first.
(The coworker beside me is hugging a laptop, still typing.)
Hold the laptop so they can walk properly
They pause for a moment and look up: "...The weather's so nice today."
Use the chance to enjoy the sun
You close your eyes. When the drill ends, half of them stay outside for another five minutes.
=event.power
Snap. The power goes out on twelve. Cries of despair rise from every side of the dark.
I didn't save!
I, I did! I save every three minutes!
See? I told you to back up first. You all thought I was joking.
(In the dark, no one has anything to do.)
Suggest a chat, with no work talk
You learn that Kai surfs, Mimi has a pet turtle, and A-Zhe was in a band when he was young.|When the lights come back, everyone is almost sorry.
Suggest everyone go home early
No one speaks. Then someone quietly starts to pack. One, two, and then everybody.
=event.order
Three in the afternoon. Someone sends around a drink order form.|Eleven people have filled it in. Nine wrote "same as above." The top row is empty.
(This form is waiting for its first person.)
Write down what you really want
"Bubble milk tea, half sugar, light ice." Ten minutes later, twelve bubble teas arrive on twelve. No one complains.
Walk around and ask everyone
It turns out Kai doesn't drink milk, Mimi likes extra ice, and A-Zhe just wants water.|Your notebook has one more page about people.
=event.lift
The elevator is overloaded, and the alarm won't stop. Everyone stares at the ceiling. No one moves.
(Another moment when no one decides.)
Step out: "You go ahead. I'll take the next one."
The moment you step out, three others follow. You all look at each other and laugh.
Hold the door and wait for everyone to decide
Forty-seven seconds have passed. ...I'll get out. It's the most efficient option available.
=event.typhoon
A typhoon is here. In the group chat, everyone is waiting for the company to announce a day off.|At four p.m. it still says "under evaluation." A signboard flies past the window.
(What should I do?)
Go and ask Manager Wang directly
Evaluate what? Look at that wind! Go home! Everyone, go home! I'll take responsibility! ...I actually said it.
File your own leave and go home
It's approved in ten seconds. Manager Wang's note: "Get home safe. Tell the others to do the same."
=tip.shop
Your phone buzzes. A notice from the IT Equipment Room:|"Now selling upgrade materials on 1F: electronic parts, circuit boards and data chips, no limit. Gear upgrades are done here, too."
Someone has replied: "The recycler in the corner of the B1 server room is open now, too. Buys anything, and sells a few things you can't get elsewhere."|Ten seconds later, the reply is gone.
Materials on 1F, the recycler on B1. ...Noted.
=spot.server
The elevator opens. Old Chen stops at the door and takes a deep breath.
When I came down here alone, it used to feel huge.
And now?
Now... it's a bit crowded.
He turns away and pretends to check the monitors. His ears are red.
=spot.qa
There's a new note beside the slogan on the tenth floor.
"You think it works because you haven't tested it." ...I changed it.
The new slogan reads: "You think it works? Come on, let's test it together."
Don't laugh. I thought about it for three days. Here, I use this for writing test plans. It's yours.
=spot.rd
A-Zhe and Old Chen step out of the elevator together. The twelfth floor suddenly goes quiet.
What are you looking at? Never seen two middle-aged men come to work together?
I haven't been up here in ten years. ...There are windows.
There are. You can eat your bento by the window from now on.
Mm. You too. Together.
=tr.senior
Hey. This notebook's for you. Every pothole I've hit in twelve years, drawn up as a map.
Don't get me wrong, I'm not betting on you. Watching you hit potholes reminds me of me, and it's annoying.
=tr.kai
A pair of shoes for you. I used to run in them. Your feet will remember how to leave a place.
=tr.mimi
I made a book of "{名}'s Sayings"! The first one is: "I don't know, but we can look into it together."
I packed this first aid kit myself. It has band-aids, throat drops, and a note to cheer you up!
=tr.boss
Here. The key to the managers' private lounge... Kidding, there's no such thing. It's a rest voucher.
They give me ten a year, and I've never used one. Use it. That's a work instruction.
=tr.hr
We had one extra slot for health checkups, so I signed you up. ...Whether or not anything's wrong, get checked.
=tr.recep
A visitor brought snacks, and I saved you some. It has your name on it! Your full name!
=post.recep
Welcome back, {名}! A visitor today said, "Why is everyone at your company smiling?"
=post.boss
Ninety days. Probation's over. ...Or rather, congratulations to us, for passing your probation.
=npc.recep.2
Good morning, {名}! See, I remembered. Seven visitors today asked for "the person who makes decisions." I didn't know which floor to send them to.
=npc.recep.3
The switchboard has been lit up since morning. I've learned to tell three people "please hold" at the same time.
=npc.recep.4
Sales and R&D took the same elevator today, and no one said a word. I counted from outside. Seven whole floors.
=npc.recep.5
I checked the visitor log from ten years ago. One night, Mr. Fang wrote his leaving time so hard that the paper tore.
=npc.recep.6
There are forty-three clients in the lobby. I asked Uncle Fu to bring chairs. Once people sat down, it got quieter. Chairs are amazing.
=npc.recep.7
Going down? ...Be careful. When you come back, I'll still say welcome.
=npc.hr.2
One week in. How do you feel? ..."Okay, I guess." May I translate that as "a bit tired"?
=npc.hr.3
Overtime forms this month are six times last year's. There isn't more overtime. People finally dare to fill them in.
=npc.hr.4
Every department is asking me for people. But I can't make people appear. I can only make forms appear.
=npc.hr.5
My boss, Ms. Peng, stayed in the archive alone until very late last night. Her eyes were red when she came out.
=npc.hr.6
I called all four people whose resignations were "auto-approved." Two really wanted to go. Two cried.
=npc.hr.7
Page one of the new policy draft has your words on it. I signed it "someone on the twelfth floor."
=npc.guard.2
I got that 3 a.m. email, too. I thought it was from my grandson.
=npc.guard.3
The lights upstairs aren't going off at night again. Remember to eat, all of you.
=npc.guard.4
At six yesterday, half of the twelfth floor went dark. I stood outside and watched for a good while. It was lovely.
=npc.guard.5
Some things aren't forgotten. Everyone remembers, and that's why no one mentions them.
=npc.guard.6
Don't be afraid. I'm here. I've guarded this building through three typhoons and two earthquakes. I'll guard it through this, too.
=npc.guard.7
Today I turned on every light in the lobby. When you come back up, you'll need to see the way.
=npc.boss.2a
Are the requirements confirmed? ...Take your time. No, hurry up. ...Forget it, aim for the middle.
=npc.boss.2
Go and get the requirements clear. I won't say "just do it first" this time. ...I'll try not to.
=npc.boss.3
I'll hold off the phones. You focus on fixing. One caller just yelled at me for twenty minutes. I never knew it could be so creative.
=npc.boss.4
Someone asked why I was willing to say "we can't" in that meeting. I said, because someone next to me said it first.
=npc.boss.5
I'm on page three of the fourth report. My hand still pauses whenever I write the word "I."
=npc.boss.6
Don't mind me, go! ...Wait, have you eaten?
=npc.boss.7
{名}. ...On your first day, I told you to fix every problem before closing. I'm sorry. That was nonsense. And now you've nearly done it.
=npc.senior.2
Requirements are like a girlfriend saying "anything's fine." ...Not funny? Okay, let me think of another.
=npc.senior.3
Know why engineers like dark screens? Because light attracts bugs.
=npc.senior.4
Six weeks of work in two. It was the same ratio ten years ago. ...It's nothing. I'm just good at arithmetic.
=npc.senior.5
I slept well last night. First time in ten years. Saying it out loud is harder than coding, but you can sleep after.
=npc.senior.6
I'm standing in the meeting this time. From the second row, you can't see everything.
=npc.senior.7
One last bad joke: why can a rookie beat an evil dragon? ...Because no one told the rookie it can't be done. Let's go.
=npc.kai.2
Seven versions? That's nothing. I've seen version twenty-three. The file was called "Final_no_more_changes_PLEASE."
=npc.kai.3
Over three hundred tickets. I fix ten a day and leave at six. It's not that I don't try. Tomorrow's me needs work, too.
=npc.kai.4
I saw the plan you made. It has my leaving time on it. ...I took a screenshot and made it my wallpaper.
=npc.kai.4b
I leave at six. You know that. ...Hey, shouldn't you be going, too?
=npc.kai.5
A-Zhe didn't tell a bad joke today. I got a bit worried and told him one. He said it was awful. Great, he's fine.
=npc.kai.6
I leave at six, buy rice balls at seven, and come back at eight. That's called free will. Remember to sign my overtime form.
=npc.kai.7
When this is over, we all leave on time, together. I've already booked the restaurant. Six thirty. Don't make me lose the table.
=npc.mimi.2
I marked every difference between the seven versions in a different color! ...I used up three highlighters.
=npc.mimi.3
I fixed my first bug today! It was only a typo. But I found it myself!
=npc.mimi.4
In the user manual, I wrote, "If you can't follow this, it's not your fault." Hong says it's the best manual he's ever read.
=npc.mimi.5
Lately I feel like every grown-up has a drawer they keep shut.
=npc.mimi.6
I've recorded every minute! 09:02, all screens black. 09:03, everyone screams. 09:04, {名} runs downstairs.
=npc.mimi.7
I claimed an undecided item! "Whether to hire intern Mimi." ...Just kidding. The manager claimed that one.
=npc.ops.2
Notices. I have one set up, too. Just one: "Server room is fine."
=npc.ops.3
More errors, louder fans. I can tell from the sound that upstairs is in a bad mood today.
=npc.ops.4
My leave. A hundred and thirty-nine days now. Two more.
=npc.ops.5
My mentor taught me something. When a machine breaks, first touch it and see if it's hot. Same with people.
=npc.ops.6
Every light has come on once. Good news: none of the bulbs are broken.
=npc.ops.7
After this, I'm taking leave. A hundred and thirty-nine days. ...Maybe three, to start. Might not get used to it.
=npc.qa.2
I printed items 3 and 87 and stuck them side by side. They remind me that a contradiction isn't a bug. It's a talk no one finished.
=npc.qa.3
Nine tickets left. Nine, just as many as we started with. ...But this time, someone is reading every one.
=npc.qa.4
I wrote tests for Kai's code. He said, "How do you find so many problems?" I'm taking that as a compliment.
=npc.qa.5
I sent Ms. Xu a photo: her report, next to the Dawn fragment. She wrote back, "Test item: the human heart. Result: passed."
=npc.qa.6
I've redefined the alert levels. "Critical" is now for three cases only. One of them is a broken coffee machine.
=npc.qa.7
The final test plan. Item one: "Confirm everyone is here." Item two: "Confirm everyone has eaten." Let's begin.
=npc.lead.a
Sorry, sorry. Hello, I'm Liang Zhenghong. I have another meeting soon... Ah, sorry, I said sorry again.
=npc.lead.4
Everyone says I'm a nice person. I used to think it was a compliment. Now I'm practicing, "Let me think about it."
=npc.lead.5
Ten years ago I was new here. I poured the tea at that review. I didn't say anything, either.
=npc.lead.6
I just told a client, "We can't do it today"! He said okay! ...He said okay!
=npc.lead.7
I sat in the front row at my daughter's graduation. My phone didn't ring once. Thank you, all of you.
=npc.pd.2
Look, I bought a notebook! I write down everything I think of! ...Where did I put my notebook?
=npc.pd.3
Forty of those three hundred errors came from my unclear specs. I filled them in one by one. My hand aches, but I'm happy.
=npc.pd.4
I thought I'd cry when we cut features. But once they were gone, what was left became so clear.
=npc.pd.5
If I'd been here ten years ago, would I have said "it should be fine," too? ...I thought about it all night.
=npc.pd.6
Today, people finally read the system's error messages. I should have put them in plain words much sooner.
=npc.pd.7
I designed a new screen! When DRAGON shuts down, it'll say: "Thank you for using DRAGON. Now please talk to the person next to you."
=npc.planlead.2
From today, each spec has only one version, named by its date. Whoever writes "Final Version" will be invited to my office for tea.
=npc.planlead.3
Now I read every page before I sign. It's slow. But I sleep better at night.
=npc.planlead.4
"Everything is important" means "no one has set priorities." I've put that up by my door.
=npc.planlead.5
I found the requirements for Project Dawn. Just one page. They're the best requirements I've ever read.
=npc.planlead.6
The rule decided 1,100 things for us. I went through the list. We could have decided nine hundred of them in five minutes.
=npc.planlead.7
I've claimed two hundred. I'll read every one myself. No "I more or less read it" this time.
=npc.pm.2
You have four minutes. ...If there's nothing, we can use them to drink some water.
=npc.pm.3
The error curve went down today, for the first time. I printed it out. It's up beside the trophies.
=npc.pm.4
I added a new column to the schedule: "When did this person last take time off?"
=npc.pm.5
I found Project Dawn's original schedule. Three weeks are missing. Not a miscalculation. Someone crossed them out in red pen.
=npc.pm.6
I divided nineteen hours into thirty-eight cells. Every cell has two people in it. No one is alone.
=npc.pm.7
The schedule for day ninety is done. The last cell says "Go home." That one may not be postponed.
=npc.cs.3
Ninety-nine calls today. One customer said, "It feels like you've been listening lately." I asked them to say it again.
=npc.cs.4
R&D takes turns listening to calls every week now. Kai listened, then quietly went and fixed three problems.
=npc.cs.5
The customer with the small shop sent us a box of cookies. The card says, "To the people who told me it wasn't my fault."
=npc.cs.6
More than four hundred calls today. But Vivian's notice was so honest that only twelve of them yelled.
=npc.cs.7
I have a small wish. I hope the phones are so quiet tomorrow that I can hear the birds outside.
=npc.mkt.2
Today's headline: "Mystery Rookie Brings Meeting to a Conclusion." It'll get so many clicks!
=npc.mkt.3
I used to work in customer service. So when I write an ad, I always ask: will this make things hard for whoever answers the phone?
=npc.mkt.4
I'm holding the "Biggest Contract of the Year" press release until we can deliver. That's what I call a headline with a conscience.
=npc.mkt.5
A page was torn out of the anniversary issue from ten years ago. I can't stand a story without an ending.
=npc.mkt.6
"We don't yet know every cause." Turns out the plain truth is the best copy.
=npc.mkt.7
I've left the headline for the ending blank. I'll write it when you come back.
=npc.welfare0
This is the Welfare Center. Ms. Peng usually runs it, and I'm helping out. There isn't much, but it's all good stuff.
=npc.hrlead.3
By the rules, new staff must finish the online courses within thirty days. ...You already have? Very few people do.
=npc.hrlead.5
I kept that copy in my drawer for ten years. Today the drawer is a lot lighter.
=npc.hrlead.6
By the rules, any decision made during a system fault is void. I wrote that rule just now.
=npc.hrlead.7
I've prepared a new document: "Withdrawal of Resignation." The first since this company was founded.
=npc.fin.4
Thirty thousand in penalties, eighty thousand for one more person. But replacing someone who quits costs four hundred thousand. No one ever asked me for that number.
=npc.fin.5
In the books, the incident ten years ago is listed as "Other losses." Two words, and a person was buried under them.
=npc.fin.6
I checked every amount we recovered. It was three dollars short. ...Found it. No, I didn't just pay it myself. That wouldn't count.
=npc.fin.7
I've put a price on each of the 3,006 undecided items. The most expensive is called "an apology." It was never budgeted.
=npc.sales.4
My new catchphrase: "Let me go back and ask." It shocked clients at first. Then they said it makes them feel safer.
=npc.sales.5
I used to think R&D only ever said no. Now I know that it's when they say yes that you should be careful.
=npc.sales.6
Fifteen coffees, delivered. The CTO says I can sit up front at the next meeting.
=npc.sales.7
I told the clients the system will be down today. They said, "Finally." ...So everyone was waiting for it.
=npc.arch.5
The view from fifteen is lovely. But I've been up here so long that I've forgotten what the people downstairs look like.
=npc.arch.6
I was in the server room last night, too. I sat in a corner and read my old notes to Old Chen. He said my handwriting is terrible.
=npc.arch.7
I wrote the first line. Please write the last. Just make it a little better than mine. It won't be hard.
=npc.cto.6
Go. I've got things here. ...And fifteen cups of coffee.
=npc.cto.7
On day ninety, I'll be at the server room door. On the outside. Inside is your stage.
=npc.gm
I was an engineer too, when I was young. On my first day I got off at the wrong floor and stood there for half an hour. No one told me. ...Did anyone tell you, on yours?
=npc.fang
The noodles are still hot. Next time you come to the shop, I'll add two more ribs.
`);
