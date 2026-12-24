/** Original, curriculum-aligned practice cards. Left and right answers alternate independently of difficulty. */
export type Challenge = {
  topic: string;
  prompt: string;
  code?: string;
  choices: [string, string];
  correct: 0 | 1;
  explanation: string;
  lesson: string;
};
const fundamentals = "computational-thinking-and-responsible-use-of-ai/mod-1-python-fundamentals/";
const oop = "computational-thinking-and-responsible-use-of-ai/mod-2-oop-python/";
export const challenges: Challenge[] = [
  { topic: "Variables", prompt: "What will this program print?", code: "score = 3\nscore += 2\nprint(score)", choices: ["5", "3"], correct: 0, explanation: "+= adds to the current value and assigns the result back to the variable.", lesson: fundamentals + "2-data-types-variables" },
  { topic: "Data types", prompt: "Which type does input() return?", code: 'age = input("Age: ")', choices: ["int", "str"], correct: 1, explanation: "input() always returns a string. Convert it with int() if you need an integer.", lesson: fundamentals + "5-inputs-outputs" },
  { topic: "Operators", prompt: "Predict the value of result.", code: "result = 17 % 5", choices: ["2", "3"], correct: 0, explanation: "The modulo operator returns the remainder: 17 = 3 × 5 + 2.", lesson: fundamentals + "2-data-types-variables" },
  { topic: "Functions", prompt: "You need the function to hand a value back to its caller. What should it do?", code: "def double(n):\n    # your code here", choices: ["print(n * 2)", "return n * 2"], correct: 1, explanation: "return sends a value back to the caller; print only displays it.", lesson: fundamentals + "3-functions" },
  { topic: "Conditionals", prompt: "Which branch runs?", code: 'if 4 > 7:\n    print("A")\nelse:\n    print("B")', choices: ["B", "A"], correct: 0, explanation: "The condition is false, so the else branch executes.", lesson: fundamentals + "4-conditional-statements" },
  { topic: "Loops", prompt: "How many times does the body run?", code: "for n in range(1, 4):\n    print(n)", choices: ["4 times", "3 times"], correct: 1, explanation: "range includes the start and excludes the stop, so it produces 1, 2, 3.", lesson: fundamentals + "6-loops" },
  { topic: "Lists", prompt: "What is the result?", code: 'names = ["Ana", "Bo", "Cam"]\nprint(names[-1])', choices: ["Ana", "Cam"], correct: 1, explanation: "A negative index counts from the end of a list. -1 is the final element.", lesson: fundamentals + "7-lists" },
  { topic: "Dictionaries", prompt: "Which expression safely returns 0 for a missing key?", code: 'scores = {"Ana": 8}', choices: ['scores.get("Bo", 0)', 'scores["Bo"]'], correct: 0, explanation: "dict.get accepts a default value, while bracket lookup raises KeyError for a missing key.", lesson: fundamentals + "8-dictionaries" },
  { topic: "Testing", prompt: "What is the test expected to check?", code: "def test_double():\n    assert double(3) == 6", choices: ["That double prints 6", "That double returns 6"], correct: 1, explanation: "The assertion compares the returned value against the expected result.", lesson: fundamentals + "10-test-driven-development" },
  { topic: "Comprehensions", prompt: "Which list is created?", code: "evens = [n for n in range(5) if n % 2 == 0]", choices: ["[0, 2, 4]", "[2, 4]"], correct: 0, explanation: "Zero is even, and range(5) includes integers 0 through 4.", lesson: fundamentals + "11-comprehensions-builtin-iteration" },
  { topic: "Classes", prompt: "What does self refer to inside an instance method?", choices: ["The specific instance", "The entire class"], correct: 0, explanation: "self refers to the object on which the method is called, allowing access to its attributes.", lesson: oop + "1-intro-to-oop-classes-init-self" },
  { topic: "Initialization", prompt: "What is __init__ primarily used for?", choices: ["Comparing two objects", "Initializing instance state"], correct: 1, explanation: "Python calls __init__ during instance initialization. It commonly sets attributes using self.", lesson: oop + "1-intro-to-oop-classes-init-self" },
  { topic: "Instances", prompt: "What happens when these two instances are created?", code: 'a = User("Ana")\nb = User("Bo")', choices: ["They are separate objects", "They share one instance"], correct: 0, explanation: "Each constructor call creates a new instance, which can have independent state.", lesson: oop + "2-instances-repr-eq-dataclass" },
  { topic: "Properties", prompt: "Where should you validate a property before assigning its backing attribute?", choices: ["In its getter", "In its setter"], correct: 1, explanation: "The setter is the natural place to reject invalid assignments; the getter retrieves the value.", lesson: oop + "3-properties-non-public-attributes" },
  { topic: "Inheritance", prompt: "What will this class inherit?", code: "class Tool(Item):\n    pass", choices: ["Accessible methods from Item", "Nothing until copied"], correct: 0, explanation: "Tool is a subclass of Item, so attribute lookup can find methods defined by Item.", lesson: oop + "4-inheritance-attribute-lookup" },
  { topic: "Polymorphism", prompt: "Two classes implement the same method name differently. Can one caller use that method on both?", choices: ["Only if their code is identical", "Yes, if both support the operation"], correct: 1, explanation: "Polymorphism allows the same interface to work with different object types.", lesson: oop + "5-polymorphism-duck-typing-abc" },
  { topic: "Functions as values", prompt: "Which expression passes the function itself to map?", choices: ["map(double, numbers)", "map(double(), numbers)"], correct: 0, explanation: "Without parentheses, double is a function object. Calling it instead passes its return value.", lesson: oop + "6-functions-as-values-hof" },
  { topic: "Decorators", prompt: "What is @logged doing here?", code: "@logged\ndef run():\n    return 42", choices: ["Renaming run to logged", "Applying logged to run"], correct: 1, explanation: "Decorator syntax is roughly equivalent to run = logged(run), allowing behavior to be wrapped or modified.", lesson: oop + "7-decorators" },
  { topic: "System design", prompt: "A Library contains a collection of Book objects. Which relationship best describes this?", choices: ["Has-a", "Is-a"], correct: 0, explanation: "A library has books; it is not a type of book. Composition models this relationship.", lesson: oop + "8-system-design-uml" },
  { topic: "System design", prompt: "You need to track a book as returned. Which approach makes misuse easier to prevent?", choices: ["Change public status everywhere", "Use a validated return_book() method"], correct: 1, explanation: "A method can centralize state transitions and validation rather than scattering them throughout the program.", lesson: oop + "9-system-design-strategies" },
];

export type Run = { answers: Array<0 | 1>; reviewing: boolean };
export const freshRun: Run = { answers: [], reviewing: false };
export function scoreRun(answers: Run["answers"]) {
  const correct = answers.filter((answer, i) => challenges[i]?.correct === answer).length;
  let streak = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i] === challenges[i]?.correct; i--) streak++;
  return { correct, streak, xp: correct * 10, accuracy: answers.length ? Math.round(correct / answers.length * 100) : 0 };
}
export function readRun(raw: string | null): Run {
  try {
    const value = JSON.parse(raw ?? "null");
    if (value && Array.isArray(value.answers) && value.answers.length <= challenges.length && value.answers.every((answer: unknown) => answer === 0 || answer === 1) && typeof value.reviewing === "boolean" && (!value.reviewing || value.answers.length)) return value;
  } catch { /* an invalid or unavailable save should not block the game */ }
  return freshRun;
}

export function swipeChoice(dx: number, dy: number): 0 | 1 | null {
  return Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.25 ? (dx < 0 ? 0 : 1) : null;
}
