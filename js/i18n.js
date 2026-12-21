// Complete Bilingual Dictionary (Persian & English)

export const I18N = {
  fa: {
    appTitle: 'ماجراجویی بلوپ',
    mapBtn: 'مراحل',
    hintBtn: 'راهنما',
    introBubble: 'سلام! من «بلوپ» هستم! آماده‌ای ۱۰ تا قفل فکری رو بشکنی تا به سورپرایز بزرگ برسی؟',
    heroTitle: '۱۰ مرحله معمای فکری تا جعبه اسرارآمیز!',
    heroSubtitle: 'هر مرحله یک مکانیک کاملاً متفاوت دارد: از سرسره‌های یخی و لیزر و آینه، تا مدار نئونی، معمای فریبنده، رمزگشایی کارآگاهی و رقص دوگانه!',
    chip1: '🧩 ۱۰ بازی فکری متنوع',
    chip2: '🟢 کاراکتر تعاملی بلوپ',
    chip3: '🎁 سورپرایز ویژه در پایان',
    startBtn: 'شروع ماجراجویی!',
    continueBtn: 'ادامه از مرحله ',
    resetBtn: 'شروع مجدد',
    levelCleared: 'معما حل شد! آفرین! ✨',
    nextLevelBtn: 'مرحله بعدی',
    openSurpriseBtn: 'باز کردن سورپرایز بزرگ! 🎁',
    allClearedBadge: '🏆 هر ۱۰ مرحله فکری با موفقیت فتح شد!',
    bdaySubtitle: 'تولدت کلی مبارک رفیق باهوش و درجه‌یک! 🥳💜',
    candlePrompt: '🕯️ یک آرزو کن و روی شمع‌ها بزن (یا فوت کن!) تا خاموش بشن!',
    candlesOutMsg: '✨ آرزوت ثبت شد! تولدت مبارک Thuner عزیز! 🎉💖',
    bdayLetter: 'تو تمام ۱۰ چالش فکری رو مثل یک نابغه واقعی پشت سر گذاشتی! امیدوارم سال جدید زندگیت پر از لحظه‌های درخشان، موفقیت‌های بزرگ، خنده‌های از ته دل و ماجراجویی‌های هیجان‌انگیز باشه. همیشه همین‌قدر خاص، خفن و پرانرژی بمون! 🌟🎂',
    playSongBtn: 'پخش ملودی تولد و آتش‌بازی!',
    micBlowBtn: 'فوت کردن با میکروفون',
    micListening: '🌬️ الان توی میکروفون فوت کن...',
    micDenied: 'میکروفون در دسترس نیست؛ روی شمع‌ها کلیک کن!',
    replayLevelsBtn: 'مرور مراحل',
    hintModalTitle: '💡 راهنمای بلوپ',
    showSolutionBtn: 'نمایش راه‌حل کامل',
    gotItBtn: 'فهمیدم!',
    mapModalTitle: '🗺️ نقشه ۱۰ مرحله',
    mapModalSub: 'مراحل بازشده را می‌توانی دوباره بازی کنی؛ جایزه نهایی بعد از فتح هر ۱۰ مرحله باز می‌شود!',
    resetAllBtn: 'ریست کل پیشرفت',
    closeBtn: 'بستن',
    levelOf: (n) => `مرحله ${n} از ۱۰`,
    movesCount: (n) => `حرکت: ${n}`,
    statsLine: (moves, secs) => `🎯 مجموع حرکت‌ها: ${moves}  |  ⏱️ زمان ماجراجویی: ${Math.floor(secs / 60)} دقیقه و ${secs % 60} ثانیه  |  🧠 رتبه: استاد معما`,
    finaleMapItem: '🎁 صفحه تبریک تولد Thuner',
    levels: [
      {
        category: 'مسیر و سرسره',
        title: '۱. سرسره کریستالی بلوپ',
        desc: 'بلوپ روی یخ‌های ستاره‌ای لیز می‌خورد و تا به مانع نخورد نمی‌ایستد! اول کلید طلایی 🔑 را بردار و بعد دقیقاً روی دروازه جادویی 🌀 توقف کن.',
        hint: 'برای گرفتن کلید لازم نیست رویش بایستی؛ کافی است از رویش رد شوی! اول پایین و راست برو تا به ردیف پایین برسی.',
        solution: 'ترتیب حرکت‌ها: پایین ← راست ← پایین ← راست ← بالا ← چپ (کلید را می‌گیری!) ← راست ← پایین ← چپ.',
        winMsg: 'سُر خوردن حرفه‌ای بود! دروازه اول باز شد!'
      },
      {
        category: 'منطق شبکه‌ای',
        title: '۲. صورت‌فلکی خاموش',
        desc: 'با لمس هر ستاره، خودش و ۴ همسایه بالا، پایین، چپ و راستش تغییر وضعیت می‌دهند. تمام ۱۶ ستاره را هم‌زمان روشن (🌟) کن!',
        hint: 'به ستاره‌های خاموش نگاه کن و سعی کن مرکز هر الگوی به‌اضافه (+) خاموش را لمس کنی.',
        solution: 'از حالت اولیه کافیست این ۵ خانه را لمس کنی (ردیف ۱ تا ۴ از بالا، ستون ۱ تا ۴ از چپ): (ردیف ۱، ستون ۲)، (ردیف ۲، ستون ۴)، (ردیف ۳، ستون ۱)، (ردیف ۳، ستون ۳) و (ردیف ۴، ستون ۲). روی خانه پیشنهادی چشمک‌زن هم می‌توانی دقت کنی!',
        winMsg: 'کل آسمان شب روشن شد!'
      },
      {
        category: 'مسیر یک‌طرفه',
        title: '۳. ابرهای ناپدیدشونده',
        desc: 'بلوپ را قدم‌به‌قدم روی ابرها ببر. هر ابری که از رویش رد شوی محو می‌شود (ابر صورتی ۲ لایه است و دو بار باید رویش بروی!). همه ابرها را تمام کن و در آخر روی پرچم 🏁 بایست.',
        hint: 'ابر صورتی (×۲) پل ارتباطی چپ و راست است! اول سمت چپ را کامل جارو کن، برای بار دوم برگرد روی ابر صورتی و بعد برو سمت راست.',
        solution: 'مسیر کامل از نقطه شروع: بالا ← چپ ← بالا ← بالا ← راست ← پایین ← پایین (بار دوم روی ابر صورتی!) ← راست ← بالا ← بالا ← راست ← پایین ← پایین ← راست ← بالا ← بالا ← بالا.',
        winMsg: 'تعادل بلوپ روی ابرها بی‌نظیر بود!'
      },
      {
        category: 'مهندسی مدار',
        title: '۴. مدار نئونی جشن',
        desc: 'با کلیک روی هر قطعه، آن را ۹۰ درجه بچرخان تا انرژی از هسته مرکزی ⚡ به تمام ۲۵ خانه برسد و هیچ سرِ بازی بدون اتصال نماند!',
        hint: 'از حاشیه‌ها و گوشه‌ها شروع کن: لوله‌های لبِ مرز نباید به بیرون صفحه اشاره کنند!',
        solution: 'ردیف بالا و ردیف‌های میانی همگی از ستون سوم (خط عمودی اصلی) منشعب می‌شوند. تمام سرهای تک‌شاخه (حباب‌ها) را به سمت داخل شبکه بچرخان تا هر ۲۵ خانه آبی و طلایی شوند.',
        winMsg: 'برق جشن با قدرت ۱۰۰٪ وصل شد!'
      },
      {
        category: 'خارج از چارچوب!',
        title: '۵. پل شکسته و معمای فریبنده!',
        desc: 'بلوپ می‌خواهد به کاپ‌کیک تولد 🧁 آن طرف دره برسد! همیشه جواب توی گزینه‌های واضح نیست... خلاقانه با اجزای صحنه تعامل کن!',
        hint: 'اهرم چوبی تله است! به آسمان و بادکنکِ بسته به تابلو نگاه کن... می‌شود چیزها را کشید (Drag)!',
        solution: '۱) ابر خاکستری آسمان را با ماوس یا انگشت بکش کنار تا ستاره باد طلایی بیدار شود. ۲) بادکنک صورتی کنار تابلو را بکش و رها کن روی خودِ بلوپ تا پرواز کند و از دره رد شود!',
        winMsg: 'آهااا! به این می‌گن تفکر خارج از چارچوب!'
      },
      {
        category: 'استراتژی کلاسیک',
        title: '۶. برج کیک چهارطبقه',
        desc: 'هر ۴ لایه کیک را از پایه سمت چپ به پایه طلایی سمت راست 👑 منتقل کن. در هر نوبت فقط بالاترین لایه حرکت می‌کند و لایه بزرگ‌تر نمی‌تواند روی لایه کوچک‌تر قرار بگیرد!',
        hint: 'برای انتقال ۴ لایه به پایه سوم، اول باید ۳ لایه بالایی را روی پایه وسط جمع کنی (حداقل ۱۵ حرکت).',
        solution: 'روی یک پایه کلیک کن تا لایه بالایی بلند شود و بعد روی پایه مقصد بزن. ۳ لایه اول را در ۷ حرکت به ستون وسط ببر، لایه ۴ (بزرگ‌ترین) را بگذار روی ستون راست 👑، و دوباره ۳ لایه وسط را در ۷ حرکت بیاور روی آن!',
        winMsg: 'کیک چهارطبقه آماده سرو شد!'
      },
      {
        category: 'نور و بازتاب',
        title: '۷. آینه‌ها و منشور لیزری',
        desc: 'با کلیک روی آینه‌های آبی (/ و \\) زاویه آن‌ها را عوض کن تا پرتو لیزر از هر دو جواهر منشوری 💎 عبور کند و در پایان به گیرنده کریستالی بلوپ 🎯 بتابد!',
        hint: 'پرتو اول از جواهر بالا-چپ رد می‌شود؛ آینه اول در ردیف اول باید آن را به سمت پایین بفرستد (\\).',
        solution: 'وضعیت آینه‌های مسیر اصلی: (ردیف ۱ ستون ۴: \\) ← (ردیف ۴ ستون ۴: /) ← (ردیف ۴ ستون ۲: /) ← (ردیف ۶ ستون ۲: \\) ← (ردیف ۶ ستون ۶: /).',
        winMsg: 'دقت لیزری فوق‌العاده بود!'
      },
      {
        category: 'حافظه و موسیقی',
        title: '۸. ملودی گاوصندوق کهکشانی',
        desc: 'کریستال‌های موسیقایی یک ملودی جادویی می‌نوازند. به ترتیب نور و نت‌ها دقت کن و در ۳ راند متوالی (۳، ۴ و ۵ نت) دقیقاً همان ملودی را تکرار کن!',
        hint: 'اگر ترتیب نت‌ها یادت رفت، دکمه «پخش دوباره ملودی» را بزن و شماره یا نماد هر کریستال را به خاطر بسپار.',
        solution: 'کافیست چشمک زدن کریستال‌ها را دنبال کنی و به همان ترتیب رویشان کلیک کنی (۳ راند کوتاه).',
        winMsg: 'گوش موسیقایی و حافظه‌ات حرف نداره!'
      },
      {
        category: 'استنتاج کارآگاهی',
        title: '۹. گاوصندوق رمزدار کارآگاه',
        desc: 'با استفاده از ۵ سرنخ منطقی روی کتیبه، رمز ۴ رقمی یکتا را پیدا کن! بعد از هر بار امتحان کردن هم سیستم بهت می‌گوید چند رقم سر جای درست است.',
        hint: 'از سرنخ چهارم (5084) شروع کن: هیچ‌کدام از ارقام ۵، ۰، ۸ و ۴ در رمز نیستند! پس در سرنخ اول (7046) یا ۷ سر جای درست است یا ۶.',
        solution: 'با حذف ۵،۰،۸،۴: از سرنخ دوم (5713) می‌فهمیم ۷ نمی‌تواند رقم اول باشد چون جای هر دو اشتباه است؛ اما صبر کن! اگر ۷ رقم اول باشد در ۵۷۱۳ جای دوم است (پس جایش اشتباه است = درست!). با ادامه استنتاج، رمز دقیق و یکتا «7392» است!',
        winMsg: 'شرلوک هولمز هم به این سرعت بازش نمی‌کرد!'
      },
      {
        category: 'چالش نهایی!',
        title: '۱۰. رقص دوگانه: بلوپ و اسپارک',
        desc: 'مرحله آخر! با هر دکمه جهت، هم «بلوپ» (صورتی) و هم «اسپارک» (آبی) هم‌زمان حرکت می‌کنند! از دیوارها برای تنظیم فاصله‌شان کمک بگیر تا هر دو هم‌زمان روی خانه‌های ستاره‌دار هم‌رنگ خودشان بایستند!',
        hint: 'چون مانع‌ها نامتقارن هستند، وقتی یکی به دیوار تکیه دهد دیگری حرکت می‌کند و فاصله‌شان عوض می‌شود! بلوپ باید برود پایین-راست و اسپارک پایین-چپ.',
        solution: 'از حالت شروع (Reset) این ۱۵ جهت را بزن: پایین، پایین، پایین، چپ، چپ، بالا، پایین، چپ، چپ، پایین، راست، راست، راست، پایین، راست!',
        winMsg: 'فوق‌العاده بود! قفل نهایی تولد باز شد!! 🎉'
      }
    ]
  },
  en: {
    appTitle: "Bloop's Quest",
    mapBtn: 'Levels',
    hintBtn: 'Hint',
    introBubble: "Hi! I'm Bloop! Ready to crack 10 brain-teasing locks to unlock a grand birthday surprise?",
    heroTitle: '10 Brain-Teaser Quests to the Mystery Box!',
    heroSubtitle: 'Every stage brings a unique puzzle mechanic: ice sliding, quantum stars, crumbling clouds, neon circuits, lateral thinking, laser optics, detective ciphers, and twin-orb sync!',
    chip1: '🧩 10 Unique Brain Games',
    chip2: '🟢 Cute Interactive Bloop',
    chip3: '🎁 Grand Finale Surprise',
    startBtn: 'Start Adventure!',
    continueBtn: 'Continue Level ',
    resetBtn: 'Reset',
    levelCleared: 'Puzzle Solved! Awesome! ✨',
    nextLevelBtn: 'Next Level',
    openSurpriseBtn: 'Open Grand Surprise! 🎁',
    allClearedBadge: '🏆 All 10 Brain-Teaser Quests Conquered!',
    bdaySubtitle: 'Wishing the smartest & coolest friend an unforgettable birthday! 🥳💜',
    candlePrompt: '🕯️ Make a wish and tap (or blow!) the candles to blow them out!',
    candlesOutMsg: '✨ Wish locked in! Happy Birthday, Thuner! 🎉💖',
    bdayLetter: 'You conquered every single puzzle like a true mastermind! May your new year ahead shine bright with epic wins, unforgettable adventures, endless laughter, and pure joy. Stay awesome, brilliant, and unstoppable! 🌟🎂',
    playSongBtn: 'Play Birthday Melody & Fireworks!',
    micBlowBtn: 'Blow with Microphone',
    micListening: '🌬️ Blow into your mic now...',
    micDenied: 'Mic unavailable — tap the candles to blow them out!',
    replayLevelsBtn: 'Replay Levels',
    hintModalTitle: "💡 Bloop's Hint",
    showSolutionBtn: 'Reveal Full Solution',
    gotItBtn: 'Got it!',
    mapModalTitle: '🗺️ 10-Quest Map',
    mapModalSub: 'Replay any unlocked puzzle anytime. Conquer all 10 to unlock the grand finale!',
    resetAllBtn: 'Reset All Progress',
    closeBtn: 'Close',
    levelOf: (n) => `Level ${n} of 10`,
    movesCount: (n) => `Moves: ${n}`,
    statsLine: (moves, secs) => `🎯 Total Moves: ${moves}  |  ⏱️ Quest Time: ${Math.floor(secs / 60)}m ${secs % 60}s  |  🧠 Rank: Puzzle Grandmaster`,
    finaleMapItem: '🎁 Happy Birthday Thuner Finale',
    levels: [
      {
        category: 'Path & Momentum',
        title: "1. Bloop's Crystal Ice Slide",
        desc: "Bloop slides on frictionless ice until hitting a bumper! Grab the Golden Key 🔑 first, then land squarely on the Magic Portal 🌀.",
        hint: 'You collect the key simply by sliding across it! Slide Down and Right first to reach the bottom corridor.',
        solution: 'Exact moves: Down → Right → Down → Right → Up → Left (grabs key!) → Right → Down → Left.',
        winMsg: 'Smooth sliding! First lock shattered!'
      },
      {
        category: 'Grid Logic',
        title: '2. Sleeping Constellation',
        desc: 'Tapping any star toggles itself plus its 4 orthogonal neighbors. Light up all 16 stars (🌟) at the same time!',
        hint: 'Look for plus-shaped (+) clusters of dark tiles and tap their centers.',
        solution: 'From a fresh Reset, tap these 5 cells (row 1-4 top-to-bottom, col 1-4 left-to-right): (R1,C2), (R2,C4), (R3,C1), (R3,C3), and (R4,C2).',
        winMsg: 'The entire constellation is glowing!'
      },
      {
        category: 'Hamiltonian Walk',
        title: '3. Vanishing Sky Clouds',
        desc: 'Step across every floating cloud! Clouds poof away when you leave them (the pink 2× cloud holds you twice!). Clear all clouds and finish on the Flag 🏁.',
        hint: 'The pink 2× cloud bridges the left loop and right side! Clear the left loop first, step onto the pink cloud a second time, then sweep right.',
        solution: 'From Reset: Up → Left → Up → Up → Right → Down → Down (2nd visit!) → Right → Up → Up → Right → Down → Down → Right → Up → Up → Up.',
        winMsg: 'Sky-walking master!'
      },
      {
        category: 'Circuit Routing',
        title: '4. Neon Party Conduit',
        desc: 'Tap tiles to rotate them 90° until power flows from the Energy Core ⚡ to all 25 tiles with zero disconnected nodes!',
        hint: 'Start from borders and corners: edge pipes can never point outside the grid!',
        solution: 'Column 3 forms the central vertical spine feeding horizontal branches on every row. Point all outer end-bulbs inward toward the spine.',
        winMsg: '100% power restored to the party grid!'
      },
      {
        category: 'Lateral Thinking',
        title: '5. Broken Bridge Trick!',
        desc: 'Bloop wants the Birthday Cupcake 🧁 across the chasm! Obvious switches might be traps... interact creatively with the whole scene!',
        hint: 'The lever is a decoy! Look up at the sky cloud and the balloon tied by the signpost—try dragging objects!',
        solution: '1) Drag the gray cloud away in the sky to wake the Golden Breeze Star. 2) Drag the pink balloon onto Bloop so Bloop floats across the gap!',
        winMsg: 'Aha!! Pure out-of-the-box genius!'
      },
      {
        category: 'Classic Strategy',
        title: '6. Four-Tier Cake Tower',
        desc: 'Move all 4 frosted cake tiers to the Golden Crown Stand 👑 on the right. Move one top tier at a time, and never stack a wider tier onto a smaller one!',
        hint: 'To move 4 tiers to the right stand, first assemble the top 3 tiers onto the middle stand (15 moves optimal).',
        solution: 'Move the top 3 tiers to the middle stand in 7 moves, place Tier 4 onto the right 👑 stand, then move the 3 tiers from middle onto Tier 4 in 7 moves!',
        winMsg: 'The royal 4-tier birthday cake is stacked!'
      },
      {
        category: 'Laser Optics',
        title: '7. Prism Laser & Mirrors',
        desc: 'Tap the cyan mirrors (/ and \\) to angle the laser beam so it passes through BOTH Prism Gems 💎 before hitting Bloop’s Crystal Target 🎯!',
        hint: 'After passing the top-left gem, the mirror at Row 1 Col 4 should bounce the beam downward (\\).',
        solution: 'Active mirror angles: (R1,C4: \\) → (R4,C4: /) → (R4,C2: /) → (R6,C2: \\) → (R6,C6: /).',
        winMsg: 'Precision optics unlocked!'
      },
      {
        category: 'Audio & Memory',
        title: '8. Harmonic Memory Vault',
        desc: 'Watch and listen to the musical crystal runes, then play back the exact melody across 3 escalating rounds (3, 4, and 5 notes)!',
        hint: 'Use the "Replay Melody" button anytime to re-watch the sequence of glowing crystal symbols.',
        solution: 'Follow the flashing runes in order for 3 short rounds to open the musical lock.',
        winMsg: 'Pitch-perfect memory!'
      },
      {
        category: 'Pure Deduction',
        title: '9. Detective Cipher Safe',
        desc: 'Deduce the unique 4-digit secret code from the 5 logic clues on the scroll! Every test attempt also gives live bull/cow feedback.',
        hint: 'Start with Clue 4 (5084): NONE of 5, 0, 8, or 4 are in the code! That immediately narrows Clue 1 (7046) to either 7 or 6.',
        solution: 'Eliminating 5,0,8,4 proves 7 is in position 1 (from 7046 & 5713), 3 is in position 2 (from 5713 & 1326), 9 is in position 3 (from 8294), and 2 is in position 4. The unique code is 7392!',
        winMsg: 'Sherlock-level deduction!'
      },
      {
        category: 'Final Boss!',
        title: '10. Twin Sync: Bloop & Spark',
        desc: 'Final lock! Every directional input moves BOTH Bloop (pink) and Spark (cyan) simultaneously! Use walls to adjust their offset and land both on their matching star switches on the same turn!',
        hint: 'Walls block one orb while the other keeps moving! Bloop needs to reach bottom-right while Spark reaches bottom-left.',
        solution: 'From a fresh Reset, press these 15 moves: Down, Down, Down, Left, Left, Up, Down, Left, Left, Down, Right, Right, Right, Down, Right!',
        winMsg: 'INCREDIBLE! The Grand Birthday Vault is open!! 🎉'
      }
    ]
  }
};
