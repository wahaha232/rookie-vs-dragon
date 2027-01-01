// 英文劇本（上）。=對話ID 之後一行對一句，順序是台詞、選項、選項內的台詞；| 代表換行
addEnglish(`
=sys.coffee
You drink a hot cup of coffee.|The team's HP and MP are fully restored!
=sys.sofa
You lean back and close your eyes for ten minutes.|The team recovers half its HP and MP, and burnout is gone.
=sys.clinic0
Hello, I'm Nurse Yi. This is the first-floor medical station.
Anyone who collapses in battle builds up burnout, and coffee won't cure that. Rest, or come see me.
=sys.clinic1
Back again? ...I'm not scolding you. It's good that you came.
=sys.empty
The chest is already empty.
=sys.hidden1
Wait, I think something's hidden here...
Found something hidden!
=sys.hidden2
Huh? There's something behind this.
Found something hidden!
=sys.lose1
When you wake up, someone has draped a jacket over you and left a hot coffee beside you.
Thank you... whoever you are. Let's try again.
=sys.lose2
A note reads: "Resting is not slacking." The handwriting looks like Uncle Fu's.
Okay. Let's try another way.
=deny.badge
"Please scan your staff badge."
I don't have a badge yet. I should check in first.
=deny.qaOpen
I have no reason to go there now. Finish the work at hand first.
=deny.floor
The floor button doesn't respond. No need to go there yet.
=deny.card
"Access denied."|You need a Server Room Card to reach B1.
=enter.rd.first
The elevator opens to the sound of keyboards, the smell of coffee, and somebody's sigh.
So this is R&D... Everyone looks so focused. Or are they just tired?
=event.printer
The printer wails and jams. Everyone in the aisle lowers their head at once and pretends not to hear.
(What should I do?)
Open the cover and fix it step by step
Three minutes later, the printer spits out a crumpled meeting notice. A little applause comes from far away.
You, you fixed it! It's been broken for two weeks. Everyone said, "Someone must have reported it."
Post an "Out of order, reported" sign, and really report it
You fill in the repair form. The system shows the last one for this printer was four years ago.
Lower your head with everyone else
I have learned my first survival skill at this company.
=event.group
Your phone buzzes. A new message in the "R&D Family" group:|"Dinner tonight, attendance optional. (Read by 12)"
(No one's replying. What should I say?)
"A bit tired today. Next time for sure."
Within ten seconds, six messages pop up: "+1, same here."
So everyone was waiting for someone to say it first.
"Sure, I'll be there!"
Kai messages you: "Brave. Eat, then leave. The second round is a trap."
=enter.qa.first
The tenth floor is silent except for clicking. A big slogan hangs on the wall:|"You think it works because you haven't tested it."
=enter.server.first
Cold air hits you. The fans of hundreds of machines sound like some huge creature breathing.
Look in there. Three servers are flashing red. Their status is holding the north gate shut.
Let's check them one by one. And those things wandering the aisles... you can see them too?
So I'm not the only one who pictures problems as monsters. Some just wander. Some chase you on sight.
=event.elevator
The elevator stopped at nineteen. An elderly man in a dark grey suit stands inside, looking down at the buttons.
A new face? Which department?
(There's no badge on his chest.)
R&D. I just started today
R&D. ...How is DRAGON?
Um, it seems to change data by itself.
Does it? Then it's still alive.
Excuse me, may I ask who you are?
Good question. It's been a long time since anyone in this building asked me that.
The old man steps out into the lobby. Uncle Fu, the guard, stands up straight and salutes him.
=tile.E
The elevator. The "13" button is unusually worn.
=tile.H
A heavy fire gate. The panel reads:|"Server fault detected. Core area locked down."
=tile.V1
A vending machine. Every slot says "Sold out" except one flavor: "Overtime."
On second thought, no.
=tile.V2
You insert a coin and press "Overtime Flavor."|The machine thinks for a long time, returns your coin, and adds ten more.
=tile.B.lobby
[Floor Guide] 18F Executives  17F General Manager  15F Architecture|14F Meetings  12F R&D  10F QA  9F Projects  8F Planning|7F Service  6F Marketing  5F Sales  3F Admin  2F HR  B1 Data
A notice beside it: "Nominated for Happiest Workplace!"|Someone has added in pencil: "Nominated by: ourselves."
=tile.B.rd
The whiteboard is full of arrows, all leading to one circle: "DRAGON (DO NOT TOUCH)"
=tile.B.qa
"Reported this month: 128. Fixed: 9.|Marked as 'this is a feature': 119."
=tile.B.server
The duty roster. One name fills the whole month: Old Chen.
=tile.K.lobby
"Ten Years of Flawless Projects." "How to Run a Good Meeting."...|The spines are like new. No one has opened them.
=tile.K.rd
A row of technical books. The oldest is "Toward the Year 2000."|The last name on its library card is "Fang Wenhai."
=tile.K.qa
A wall of test records, sorted by year. The slot from ten years ago is empty.
=tile.P1
The plant is doing very well. On closer look, it's plastic.
=tile.P2
Still plastic. Someone has stuck on a label: "Do not water (three people already have)."
=tile.S
The server hums, its lights blinking steadily.
=tile.w
City streets outside the window. Lovely weather out there.
=tile.G.end
The first day's work is finally done.
Leave on time. Tomorrow is another day
Stay a little longer
There are still a few things I want to finish.
=off.stay
The punch clock reads 9:40 p.m. Half the lobby lights are off.
Good work today. Remember to log your overtime. Don't give your time away for free.
=off.check
At six sharp you punch out. "Beep." Every head in the lobby turns.
Haven't heard that clock at this hour in a long time. Get home safe.
The sun's still up. So it's light out when you leave work.
Before stepping out, you remember something you left at your desk. (You can keep exploring.)
=tile.G.off
See you tomorrow. ...Well, maybe one more look around.
=tile.G
Things aren't wrapped up yet. I shouldn't leave.
=tile.D1
A coworker's computer. Sticky notes cover the screen's edge. One has the password on it.
I'll pretend I didn't see that.
=tile.D2
A line drifts across the screensaver: "I'll be right back."|The desk calendar still shows last month.
=tile.Q
Test phones of every model in a row, each labeled with a number and its cause of death.
=tile.T1
Notes from the last meeting are on the table:|"Conclusion: discuss at the next meeting."
=tile.T2
On the back is a very good sketch of a bento. The meeting must have been long.
=tile.F
A sofa that looks very soft. Sit down and you may never want to work again.
=tile.t
The magazine cover reads "Fourteen Years Ago: Eleven Founders, One Legend."|Coffee stains hide a few of the faces.
=tile.I
The pantry fridge. Every yogurt has a name, a date, and a threat on it.
=tile.X
A pitch-black core rack. The label reads "D.R.A.G.O.N."|Below it: "Maintainer: {名}." The ink is still wet.
=tile.X0
Something is glowing deep inside the core rack.
=opening
The first Monday of September, 8:50 a.m. Yaochen Technology headquarters.
Finally here... This is the company I'll be working for. Nineteen floors. So tall.
Thirty-some applications, nine interviews. From today, I'm a real R&D engineer.
Well... real after ninety days of probation. Don't overthink it. Go check in!
[Controls] Arrows or WASD to move. Enter / Space / Z to talk and inspect.|Esc / X opens the menu. Look for people with an exclamation mark over their heads.
=ch1.recep.meet
Hello, and welcome to Yaochen Technology! Visiting, interviewing, or lost?
I'm starting today. {名}, from R&D.
A new hire! Let me see... here you are. Your name's on the list, but no photo. Great, that means we take it today.
Xiaoya from HR is standing just to the right of the desk. She'll give you your badge.
Oh, and if the elevator stops at thirteen by itself, don't get out even if the door opens. ...Just kidding. Probably.
=ch1.recep.hr
Xiaoya's right over there, the one with long hair. She's lovely. She just asks "Any questions?" a lot.
=ch1.recep.end
You look exhausted. It's only your first day, right? ...Right?
Five years at this desk, and you're the second person with that face on day one. The first is a manager now.
=ch1.recep.card
B1? Five years here, and I've never been down there. I hear the machines are more senior than Uncle Fu.
=ch1.recep.chat1
R&D is on the twelfth floor. The elevator's straight ahead. Good luck!
=ch1.recep.chat2
I remember everyone's name, but they all call me "um, excuse me." You're different. You read my name tag.
=ch1.recep.chat3
Actually, I'm preparing for an internal transfer. I want to join Marketing. Shh, don't tell anyone yet.
=ch1.hr.wait
Hello. If you're checking in, please register with Meiling at the desk on the left first.
=ch1.hr.meet
{名}, is that right? Welcome to Yaochen Technology. I'm Xiaoya from HR, and I'll be handling your onboarding, if you please.
Nice to meet you! You don't have to be so formal. It makes me nervous.
All right, I'll relax a little. Here's your badge, and a new hire hoodie.
Your welcome bonus is already in your salary points account, too. Every shop in the building takes them.
Gear only works once you put it on under Gear in the menu.|The store is on the right of the lobby and IT equipment is on the left. Both take SP.
Your contract says "results-based hours." Is there anything you'd like to ask about that?
How is overtime paid?
...I'm glad you asked. Most people only ask on the day they quit.
Apply for it first. It only counts if there's a record. If anyone says "do it now, file it later," come find me.
No problem, I can pull all-nighters!
Um... don't rush into that. The last person who said so is now growing cabbages in the mountains.
He says cabbages don't call him in the middle of the night. Here, drink this when you need it.
If I can't handle it, will someone help me?
Yes. But you have to speak up first. People here are kind, just too busy to notice when someone's struggling.
All done. Please take the elevator to the twelfth floor and report to Manager Wang in R&D. Have a good first day.
=n1.clue.hr
Xiaoya, there's a daily "Noon Sync" on the calendar. Do you know who set it up?
Let me check... The host account is "fwh." Strange. It doesn't match any current employee.
By the rules, accounts are disabled the day someone leaves. Unless no one filed the request.
=ch1.hr.end
Strange. Your job title in the system has been changed to "Maintainer." I never typed that.
Let me change it back. ...Huh, it changed again by itself.
=ch1.hr.ot
I kept a stack of overtime forms for you. Please do fill them in. People only listen when I bring numbers to the meeting.
=ch1.hr.chat1
Remember to drink water, and remember to go home. That isn't company policy. It's my personal advice.
=ch1.hr.chat2
I can't solve every problem, but I can at least make sure there's a record of it.
=ch1.guard.meet
First day, young one? My name's Fu. Everyone calls me Uncle Fu.
Fifteen years I've stood guard here. Seen plenty of people come in, and plenty go out.
Here's a tip: when you're tired, find a coffee machine. One cup in this building and you're good as new.
=n4.clue.guard
Uncle Fu, is the bento in the twelfth-floor fridge for you?
A bento? I'm vegetarian. ...B1? Only one person in this building ever spends the night on B1.
=ch1.guard.end
You heard it, too? The sound from the basement at night. Three o'clock every night, right on time.
I thought I was just getting old. Come listen with me when you have time.
=ch1.guard.card
If the server room gets to be too much, step back to the elevator and have a coffee. No shame in a step back.
=ch1.guard.chat1
What scares me on the night shift isn't thieves. It's seeing the twelfth-floor lights on all night.
=ch1.guard.chat2
I remember everyone's face on their first day. Yours looks a lot like a young man I once knew.
=ch1.boss.meet
You're {名}? I'm Manager Wang, your direct supervisor. Sit. No, don't sit, there's no time.
Our team maintains the company's core system, codename DRAGON. Fourteen years running. Everything here depends on it.
The client wants a demo today. Fix every problem before end of day. Any questions?
No problem. I'll find a way to get it done
Good, I like the drive! Then I'll put your name on the three projects after the demo, too.
My shoulders suddenly feel heavy... Is this the weight of responsibility?
First, which ones do you mean by "every problem"?
...Hm. Not many new hires ask that first. Fine, I'll narrow it down to one.
It's just me, and I'm new. I suggest we cut the scope
Talking scope on day one? ...You're right, I was rushing. One. Just fix one first.
Go find A-Zhe at the top-left desk. He'll tell you how things work here.
=ch1.boss.m2a
Find A-Zhe first, top-left desk. If he's telling a bad joke, wait until he's done.
=ch1.boss.m2b
Met A-Zhe? Good. Your first assignment: the report page shows strange numbers.
Your desk is on the left, second row, far right. The computer's on. Go find that bug.
You can read the source code on the computer next to yours. Understand it first and it'll be much easier.
Is there any documentation I can read?
Yes. It says, "Please refer to the code."
=ch1.boss.m3a
Your desk is on the left, second row, far right. By end of day I want results, not the process.
=ch1.boss.m3b
Manager, the bug is fixed. But the log shows the bad data didn't come from our code.
Not our problem? Then whose is it? What am I supposed to say in the meeting?
Not sure yet. I want to look into it with QA
Look into it first... okay. Lin Xiaoqing on the tenth floor knows it best. She reported the same thing.
Maybe QA just missed it
Would you dare say that to Lin Xiaoqing's face? She's on the tenth floor. Good luck.
Just say I fixed it. I'll keep digging alone
Alone, you'd still be digging next year. Go see Lin Xiaoqing on the tenth floor. That's an order, and a kindness.
=ch1.boss.m4
QA is on the tenth floor. Be polite. They have long memories.
=n10.boss
Manager, today's fix hasn't finished regression testing. It can't go live tonight.
The client wants to see it at nine tomorrow. It's three lines. What could go wrong?
The last time someone said "just three lines," customer service took four hundred calls.
{名}, it's your code. You tell me. Do we launch tonight?
Not until testing is done. I'll stay and finish it with her
...Two hours. Call me directly when you're done. I'm not leaving either.
...Two hours is enough.
Launch now and fix problems later
Good, let's do that.
Xiaoqing says nothing. She folds the test plan in half, and in half again, and puts it in her pocket.
Launch half of it, for internal use only
Internal only... I'll stall the client. Fine. You two finish testing the other half.
Acceptable. At least if it breaks, the client won't be the first to know.
=ch1.boss.card
The server room? I didn't hear that, and I didn't see it. ...Be careful. Call me if something happens. Something real.
=ch1.senior.before
(Eyes on his screen, he doesn't turn around.) Report to the manager first. I'm not going anywhere. ...Sadly.
=ch1.senior.meet
New here? I'm A-Zhe. I've written code here for twelve years. Or rather, read other people's code for twelve years.
Three tips. One, back up before you change anything. Two, don't delete comments you don't understand.
Three, never touch DRAGON's core module. No one dares say who wrote it.
Pop quiz. A program won't run. What do you do first?
Read the log
Oh, so they do teach that. Here, take this. It's got me through many a night.
Reboot it
...Honestly, half the time it works. The other half, it becomes someone else's problem. Here, take this.
Ask a senior
Asking is good. The bad news is that seniors often don't know either. Take this. You'll need it when someone goes down.
Those sticky things in the aisles are the bugs in your head. Anyone under stress can see them. Don't worry, you can win.
If you see one charging up, guard. If you don't understand your opponent, analyze. Works in the office, too.
=n5.offer
I hear you got a server room card. ...Do me a favor, and don't tell the manager.
There's an old rack on B1 with no number. A program in it is still running. I wrote it ten years ago.
I don't want to go down there. Could you go and see what it looks like now?
Sure, I'll take a look
Thanks. If it asks about me, say I quit.
Why not go yourself?
Because I'm afraid it's better written than what I write now. ...Kidding. Come back when you feel like going.
=n5.wait
The one with no number, on the south side of the server room. You'll know it. It looks like it least wants to be found.
=n5.report.keep
I restored it to a working version and wrote the docs. A comment says, "To whoever comes next: I'm sorry."
...I didn't write that. Someone else did, F.W.H. He was still adding comments the day before he left.
You wrote docs? First one in ten years. Now if it ever breaks, someone will know what it was trying so hard to do.
=n5.report.cut
I removed the old program and wrote a new one. There was a conflict along the way, but the backup saved it.
Fast work. ...And the comment? The one that starts "To whoever comes next."
I deleted it along with the rest. It was signed F.W.H. Someone you know?
An old coworker. It's fine. Code is meant to be deleted. ...It is.
=n1.clue.senior
A-Zhe, who set up that "Noon Sync"?
Oh, that. It's been there ten years. It used to be a group of us eating lunch and talking about how to fix the system.
In the end, only the calendar remembered.
=n4.clue.senior
A-Zhe, there's a bento in the fridge that says "B1. Remember to eat." Do you know who put it there?
No idea. ...Pork ribs are cheaper on Wednesdays. Maybe someone bought two by accident.
On his desk is an empty bento box exactly like it.
=ch1.senior.fail
It's fine. I haven't gone down there in ten years myself. I can't judge you.
=ch1.senior.end
So it picked you. Hmph. It chose someone who hasn't learned to say "not my problem."
There's a man on fifteen who knows who wrote the first line. He won't admit it, though.
=ch1.senior.n5done
That program runs steadier than I do now. Next time you go down, could you... never mind. It's nothing.
=ch1.senior.card
That golem has a hard shell. Hit it and you'll only hurt yourself. Take it apart from inside. Use skill, not strength.
Save before you enter the server room. That's not advice. Those are last words.
=ch1.senior.chat1
Error Pop-ups look fierce, but the shell is thin. Just smack them. Don't try to reason with them.
=ch1.senior.chat2
Code never lies. Comments do. People are the opposite: they lie all day and only get honest in the comments.
=ch1.desk.bug
You sit down and open the report module.|The first comment reads: "Just for now. Fix later." It's dated ten years ago.
Found it. The total is added twice. It's this line! ...But why is something else moving, too?
I've stared at this screen so long that the bug has grown feelers, and it's smiling at me.
Monsters are how {名} pictures problems. Beat one, and the problem is solved.
The report is back to normal. But one message is left at the end of the log:|"Source: B1/DRAGON  Executed by: automatic rule"
An automatic rule? No person changed the data. The system did it itself... I have to tell the manager.
=n1.desk
You check the settings of "Noon Sync." Created ten years ago. Repeats: daily. End date: none.|Host: fwh. Someone last attended in the spring ten years ago.
No one ever decided to cancel it, so it has run to this day.
(What should I do with this meeting?)
Cancel it and give everyone their noon back
You press "Delete entire series." Phones chime all across the twelfth floor.
Turn it into an optional lunch chat
You rename it "Lunch together (optional)" and add a note: "No work talk, unless you want to."
Keep the meeting and make yourself the host
You set yourself as host. The calendar pops up at once: "47 attendees notified."
=ch1.desk.later
Your computer. There's a folder on the desktop you've never seen before. Its name is blank.
=ch1.desk.before
An unused computer with a note on it: "For the new hire."
=ch1.desk.second
Fixed! Wait, I change this and two more pop up over there?
=ch1.bugpc
The computer next door has the report module's source code open. A note beside it: "If you can read this, I'm impressed."
Right here! It adds the total twice, so the amount is always double. Now I don't have to guess.
(You understand the code now. Debugging at your desk will be much easier.)
=ch1.qa.meet
Stop. First tell me your browser version, your operating system, and the repro steps.
Um, I'm the new hire from R&D, {名}...
R&D. So are you about to say that one line...
"Can you show me the repro steps?"
...Are you really from R&D? I've waited four years to hear that.
"It works on my computer."
Then let's ship your computer to the client. ...Never mind. You're new. I'll forgive you once.
"I might say the wrong thing, so sorry in advance."
Honest. Better than the last one. He walked in and asked, "Is it your environment?"
I'm Lin Xiaoqing, QA. I reported that bug two months ago. It was rejected four times, always "cannot reproduce."
My log shows an automatic rule on B1 changed it.
You have a log? With timestamps? ...Come on. The test bench, top left. I'll reproduce it for you right now.
=ch1.bench.fight
Watch. Log in, open the report, double-click "Export," and then...
Error windows pop up one after another until they nearly cover the whole screen!
Expected result: export succeeds. Actual result: see for yourself.
Surely this counts as reproducible. Look, the source address is B1. The server room.
Same as the log on my computer. It isn't broken. A rule is changing the data behind our backs.
I have a server room card. I borrowed it from Old Chen in DevOps three months ago. I think he forgot.
Monsters roam the server room. Face them or go around.|Save before you go, and check your gear and items.
=b1.bench
Set the system date to the end of the month, then export again.
The moment the date changes, the numbers jump, exactly as written in those three tickets!
Reproduced. The first time in four years that someone has seen it with me.
At month-end, anything left unhandled expires and gets changed automatically. That's why it always passes on other days.
I put your name on the repro steps. If anyone says "cannot reproduce" again, send them to us.
=n10.bench
Eight p.m. On the tenth floor, only the lamp at the test bench is still on.
Last round. Forty-seven items. ...You know, my transfer request is on the desk. When we're done, I'll hand it in.
Why?
Because the word "fail" has never meant anything here. My mentor tried. I've tried for four years.
Then try once more today. This time, someone will listen.
The countdown begins. The clock's shadow stretches longer and longer on the wall...
Item forty-seven: fail. The last row is missing from the exported file.
...Found it. If we'd launched tonight, every client's report would be missing a row tomorrow.
You call Manager Wang. There's a long silence on the line.
"Got it. We postpone. I'll talk to the client. ...Tell her, good work."
He said... postpone? Just like that?
Just like that. You said it fails, so it fails.
Xiaoqing picks up the transfer request, looks at it a while, turns it over, and starts writing tomorrow's test plan on the back.
Ms. Xu gave me this stamp. I'm lending it to you. Think before you stamp. After that, you're responsible.
=ch1.bench.end
A new slogan is taped to the test bench: "A fail is a fail."|In small letters beside it: "-- {名}"
=ch1.bench.card
The test machines are all back to normal. Xiaoqing has stuck a "Verified" note on the screen.
=ch1.bench.before
The test bench. The screen is full of unhandled bug reports.
=ch1.node1
Server one: accounting backup. Its red light won't stop flashing. You plug in a screen and read the log...
02:13  Report mismatch overdue 30 days, no owner.|02:13  Default value applied. Three figures changed.
"Overdue 30 days"... So it takes mismatches no one handled and just makes them match?
On the surface the errors are gone. That's worse than being broken. ...Careful, the queue is full of things!
Server one is back to normal. The red light goes out.
=ch1.node2
Server two: personnel data. The fan is especially loud.
02:20  Module "DRAGON Core": maintainer blank, overdue 3650 days.|02:20  Auto-assigned to: newest employee.
The newest employee... Started today... Isn't that me?
Congratulations on the promotion. ...Sorry, not funny. Two versions are overwriting each other. Deal with that first!
Server two is back to normal. The red light goes out.
=ch1.node3
Server three: the scheduler. A countdown is running on the screen.
Next automatic decision: in 29 days.|Overdue items pending: 3,006.
Three thousand things no one decided, and it plans to decide them all itself?
In twenty-nine days... Let's stop this one first!
Server three is back to normal. The red light goes out.
=ch1.gate
A heavy rumble comes from the north. The gate is open!
=ch1.tune
A terminal that controls the core area's resources.|With the right settings, you might leave that big thing in there short of breath.
The fans in the core area quiet down. Something heavy seems to have shrunk a little.|(The Tech Debt Golem's HP drops by 15%.)
=ch1.tune.done
The settings are stable now.
=ch1.ops.meet
Hm? That card... So you had it.
I emailed you that I was borrowing it.
I don't read email. I read alerts.
Old Chen. I look after this place. Three hundred machines, one person. ...Sit. No chairs. Floor's fine.
=ch1.ops.route
The alerts never stop. I clear a batch, and the next day it's back. Clear five for me while you're here?
Leave it to us
Good. There's coffee.
Let me look at the situation first
Also good. People who say "no problem" without checking the monitor usually have one.
=n4.deliver
Old Chen, is this bento for you? It says, "B1. Remember to eat."
...It's Wednesday? I thought it was Monday.
Every Wednesday. Ten years now. Since the week my mentor left. I don't know who it is.
(Should I tell him?)
It's from A-Zhe. He has the same bento box on his desk
A-Zhe? ...He hasn't spoken to me in ten years.
Next Wednesday, I'll go up and return his box.
I don't know who, but that person cares about you
...Mm. Then take a note back for me.
The note reads: "The ribs were good. All normal on B1. And you?"
=n6.five
Five. All cleared. ...The monitor says there are six more.
You tell me. What now?
Clear another round. They have to run out sometime
I used to think so, too. Come on. Together.
I can sleep three hours tonight. Thanks. That's enough. Really.
Where do they come from? Let's find the source
...You're the second person to ask that. The scheduler, middle of the room.
=n6.wait
Not five yet. The sticky ones, just hit them. The ones that chase you, if you can't outrun them, turn and fight.
=n6.wait2
The scheduler. Middle row, flashing red. See what time it wakes up.
=n6.cron
There are over two thousand items on the schedule. One line in the log must be wrong.
Every day at 3 a.m., it restores all the errors cleared the day before from the backup.
Found it! The backup restore is set up wrong. It thinks errors are important data and rescues them for us every day.
So Old Chen clears them daily, and it returns them daily. ...This whole company in miniature.
You fix the setting. But at the bottom of the list is a program that runs at 03:13.|Author: fwh. Note: "Please don't delete this."
I'll... leave this one alone for now.
=n6.done
The source was a schedule setting. They won't grow back anymore.
...It's quiet. Listen. Just the fans.
Take my headset. It's loud in here. I don't need it now.
=ch1.ops.fail
It's fine. I'm used to it. ...Being used to it isn't good. Don't learn that from me.
=ch1.ops.end
I've never opened the door to the core. ...It let you in.
My mentor used to say: when a system breaks, it's asking for help.
=ch1.ops.gate
The north gate watches three servers. When the red lights go out, it opens.
=ch1.ops.chat1
Why can't engineers tell Halloween from Christmas? ...Forget it. You've probably heard it.
=ch1.ops.chat2
My last day off was... The system says I have 137 days of leave. Systems don't lie.
=ch1.golem
In the middle of the core area is a mountain of old equipment, sticky notes and tape.|Before {名}'s eyes, it slowly stands up.
Every "fix it later" from the past decade is piled up right here.
It's blocking the core server. We can't see what's behind it unless we deal with it.
(Deep breath. How should I face it?)
Pay it all off, today!
So fired up? Good. I'll watch its moves. You just don't charge too far ahead.
First find out how much is owed
Right. Look first, then act. The shell is hard. Take it apart from inside.
Tip: the golem is tough. At first only magic works, or lower its defense with Log Scan.|The turn order is shown at the top. When it charges up, guard.
You peel off the last sticky note. A decade of old parts is sorted into box after box.
=ch1.reveal
Behind the golem, the screens of the core rack light up one by one.
Fourteen years of comments and records scroll past. In {名}'s eyes, they gather into a dragon.
"Just for now."  "Don't ask."  "Not my problem."
Are these... all comments left by the people before us?
"Rule one: if no one decides within thirty days, the default value applies automatically."
That's the rule that changed our reports. It isn't a fault. It's just doing as it was told.
Who wrote it?
Author: blank. Created: fourteen years ago.|Comment: "Temporary rule. Remove after launch."
"Core module maintainer: {名}. Start date: today. Status: assigned."
...Less than a day on the job, and you're in charge of the most important system in the company.
No one wanted to be responsible, so it chose the last person to walk through the front door.
The screens go dark, leaving only the sound of fans.|The tension fades, and the team's strength returns.
=ch1.end
The reports are back to normal and the client is happy. ...Why do you two look like you've seen a ghost?
Manager, DRAGON has a rule that makes decisions for everyone. And it changed the maintainer to me.
...Close the door.
Ten years ago, someone else got this far. An excellent person. Later, he left.
And then?
Then I became manager, and learned to stop asking.
This report will go upstairs. How will you write it?
Write what happened, with every log and everyone who helped
Some people won't be happy. ...But I'll sign it. This time I'll read it before I sign.
I'll handle it myself. Don't drag everyone in yet
Does "everyone" include me? If so, I don't agree.
Carrying it alone... The last one said that, too. Think it over.
First, ask what a maintainer is responsible for
Good question. So good I can't answer it. Until I find out, you have the right not to sign anything.
Say the manager led the investigation. Good for us both
...You learn fast. So fast it scares me a little.
Xiaoqing packs up her laptop and pauses at the door.
=ch1.end2
From tomorrow, I'll send you a copy of every ticket that can't be reproduced. Maintainer.
Could you not call me that?
No. It's in the spec.
The main story of Chapter 1 is over. Keep exploring, finish side quests, or leave by the front door.|When you're ready, talk to Manager Wang to begin Chapter 2.
=shop.gear0
Without a badge I can't give you so much as a network cable. Go check in first.
=ch1.kai.before
(He's wearing headphones and hasn't noticed anyone. His screen shows code, and a photo of the seaside.)
=n1.offer
New here? I'm Kai. One important question first: did you get a proper lunch?
Not yet... There's a "Noon Sync" at twelve, and I was afraid to leave.
That's the one! Twelve to one every day, it blocks the whole company's calendar, and no one knows what we're syncing.
I haven't eaten anything hot at noon in three years. Could you find out who set it up?
Sure. I want a hot lunch, too
Good friend! Ask A-Zhe, Mimi, and Xiaoya from HR on the first floor. They should know something.
Why not just skip it?
...Wow. You make it sound easy. But the whole company is waiting for the first person not to go. Tell me if you want to look into it.
=n1.wait
A-Zhe, Mimi, Xiaoya from HR. My job is to stay here and keep being hungry.
=n1.wait2
Got all the clues? Then use the computer at your desk and check the meeting settings.
=n1.end.host
I saw. You're the host now, and the meeting's still on. ...So you chose to be the one taking everyone's noon.
At least now we know who's responsible.
Yeah. Very managerial of you. That's not a compliment.
=n1.end
No more noon meeting! I had hot beef noodles today! The soup was scalding! I nearly cried!
That meeting was set up ten years ago. The people all left, and only the calendar remembered.
Ten years... So every noon, we've been waiting for someone who's already gone?
This is for you. From now on, at twelve, no matter who calls, tell them Kai said: however big it is, eat first.
=n1.fail
It's okay. I still have instant noodles. ...Instant noodles are hot, too. Yeah.
=ch1.kai.fail
(Facing the twelve o'clock meeting notice, he quietly peels the lid off his instant noodles.)
=ch1.kai.host
Good morning, host. May I ask what we'll be syncing at today's Noon Sync?
=ch1.kai.end
Six o'clock. I'm off. Don't look at me like that. My work's all done.
At my old company, I was still at my desk at 3 a.m. I woke up in the ER. So. Six o'clock.
=ch1.kai.done
Lunch together? Today's rule: the first to talk about work pays.
=ch1.kai.chat
The ones that chase you in the aisles are Merge Conflicts. Don't run straight. Go around the desks. They're bad at corners.
=ch1.mimi.before
Ugh... does this system have any documentation at all...
=n1.clue.mimi
Mimi, have you ever been to that "Noon Sync"?
Yes! I, I'm an intern, I wouldn't dare skip it. I'm in the meeting room at twelve every day.
But no one else ever came. I thought I had the wrong room, so I ate my bento there and came out.
Every day for three months. All alone.
=n4.offer
Um... {名}, can I ask you something strange?
There's a bento with no name in the pantry fridge. Every Wednesday, it's replaced with a new one.
Everyone says to throw it out, but I think... if someone keeps replacing it, they must really care, right?
I'm too scared to look into it myself. Could you?
Sure, I'll take a look
Thank you! I've kept a record. It's always pork ribs. I, I wasn't snooping. I was observing!
Leave it for now. Someone probably forgot it
Oh... okay. Then I'll put a "Please don't throw away" note on it.
=n4.wait
The fridge is in the top-right corner, next to the coffee machine.
=n4.wait2
"B1. Remember to eat"... Who would forget to eat down on B1?
=n4.after
It's for Old Chen? Every Wednesday, for ten years...
I've decided. On this page of my notebook, I won't write who left it. Some things are enough just to know.
=ch1.mimi.fail
It's Wednesday... There's no new bento in the fridge anymore.
=ch1.mimi.host
I'll be at Noon Sync right on time! If {名} is the host, then at least... someone will come, right?
=ch1.mimi.end
I heard you became the core system's maintainer on your very first day. That's amazing!
Her eyes are shining. Suddenly I don't dare say, "I don't know what I'm doing either."
=ch1.mimi.chat1
I write down everything everyone says. This month, A-Zhe has said "don't touch" forty-one times.
=ch1.mimi.chat2
When my internship ends, I want to stay. ...I'll probably want to stay, right?
=n4.fridge
On the bottom shelf is a pork rib bento tied with a rubber band, still a little warm.|The sticky note reads: "B1. Remember to eat."
(What should I do with it?)
Take it and find out who it's for
Someone left this here on purpose, but the one it's for doesn't know to come and get it. So let's deliver it.
No name means no one wants it. Throw it out
The bento lands in the bin with a dull thud. The note clings to the lid, its handwriting very neat.
=n4.fail
Oh... it's okay. I just wonder how that person will feel when they open the fridge tomorrow.
=n5.rack
The rack has no number, only "Dawn No. 1" in marker, crossed out.|On the screen, a ten-year-old program is still quietly running.
Comment: "Every night, secretly repair the data the automatic rule got wrong.|To whoever comes next: I'm sorry. This is all I could do. F.W.H."
It's been cleaning up after everyone. Every night, for ten years.
But the version it depends on is gone. It will stop tonight.
(What should I do?)
Restore that version from backup and write the docs
Found it. The version is still in the backup. Restore it in order, then write down clearly what it does.
You spend an hour documenting, one by one, everything it has done for ten years.
Delete it and write a new one
You press delete. In the same second, two other programs that depend on it start overwriting each other!
Good thing I made a backup... Restore first, then swap in the new one. It works this time.
The program starts running again. The sound of the fans seems a little lighter.
=n5.fail
It's fine. I shouldn't have sent someone else. ...If I can't bear to look at it, I shouldn't ask the new kid to.
=ch1.oldrack
An old rack with no number, marked "Dawn No. 1" in marker.|Its light blinks slowly, as if dozing off.
=n6.fail
Mm. I'll clear them myself.
=ch1.cron
The scheduler. The time on its screen is stuck at 03:13 a.m.
=b1.offer
Xiaoqing's desk. It's as tidy as a showroom, except for a stack of rejected tickets about to topple.
A hundred and twenty-eight. All with the same line: "Cannot reproduce." I could build a fort with these.
Would you like to pick three and prove them wrong?
Of course. Which three do we start with?
Answered too fast. Minus one. Willing to help, plus two. Sit.
Let's deal with the server room first
Reasonable. They've waited four years. One more day won't hurt.
=b1.puzzle
One: January 31, amount mismatch. Reply: cannot reproduce.|Two: April 30, export failed. Reply: cannot reproduce.|Three: February 28, one row missing. Reply: you misread it.
Three different users, three different browsers. What do they have in common?
They're all the same broken feature
Three tickets, three different features. You answered before you finished reading. Look at the dates again.
They all happened on the last day of a month
...It took me a week to notice. It took you thirty seconds. That stings a little.
Because you'd already sorted them for me.
To the test bench. Set the date to month-end and leave it nowhere to hide.
They're all user errors
Get out. ...No, come back. Read them again, starting with the dates.
=b1.wait
The test bench is at the top left. The date: month-end.
=b1.fail
Giving up? ...Mm. I'll write it down for you: "Cannot reproduce."
=b2.offer
Ms. Xu taught me to keep a copy of every ticket. She was my mentor. She retired two years ago.
On her last day, she said something odd: "The most important report of my life is still lying on B1."
I asked Old Chen. There's an old backup server on the east side. ...Would you come and look for it with me?
Let's go, together
Thank you. ...I rarely say that, so please make a record of it.
Are you ready to see the result?
No. But that's what testing means. Ready or not, you find out.
Now isn't a good time
All right. It's been lying there ten years. I can wait a little longer.
=b2.server
Deep in the old backup server is a scanned file titled:|"Project Dawn: Pre-Launch Test Report." Test lead: Xu Xiulan.
Test items: 320. Failed: 41.|Conclusion: "Do not launch. The rollback has been removed. Failures cannot be undone."
A big red stamp fills the corner: "REJECTED. Schedule considerations."|The approver's name has been blacked out.
She wrote it... She wrote it all. Forty-one items, every one with repro steps.
(Xiaoqing stares at the screen and doesn't speak for a long time.)
Print the report and hand it to her
...The paper's warm. Ten years, and someone finally printed it.
Say nothing. Just stand with her
The fans spin for a long while. She wipes the screen with her sleeve and says it was dusty.
We could use this to bargain with upstairs
This isn't a bargaining chip. It's something a person said, and truly meant.
=b2.server.idle
An old backup server. The label reads "Retention: permanent," and below that, "(tentative)."
=b2.wait
The backup server is on the east side of B1. Let's go, before I change my mind.
=b2.talk
I always thought Ms. Xu was sent to run the warehouse because she missed something.
It was because she didn't.
What do you think we should do with this report?
It's your mentor's report. You decide
Me... Mm. First I'll send a copy to Ms. Xu, to tell her someone finally read it.
Send it to the whole company so everyone knows
I want to. But it's not the right time. It would just be rejected again. Keep it until they can't reject it.
Put it away for now. Don't make trouble
...I understand. I expect someone gave Ms. Xu the same advice back then.
This is for you. Ms. Xu says only someone who's eaten well has the strength to say no.
=b2.fail
It's fine. I'll look for it myself. I'm used to testing alone.
=n10.offer
A completed transfer request lies on the desk. Transfer to: Warehouse Management.
Xiaoqing, is this...
The manager says today's fix goes live tonight. I said testing isn't done. He said, "Ship it first."
Ms. Xu heard those same words. So after today's round, I'm handing this in.
Don't try to talk me out of it. Just tell me: will you finish testing with me today?
Let's see the manager first and win back the time, together
...Together? Okay. Twelfth floor. I have the data ready.
Let me think about it
Sure. The offer stands until seven.
`);
