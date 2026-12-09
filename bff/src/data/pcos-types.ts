import type { PcosType } from "../types.ts";

/**
 * PCOS type content served by the API. Presentation (colors, styling) lives
 * in the Next.js app, not here.
 */
export const PCOS_TYPES: PcosType[] = [
  {
    id: "insulin-resistant",
    name: "Insulin-resistant",
    tagline: "Blood sugar is the main driver",
    summary:
      "The most common pattern. Higher insulin nudges the ovaries to make more androgens, which can disrupt ovulation.",
    overview: [
      "Insulin moves sugar from your blood into your cells. With insulin resistance, your cells respond to it less well, so your body makes more insulin to compensate.",
      "High insulin signals the ovaries to make more testosterone and other androgens. These can interfere with ovulation and cause irregular periods, acne, and unwanted hair growth. It's the most common PCOS pattern, and it happens at any body size.",
    ],
    signs: [
      "Sugar or carb cravings",
      "Weight gain around the middle",
      "Energy dips after meals",
      "Darker, velvety skin on the neck or underarms",
      "Skin tags",
      "Family history of type 2 diabetes",
    ],
    plan: {
      food: {
        intro:
          "The goal is steadier blood sugar, so your body needs less insulin. You don't need to cut out carbs, just change how you eat them.",
        items: [
          {
            title: "Build each meal around protein and fiber",
            detail:
              "Include a palm-sized portion of protein (eggs, fish, chicken, tofu, beans) and plenty of vegetables. Both slow digestion and soften blood sugar spikes.",
          },
          {
            title: "Pair carbs with protein or healthy fat",
            detail:
              "Have an apple with nut butter rather than on its own, or rice with salmon and greens. Eating vegetables and protein before starchy foods can also help.",
          },
          {
            title: "Swap sugary drinks for water or unsweetened tea",
            detail:
              "Sweet drinks raise blood sugar quickly without filling you up. Sparkling water, herbal tea, or water with citrus are easy swaps.",
          },
          {
            title: "Choose slow-digesting carbs",
            detail:
              "Oats, quinoa, lentils, and whole-grain bread raise blood sugar more gently than white bread, pastries, and sugary cereals.",
          },
        ],
      },
      movement: {
        intro:
          "Muscle is one of the biggest users of blood sugar. Building it, and using it after meals, improves how your body responds to insulin.",
        items: [
          {
            title: "Strength training 2–3 times a week",
            detail:
              "Squats, lunges, push-ups, rows, or weights. Working large muscle groups improves how your body handles glucose.",
          },
          {
            title: "A 10-minute walk after your biggest meals",
            detail:
              "Even a short walk after eating helps your muscles pull sugar out of your blood.",
          },
          {
            title: "Short, optional interval sessions if you enjoy them",
            detail:
              "Brief bursts of harder effort, such as 30 seconds fast and 90 seconds easy, can add benefit. Skip them if they leave you drained.",
          },
          {
            title: "Break up long stretches of sitting",
            detail: "Stand up or move for a few minutes every hour.",
          },
        ],
      },
      lifestyle: {
        intro:
          "Sleep, stress, and routine all affect insulin. Small, consistent habits add up.",
        items: [
          {
            title: "Keep meal times fairly consistent",
            detail:
              "Regular meals help avoid big swings in hunger and blood sugar that drive cravings.",
          },
          {
            title: "Aim for 7–9 hours of sleep",
            detail:
              "Even a few short nights can make your body less responsive to insulin.",
          },
          {
            title: "Notice how meals make you feel",
            detail:
              "Check in on your energy and cravings 1–2 hours after eating to learn which combinations work for you.",
          },
        ],
      },
    },
    sampleDay: [
      {
        meal: "Breakfast",
        idea: "Greek yogurt with berries, chia seeds, and walnuts",
      },
      {
        meal: "Lunch",
        idea: "Big salad with chickpeas, chicken or tofu, olive oil dressing, and whole-grain bread",
      },
      { meal: "Snack", idea: "Apple slices with peanut butter" },
      {
        meal: "Dinner",
        idea: "Salmon, roasted vegetables, and a small portion of quinoa",
      },
    ],
    askYourDoctor: [
      "Fasting glucose and insulin",
      "HbA1c, your average blood sugar over about 3 months",
      "An oral glucose tolerance test",
      "Whether medication such as metformin, or supplements like inositol, could help",
    ],
  },
  {
    id: "adrenal",
    name: "Adrenal",
    tagline: "Stress response is the main driver",
    summary:
      "Linked to the stress response, with higher DHEA-S from the adrenal glands rather than the ovaries. Insulin is often normal.",
    overview: [
      "In adrenal PCOS, the extra androgens come mainly from the adrenal glands, which also run your stress response. Blood tests typically show higher DHEA-S, while testosterone and insulin may be normal.",
      "This pattern is thought to reflect an over-reactive stress response. The focus is on calming that response and supporting steady energy, not pushing harder.",
    ],
    signs: [
      "Feeling wired but tired",
      "Strong reactions to stress",
      "Normal blood sugar test results",
      "Trouble falling or staying asleep",
      "Anxiety or feeling on edge",
      "High DHEA-S on blood tests",
    ],
    plan: {
      food: {
        intro:
          "Long gaps without food and blood sugar dips are stressors too. Regular, balanced meals help your body feel safe.",
        items: [
          {
            title: "Eat regular meals and avoid long gaps",
            detail:
              "Eat within an hour or two of waking, then every 3–5 hours. Skipping meals can raise stress hormones.",
          },
          {
            title:
              "Add magnesium-rich foods like leafy greens and pumpkin seeds",
            detail:
              "Magnesium supports your nervous system and sleep. Almonds, black beans, avocado, and dark chocolate are other good sources.",
          },
          {
            title: "Keep caffeine moderate, and finish it before noon",
            detail:
              "Caffeine stimulates the stress response and can disrupt sleep. Try half-caf, or swap your second cup for tea.",
          },
          {
            title: "Include some carbs at dinner",
            detail:
              "A serving of rice, potatoes, or oats in the evening helps some people wind down and sleep.",
          },
        ],
      },
      movement: {
        intro:
          "Exercise is a healthy stressor, but too much intensity adds to an overloaded system. Aim to finish workouts feeling energized, not depleted.",
        items: [
          {
            title: "Favor walking, yoga, and Pilates",
            detail:
              "These build strength and fitness while helping your nervous system settle.",
          },
          {
            title: "Keep intense workouts short and spaced out",
            detail:
              "If you love running or HIIT, keep sessions under 30 minutes and leave a day or two between them.",
          },
          {
            title: "Take rest days without guilt",
            detail:
              "Your body adapts during recovery. If you're exhausted, a gentle walk or full rest is the better choice.",
          },
          {
            title: "Get outside in daylight",
            detail:
              "Morning light and time in nature can lower stress and support your sleep-wake rhythm.",
          },
        ],
      },
      lifestyle: {
        intro:
          "Your biggest lever is how your body handles stress. Small daily practices work better than occasional big resets.",
        items: [
          {
            title: "Build in daily downtime, even 10 minutes",
            detail:
              "Time without screens or demands, like reading, a bath, or sitting outside, helps your body switch out of fight-or-flight.",
          },
          {
            title: "Keep a steady sleep and wake time",
            detail:
              "A consistent schedule, even on weekends, supports a healthy daily cortisol rhythm.",
          },
          {
            title: "Try breathwork or journaling to wind down",
            detail:
              "Slow breathing with a longer exhale than inhale can calm your nervous system within minutes.",
          },
        ],
      },
    },
    sampleDay: [
      {
        meal: "Breakfast",
        idea: "Scrambled eggs with spinach and whole-grain toast",
      },
      {
        meal: "Lunch",
        idea: "Lentil soup with a side salad and pumpkin seeds",
      },
      {
        meal: "Snack",
        idea: "Almonds and a couple of squares of dark chocolate",
      },
      {
        meal: "Dinner",
        idea: "Chicken or tofu stir-fry with vegetables and rice",
      },
    ],
    askYourDoctor: [
      "DHEA-S level",
      "Testosterone and other androgens",
      "Ruling out other adrenal conditions, such as non-classic congenital adrenal hyperplasia",
      "Thyroid function (TSH)",
    ],
  },
  {
    id: "inflammatory",
    name: "Inflammatory",
    tagline: "Chronic inflammation is the main driver",
    summary:
      "Ongoing low-grade inflammation can stimulate androgen production and affect ovulation.",
    overview: [
      "Inflammation is your immune system's normal response to injury or infection. When it stays switched on at a low level, it can push the ovaries to make more androgens and interfere with ovulation.",
      "Triggers vary from person to person, and can include certain foods, gut issues, poor sleep, and stress. The focus is on reducing your triggers and eating in a way that calms your immune system.",
    ],
    signs: [
      "Fatigue or frequent headaches",
      "Skin issues like eczema",
      "Joint aches or digestive upset",
      "Bloating",
      "Raised inflammation markers, such as CRP, on blood tests",
    ],
    plan: {
      food: {
        intro:
          "An anti-inflammatory way of eating, similar to the Mediterranean diet, is well studied and flexible.",
        items: [
          {
            title: "Eat omega-3s: oily fish, walnuts, flax",
            detail:
              "Aim for oily fish such as salmon, sardines, or mackerel twice a week, or plant sources like ground flax, chia, and walnuts.",
          },
          {
            title: "Fill half your plate with colorful vegetables",
            detail:
              "Different colors provide different antioxidants. Variety matters more than any single superfood.",
          },
          {
            title: "Cut back on ultra-processed foods",
            detail:
              "Packaged snacks, processed meat, and fried foods are linked with higher inflammation. Cook from simple ingredients when you can.",
          },
          {
            title: "Cook with olive oil, herbs, and spices",
            detail:
              "Extra-virgin olive oil, turmeric, ginger, and garlic add flavor along with anti-inflammatory compounds.",
          },
        ],
      },
      movement: {
        intro:
          "Regular, moderate exercise lowers inflammation over time. Very hard or long sessions without recovery can raise it temporarily.",
        items: [
          {
            title: "Moderate cardio like swimming, cycling, or brisk walks",
            detail:
              "Aim for about 150 minutes a week, spread across most days.",
          },
          {
            title: "Gentle strength training",
            detail:
              "Two sessions a week with bodyweight, bands, or light weights. Build up gradually.",
          },
          {
            title: "Schedule recovery days",
            detail:
              "Stretching, mobility work, or an easy walk help you recover, especially if your joints ache.",
          },
        ],
      },
      lifestyle: {
        intro:
          "Inflammation responds to the whole picture: your gut, sleep, alcohol, and stress.",
        items: [
          {
            title: "Notice which foods trigger symptoms",
            detail:
              "A simple food and symptom diary can reveal patterns. Some people find dairy or gluten makes symptoms worse. Talk to a dietitian before cutting out whole food groups.",
          },
          {
            title: "Limit alcohol",
            detail:
              "Alcohol can irritate your gut and increase inflammation. Keep most days of the week alcohol-free.",
          },
          {
            title: "Prioritize sleep to support recovery",
            detail:
              "Short sleep raises inflammation markers. Aim for 7–9 hours.",
          },
          {
            title: "Look after your gut",
            detail:
              "Fermented foods like yogurt, kefir, and kimchi, plus plenty of fiber, feed healthy gut bacteria.",
          },
        ],
      },
    },
    sampleDay: [
      {
        meal: "Breakfast",
        idea: "Oats with ground flax, walnuts, and blueberries",
      },
      {
        meal: "Lunch",
        idea: "Quinoa bowl with roasted vegetables, chickpeas, and tahini dressing",
      },
      { meal: "Snack", idea: "Carrot sticks and hummus" },
      {
        meal: "Dinner",
        idea: "Baked salmon or sardines with greens sautéed in olive oil and garlic",
      },
    ],
    askYourDoctor: [
      "C-reactive protein (CRP)",
      "Vitamin D level",
      "Full blood count and iron levels",
      "Checks for food intolerances or gut conditions if digestive symptoms continue",
    ],
  },
  {
    id: "post-pill",
    name: "Post-pill",
    tagline: "Coming off hormonal birth control",
    summary:
      "Symptoms that appear after stopping the pill, as your body restarts its own cycle. Often temporary.",
    overview: [
      "Hormonal birth control pauses ovulation. After you stop, it can take some months for your brain and ovaries to restart a regular cycle. Some people also get a temporary rise in androgens, with acne and irregular periods.",
      "Post-pill symptoms often settle on their own. If they don't, or your cycles were irregular before you started the pill, another PCOS driver may be involved, so it's worth checking with your doctor.",
    ],
    signs: [
      "Regular cycles before starting the pill",
      "Irregular or missing periods since stopping",
      "Acne flare after stopping",
      "Oily skin or hair shedding after stopping",
    ],
    plan: {
      food: {
        intro:
          "Your body needs enough fuel and nutrients to restart ovulation. This is a time to nourish, not restrict.",
        items: [
          {
            title: "Eat zinc-rich foods: pumpkin seeds, legumes, seafood",
            detail:
              "Zinc supports ovulation and skin health, and levels can be lower after taking the pill.",
          },
          {
            title: "Get enough protein and healthy fats",
            detail:
              "Your body uses these to make hormones. Include eggs, fish, meat or tofu, nuts, olive oil, and avocado.",
          },
          {
            title: "Avoid undereating while your cycle resets",
            detail:
              "Eating too little can hold back ovulation. Have three meals a day, with snacks as needed.",
          },
          {
            title: "Include foods rich in B vitamins",
            detail:
              "Leafy greens, eggs, legumes, and whole grains provide B vitamins, which the pill can lower.",
          },
        ],
      },
      movement: {
        intro:
          "Consistency matters more than intensity. Hard training combined with too little food can delay your cycle's return.",
        items: [
          {
            title: "Keep a consistent, moderate routine",
            detail:
              "Three to five sessions a week of activity you enjoy is plenty.",
          },
          {
            title: "Mix strength training and cardio",
            detail:
              "Strength work supports your metabolism, and moderate cardio supports your heart and mood.",
          },
          {
            title: "Avoid extreme workouts or calorie burning",
            detail:
              "If your period hasn't returned, cut back on long endurance sessions and make sure you're eating enough to match your training.",
          },
        ],
      },
      lifestyle: {
        intro: "Give your body time, and gather information along the way.",
        items: [
          {
            title: "Track your cycle to see it return",
            detail:
              "Log your period dates and signs of ovulation, such as changes in cervical mucus. This helps you and your doctor.",
          },
          {
            title: "Give your body a few months to adjust",
            detail:
              "Many people's cycles settle within a few months. Skin and hair changes can take a little longer.",
          },
          {
            title: "See your doctor if periods don't return within 3–6 months",
            detail:
              "Go sooner if you're trying to get pregnant or have other symptoms.",
          },
        ],
      },
    },
    sampleDay: [
      {
        meal: "Breakfast",
        idea: "Eggs with avocado on whole-grain toast",
      },
      {
        meal: "Lunch",
        idea: "Black bean and vegetable burrito bowl with rice",
      },
      { meal: "Snack", idea: "Pumpkin seeds and a piece of fruit" },
      { meal: "Dinner", idea: "Beef or lentil chili with a side of greens" },
    ],
    askYourDoctor: [
      "Ruling out pregnancy, thyroid issues, and high prolactin if your period hasn't returned",
      "LH, FSH, and testosterone levels",
      "Whether you need a pelvic ultrasound",
      "How long to wait before investigating further",
    ],
  },
];
