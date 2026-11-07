/**
 * narration.js — All narration scripts for Aqua Quest.
 * Only paragraph/question text — NEVER titles or headings.
 * Each function returns an array of segments for narrate().
 */
import { say, ask, cheer, emphasize, celebrate, instruct, think } from './audio.js';

// ── Intro ──────────────────────────────────────────
export function introNarration() {
  return [
    cheer("Welcome to Aqua Quest!"),
    say("Today we are going to explore volume and learn how to measure liquids in litres.", 200),
    ask("Are you ready to dive into the world of Aquaria and help Captain Marina?"),
    cheer("Let us begin your learning journey!"),
  ];
}

// ── Wonder ─────────────────────────────────────────
export function wonderNarration(question, subtext) {
  return [
    ask(question, 300),
    think(subtext),
  ];
}
export function wonderDiscoverNarration() {
  return [cheer("Great thinking! Let us dive in and discover the answer together!")];
}

// ── Story slides ───────────────────────────────────
export function storyNarration(slideIndex) {
  const scripts = [
    [say("Welcome to Aquaria, a magical ocean world where all life depends on clean, measured water.", 200),
     ask("A mysterious Drought Shadow has been draining the planet's water. Captain Marina needs YOUR help!")],
    [say("Volume is the amount of liquid that fills a container.", 200),
     emphasize("When a jug is full, it holds its maximum volume. When it is empty, it holds nothing at all.")],
    [say("We measure volume in litres, written as the letter L.", 200),
     emphasize("One litre is about the same as a standard water bottle. That is our benchmark!")],
    [say("A measuring jug has markings on the side, just like a ruler.", 200),
     instruct("Look where the water surface lines up with the scale, then read the nearest mark. That is your measurement!")],
    [say("We can compare volumes using more than, less than, or equal to.", 200),
     emphasize("If Container A holds 6 litres and Container B holds 4 litres, then A holds more than B. We write this as 6L is greater than 4L.")],
    [cheer("Now you know all about volume in litres!"),
     say("Let us practise by measuring, pouring, and comparing. Ready to be a Water Guardian?")],
  ];
  return scripts[slideIndex] || [];
}

// ── Simulate ───────────────────────────────────────
export function sim1Narration(goal) {
  return [
    instruct("Pour water into the container one litre at a time. Your target is shown on the right."),
    ask("Can you fill it to exactly the right level? Press the pour button to try!"),
  ];
}
export function sim2Narration() {
  return [
    instruct("Look at the scale on the measuring jug. Find where the water surface lines up."),
    ask("How many litres does it show? Tap the correct answer!"),
  ];
}
export function sim3Narration(a, op, b) {
  return [
    instruct(`Fill in the blank number sentence.`),
    ask(`What is ${a} ${op === '+' ? 'plus' : 'minus'} ${b}? Use the number pad to enter your answer.`),
  ];
}

// ── Play ───────────────────────────────────────────
export function worldIntroNarration(worldName) {
  return [cheer(`Welcome to ${worldName}! Time to show what you know about volume in litres!`)];
}
export function questionNarration(questionText) {
  return [ask(questionText)];
}
export function correctNarration() {
  return [celebrate("Fantastic! That is exactly right! Well done, Water Guardian!")];
}
export function wrongNarration() {
  return [say("Not quite — look carefully and try again. You can do it!")];
}
export function worldCompleteNarration(worldName, score, total) {
  return [celebrate(`Amazing work in ${worldName}! You scored ${score} out of ${total}!`)];
}

// ── Reflect ────────────────────────────────────────
export function reflectIntroNarration() {
  return [
    say("Let us see what you have learned. Help Captain Marina by answering these questions!"),
    cheer("Teach the mascot what you know about volume in litres!"),
  ];
}
export function reflectCorrectNarration() {
  return [celebrate("Yes! You are a true teacher! Marina is impressed!")];
}
export function reflectWrongNarration() {
  return [say("Almost! The correct answer is shown. Keep going — you are doing great!")];
}
export function certificateNarration(pct) {
  if (pct >= 80) return [celebrate("Incredible! You are a certified Aquaria Water Guardian Master!")];
  if (pct >= 50) return [cheer("Great effort! Keep practising and you will be a master very soon!")];
  return [say("Good start! Try the journey again to strengthen your volume skills!")];
}
