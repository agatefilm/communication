/* Content of the interactive exercises: tasks, answers and feedback. The code is in js/exercises.js.
   Change a text here and it changes on the page. "answer" can list more than one accepted option.
   The time in "cut" is calculated from the sentences. */
window.EXERCISES = {
  "topic-message": {
    type: "sort", title: "Topic or message?", time: "about 5 min",
    intro: "Choose one label for each headline. Start with these two.",
    test: "The test: can someone repeat it, and could someone disagree with it? Then it is a message.",
    options: [["topic", "Only a topic"], ["empty", "Sounds good, says nothing"], ["message", "A message"]],
    diagnostic: 2,
    skip: "You already see the difference. Go straight to your own message below, or try the harder ones.",
    items: [
      { text: "Structural health monitoring of bridges", answer: ["topic"], why: "It names the subject. A reader cannot repeat a conclusion, because there is none." },
      { text: "Small sensors can warn us about damage long before we can see it", answer: ["message"], why: "A whole sentence with a claim. You can repeat it to a friend, and somebody could question it." },
      { text: "The future of sustainable bridges starts here", answer: ["empty"], why: "It sounds like an advertisement. Ask \"what should I remember?\" and there is no answer." },
      { text: "How do sensors in concrete work?", answer: ["topic"], why: "A question can be a good hook, but it is not the message. The message is the answer to the question." },
      { text: "Some bridges break from the inside", answer: ["message"], why: "Short, but still a claim that you can repeat. It does not need numbers to be a message." },
      { text: "Innovative sensor technology for safer infrastructure", answer: ["empty"], why: "\"Innovative\" and \"safer\" fit almost any project. Remove them, and only the topic is left." },
      { text: "Results from a study of indoor temperature in 40 flats", answer: ["topic"], why: "It says that there are results, but not which. The result itself would be the message." },
      { text: "Night air can cool your flat for free, if you open windows on two sides", answer: ["message"], why: "It says what happens and what the reader can do. \"Your flat\" shows who it is for." }
    ],
    end: "Now look at your own headline. Can someone repeat it, and could someone disagree with it? If not, build it again with And, But, Therefore."
  },
  "ai-line": {
    type: "sort", title: "Where is the line?", time: "about 7 min",
    intro: "What does the course rule say? Start with these two.",
    test: "The rule: AI use is allowed. AI may not do the whole job. If you cannot explain and defend each choice, AI has done too much.",
    options: [["yes", "Allowed"], ["ask", "Ask first"], ["no", "Not allowed"]],
    diagnostic: 2,
    skip: "You know the main rule. The next cases are closer to the line, so try at least three of them.",
    items: [
      { text: "You let an AI tool check the spelling in your reflection.", answer: ["yes"], why: "Spelling and grammar checks are allowed. The text and the ideas are still yours." },
      { text: "AI writes your script. You change some words so that it sounds like you.", answer: ["no"], why: "AI may not write your full texts or your script. Changing words afterwards does not make the choices yours." },
      { text: "AI suggests five metaphors for your project. You choose one and explain it in your own words.", answer: ["yes"], why: "This is thinking and preparing. You make the choice, and you can defend it. Write it in your AI log." },
      { text: "You use a Canva template and change only the colours.", answer: ["no", "ask"], why: "Templates are allowed, but the design must be your own work. Changing only the colours is too little. Which blocks did you move, and why?" },
      { text: "AI makes the main picture on your poster. You write all the text yourself.", answer: ["no"], why: "Finished images made by AI are not allowed in the product. Draw it, build it from shapes, photograph it, or use a licensed picture with credit." },
      { text: "Your video tool makes captions automatically, and you correct them.", answer: ["yes"], why: "Allowed, and good for your audience. Correcting them is your job: technical words often come out wrong." },
      { text: "You paste an unpublished company report into a public AI tool to get a summary.", answer: ["no"], why: "Never paste confidential project data into public AI tools. It does not matter that the summary is only for you." },
      { text: "You write in Swedish and use a tool to help you translate your own text.", answer: ["yes"], why: "Translation help for your own text is allowed. You remain the author, so check that it still says what you mean." },
      { text: "You use an AI voice because you do not like your own.", answer: ["no"], why: "The narration in the finished video must be yours. If you have a special reason, for example a disability, talk to the coordinator before you start." },
      { text: "A tool that is not in the table removes background noise from your recording.", answer: ["ask", "yes"], why: "It is close to the tool functions that are allowed, but it is not in the table. When a case is not listed, one short question in Canvas settles it." }
    ],
    end: "The line is not about which tool you use. It is about who makes the choices."
  },
  "draft-zones": {
    type: "zones", title: "What works, and what does not?", time: "about 10 min",
    intro: "This is Elin's draft. Her audience is students in their last year of upper secondary school. Decide for each numbered part: does it work for them, or is it a problem?",
    image: "img/example-poster-draft.webp", alt: "Draft poster in three columns with the title Structural Health Monitoring of Reinforced Concrete Bridges Using Embedded Electrochemical Sensors, long texts, a line chart and a picture of a bridge.",
    options: [["ok", "Works"], ["problem", "Problem"]],
    items: [
      { name: "Title", box: [4, 1, 92, 7], answer: ["problem"], why: "It names the topic with words that the audience does not know, in grey on grey. Elin changed it to: \"Some bridges break from the inside. Sensors can warn us in time.\"" },
      { name: "Name and course", box: [27, 8, 46, 2.6], answer: ["ok"], why: "Small and easy to find. It should not compete with the headline. In the final poster it is at the bottom." },
      { name: "Introduction", box: [3, 11.5, 31, 32], answer: ["problem"], why: "\"Chloride ingress\" and \"depassivation\" stop the reader in the second sentence. Elin replaced the whole text with one drawing and three short labels." },
      { name: "Method", box: [3, 61, 31, 34.5], answer: ["problem"], why: "Correct, and important in her report. But this audience does not need it to understand the message. Elin removed it. Cutting is a communication choice." },
      { name: "Chart", box: [35, 32, 30, 19.5], answer: ["problem"], why: "Nobody in the audience can read \"E [mV vs CSE]\" or knows what S1 is, and the point is never stated. Elin turned it into a timeline: the sensor notices first, and we see the damage later." },
      { name: "Picture of a bridge", box: [35, 53, 30, 15.5], answer: ["problem"], why: "It is decoration. Cover it, and nothing is lost. The final drawing shows what happens inside the concrete, so it does real work." },
      { name: "Conclusion", box: [66.5, 35, 31, 10], answer: ["problem"], why: "Here is the message, hidden in the third column. The most important sentence should be the first one that people see." },
      { name: "References", box: [66.5, 45.7, 31, 7], answer: ["ok"], why: "Sources belong on a poster, and small text is fine here. People who want them will step closer." }
    ],
    end: "Six problems, but only one cause: the draft is written for the teacher and not for the audience."
  },
  "cut": {
    type: "cut", title: "Cut it to 30 seconds", time: "about 5 min", wpm: 150, limit: 30,
    intro: "This opening is too long. Untick what you would cut, then press Check. Several solutions work.",
    items: [
      { text: "Hello, my name is Elin and I am a civil engineering student at the University of Borås.", role: "cost", why: "Your name can wait. Show it as text, or say it at the end." },
      { text: "You have crossed this bridge a hundred times.", role: "care" },
      { text: "It looks fine.", role: "extra" },
      { text: "The bridge was built in 1974 and has a total length of 212 metres.", role: "cost", why: "A true fact that does not help the audience to care." },
      { text: "Inside the concrete, the steel is rusting.", role: "problem" },
      { text: "This is called chloride-induced corrosion, and it is caused by chloride ions that reach the reinforcement.", role: "cost", why: "The term can wait until they understand the idea. They may not need it at all." },
      { text: "Rust takes more space than steel, so the concrete cracks from the inside.", role: "extra" },
      { text: "Nobody can see it from the road.", role: "problem" },
      { text: "In this video I will first go through the background, then the method, and then the results.", role: "cost", why: "An outline asks people to wait. Start instead." },
      { text: "So how do we find out before it is too late?", role: "promise" },
      { text: "There are many different kinds of sensors on the market today.", role: "cost", why: "It could open any video about sensors. Say something that only yours can say." }
    ],
    need: { care: "a reason for the audience to care", problem: "the problem", promise: "a question or promise that makes them stay" }
  }
};
