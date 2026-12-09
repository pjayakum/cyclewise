import type { Quiz } from "../types.ts";

/**
 * The "find your PCOS type" quiz.
 *
 * Each answer adds points to the types it points toward. The result is the
 * highest-scoring type (see lib/quiz-scoring.ts in the web app). Points are
 * a first draft, chosen so that:
 * - Blood test results weigh most (4), then specific signs (3), then common
 *   but less specific ones (1–2).
 * - Weight isn't asked about: PCOS occurs at every body size, and weight
 *   gain is too unspecific to tell the types apart.
 * - The current menstrual cycle isn't asked about either: irregular periods
 *   are common to every type. Cycles before birth control are asked, since
 *   they separate post-pill from the other types.
 * - Thyroid signs don't score a PCOS type. They add a note suggesting a
 *   thyroid test, because an underactive thyroid can look like PCOS.
 *
 * NEEDS CLINICAL REVIEW before launch, like the rest of the content.
 */
export const QUIZ: Quiz = {
  version: 2,
  questions: [
    {
      id: "stopped-birth-control",
      prompt: "Have you stopped hormonal birth control in the last 12 months?",
      hint: "This includes the pill, implant, hormonal IUD, patch, ring, or shot.",
      kind: "single",
      options: [
        {
          id: "within-6-months",
          label: "Yes, in the last 6 months",
          scores: { "post-pill": 4 },
          reason: "You stopped hormonal birth control in the last 6 months",
        },
        {
          id: "6-to-12-months",
          label: "Yes, 6–12 months ago",
          scores: { "post-pill": 3 },
          reason: "You stopped hormonal birth control 6–12 months ago",
        },
        { id: "still-using", label: "No, I'm still using it" },
        { id: "no", label: "No, or I've never used it" },
      ],
    },
    {
      id: "cycles-before-birth-control",
      prompt:
        "Before you started hormonal birth control, were your periods regular?",
      // Post-pill symptoms follow regular cycles. Irregular cycles before the
      // pill suggest another driver that the pill was masking.
      kind: "single",
      options: [
        {
          id: "regular",
          label: "Yes, mostly regular",
          scores: { "post-pill": 3 },
          reason: "Your periods were regular before birth control",
        },
        {
          id: "irregular",
          label: "No, they were irregular",
          scores: { "post-pill": -3 },
        },
        { id: "not-applicable", label: "Doesn't apply, or I'm not sure" },
      ],
    },
    {
      id: "after-meals",
      prompt:
        "How do you usually feel 1–2 hours after a meal with lots of carbs, like pasta or pastries?",
      kind: "single",
      options: [
        {
          id: "crash",
          label: "Sleepy, shaky, or crashing",
          scores: { "insulin-resistant": 3 },
          reason: "You feel sleepy or shaky after carb-heavy meals",
        },
        {
          id: "hungry",
          label: "Hungry again soon",
          scores: { "insulin-resistant": 2 },
          reason: "You get hungry again soon after carb-heavy meals",
        },
        {
          id: "bloated",
          label: "Bloated or uncomfortable",
          scores: { inflammatory: 2 },
          reason: "You feel bloated or uncomfortable after carb-heavy meals",
        },
        { id: "fine", label: "Fine, no big change" },
      ],
    },
    {
      id: "cravings",
      prompt: "What best describes your cravings?",
      kind: "single",
      options: [
        {
          id: "often",
          label: "I crave sugar or carbs most days",
          scores: { "insulin-resistant": 2 },
          reason: "You crave sugar or carbs most days",
        },
        {
          id: "sometimes",
          label: "I sometimes crave sugar or carbs",
          scores: { "insulin-resistant": 1 },
          reason: "You sometimes crave sugar or carbs",
        },
        {
          // Skipping meals then overeating is a stress-response pattern.
          id: "skip-then-overeat",
          label: "I forget to eat when I'm stressed, then overeat later",
          scores: { adrenal: 2 },
          reason: "You skip meals when stressed, then overeat later",
        },
        { id: "rarely", label: "I don't have strong cravings" },
      ],
    },
    {
      id: "skin",
      prompt: "Have you noticed any of these?",
      hint: "Choose all that apply.",
      kind: "multiple",
      options: [
        {
          id: "dark-patches",
          label: "Darker, velvety skin on the neck, underarms, or groin",
          scores: { "insulin-resistant": 3 },
          reason: "You have darker, velvety skin patches",
        },
        {
          id: "skin-tags",
          label: "Skin tags",
          scores: { "insulin-resistant": 2 },
          reason: "You have skin tags",
        },
        {
          id: "eczema",
          label: "Eczema, psoriasis, or hives",
          scores: { inflammatory: 3 },
          reason: "You have eczema, psoriasis, or hives",
        },
        {
          id: "acne-after-pill",
          label: "Acne that started or got worse after stopping birth control",
          scores: { "post-pill": 3 },
          reason: "Your acne started or worsened after stopping birth control",
        },
        { id: "none", label: "None of these", exclusive: true },
      ],
    },
    {
      id: "stress",
      prompt: "How does stress tend to affect you?",
      kind: "single",
      options: [
        {
          id: "wired-tired",
          label: "I often feel wired but tired, or on edge",
          scores: { adrenal: 3 },
          reason: "You often feel wired but tired, or on edge",
        },
        {
          id: "hits-hard",
          label: "It hits me hard and I'm slow to recover",
          scores: { adrenal: 2 },
          reason: "Stress hits you hard and you're slow to recover",
        },
        {
          id: "flare-ups",
          label: "It triggers headaches, body aches, or skin flare-ups",
          scores: { inflammatory: 2 },
          reason: "Stress triggers headaches, aches, or skin flare-ups",
        },
        {
          id: "eat-more",
          label: "It makes me crave sugar or eat more",
          scores: { "insulin-resistant": 1 },
          reason: "Stress makes you crave sugar or eat more",
        },
        { id: "manageable", label: "It's manageable most of the time" },
      ],
    },
    {
      id: "sleep",
      prompt: "How do you usually sleep?",
      kind: "single",
      options: [
        {
          id: "trouble",
          label: "My mind races, and I struggle to fall or stay asleep",
          scores: { adrenal: 2 },
          reason: "You have trouble falling or staying asleep",
        },
        {
          id: "unrefreshed",
          label: "I sleep enough but still wake up tired",
          scores: { inflammatory: 1 },
          reason: "You wake up tired even after enough sleep",
          thyroidSign: true,
        },
        {
          // Snoring can be a sign of sleep apnea, which is more common with
          // insulin resistance. Worth raising with a doctor either way.
          id: "snore",
          label: "I snore, or wake up gasping or with a headache",
          scores: { "insulin-resistant": 1 },
          reason: "You snore or wake up gasping",
        },
        { id: "well", label: "I sleep well most nights" },
      ],
    },
    {
      id: "exercise",
      prompt: "How does your body respond to exercise?",
      // Feeling worse after intense exercise is one of the clearer signs of
      // an over-reactive stress response.
      kind: "single",
      options: [
        {
          id: "drained",
          label: "Intense workouts leave me drained for a day or more",
          scores: { adrenal: 3 },
          reason: "Intense workouts leave you drained for a day or more",
        },
        {
          id: "aches",
          label: "My joints or muscles ache for days afterward",
          scores: { inflammatory: 2 },
          reason: "Your joints or muscles ache for days after exercise",
        },
        {
          id: "little-change",
          label: "I work hard but see little change",
          scores: { "insulin-resistant": 1 },
          reason: "You work hard at exercise but see little change",
        },
        {
          id: "no-energy",
          label: "I rarely have the energy to exercise at all",
          reason: "You rarely have the energy to exercise",
          thyroidSign: true,
        },
        {
          id: "fine",
          label: "I generally feel good afterward, or I don't exercise much",
        },
      ],
    },
    {
      id: "body",
      prompt: "Do you deal with any of these regularly?",
      hint: "Choose all that apply.",
      kind: "multiple",
      options: [
        {
          id: "joints",
          label: "Joint aches or stiffness",
          scores: { inflammatory: 2 },
          reason: "You have regular joint aches or stiffness",
        },
        {
          id: "headaches",
          label: "Frequent headaches",
          scores: { inflammatory: 2 },
          reason: "You get frequent headaches",
        },
        {
          id: "digestion",
          label: "Bloating, diarrhea, or other digestive issues",
          scores: { inflammatory: 2 },
          reason: "You have regular digestive issues",
        },
        {
          id: "cold",
          label: "Feeling cold when others aren't",
          reason: "You often feel cold when others don't",
          thyroidSign: true,
        },
        {
          id: "hair-skin",
          label: "Thinning hair on your head, or very dry skin",
          reason: "You have thinning hair or very dry skin",
          thyroidSign: true,
        },
        { id: "none", label: "None of these", exclusive: true },
      ],
    },
    {
      id: "family",
      prompt: "Do any close family members have these conditions?",
      hint: "Parents, brothers, or sisters. Choose all that apply.",
      kind: "multiple",
      options: [
        {
          id: "diabetes",
          label: "Type 2 diabetes",
          scores: { "insulin-resistant": 2 },
          reason: "Type 2 diabetes runs in your family",
        },
        {
          id: "thyroid",
          label: "A thyroid condition",
          reason: "A thyroid condition runs in your family",
          thyroidSign: true,
        },
        {
          id: "none",
          label: "None of these, or I'm not sure",
          exclusive: true,
        },
      ],
    },
    {
      id: "blood-tests",
      prompt: "Have blood tests ever shown any of these?",
      hint: "Choose all that apply. It's fine if you haven't been tested.",
      kind: "multiple",
      options: [
        {
          id: "insulin",
          label: "High fasting insulin, blood sugar, or HbA1c",
          scores: { "insulin-resistant": 4 },
          reason: "Tests showed high insulin or blood sugar",
        },
        {
          id: "dhea-s",
          label: "High DHEA-S",
          scores: { adrenal: 4 },
          reason: "Tests showed high DHEA-S",
        },
        {
          id: "crp",
          label: "High CRP or other inflammation markers",
          scores: { inflammatory: 4 },
          reason: "Tests showed raised inflammation markers",
        },
        {
          id: "thyroid",
          label: "Abnormal thyroid results, such as TSH",
          reason: "Tests showed abnormal thyroid results",
          thyroidSign: true,
        },
        {
          id: "unknown",
          label: "None of these, or I don't know",
          exclusive: true,
        },
      ],
    },
  ],
};
