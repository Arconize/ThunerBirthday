// Grounded, Sharp, Zero-Fluff Copy & Dossier Text (Persian & English)

export const I18N = {
  fa: {
    appTitle: 'پروتکل تانر',
    bootPrompt: 'برای شروع بارگذاری و پخش موزیک اینترو کلیک کن',
    bootInitBtn: 'راه‌اندازی سیستم',
    bootSkipBtn: 'رد کردن',
    mapBtn: 'پرونده‌ها',
    hintBtn: 'سرنخ',
    heroTitle: 'ده قفل تحلیلی. یک پرونده نهایی.',
    heroSubtitle: 'اینجا خبری از معماهای ساده و شانسی نیست. پیش رویت ده مرحله جدی قرار دارد: چهار پرونده جنایی و رمزنگاری که فقط با استنتاج دقیق حل می‌شوند، و شش سیستم فضایی، نوری و مکانیکی که باید منطقشان را بشکافی.',
    chip1: 'پرونده بازجویی و جرم‌شناسی',
    chip2: 'ناوبری هسته و توپولوژی مسیر',
    chip3: 'اپتیک دوپرتویی و جبر چرخ‌دنده‌ها',
    startBtn: 'ورود به مرحله اول',
    continueBtn: 'ادامه از مرحله ',
    resetBtn: 'بازنشانی',
    levelCleared: 'قفل مرحله باز شد',
    nextLevelBtn: 'مرحله بعدی',
    openSurpriseBtn: 'گشایش پرونده نهایی',
    allClearedBadge: 'ARCHIVE UNLOCKED // 10 OF 10 VERIFIED',
    bdaySubtitle: 'تولدت کلی مبارک تانر، امیدوارم همیشه شاد باشی.',
    candlePrompt: 'روی شعله‌های کریستالی بزن (یا از میکروفون فوت کن) تا خاموش شوند.',
    candlesOutMsg: 'هر پنج شعله خاموش شدند. تولدت مبارک تانر.',
    bdayLetter: 'رد کردن این ده مرحله کار هر کسی نبود. امیدوارم سال جدید زندگیت پر از اتفاق‌های خوب، مسیرهای تازه، آرامش و موفقیت‌های واقعی باشه. دمت گرم که هستی؛ تولدت مبارک تانر.',
    playSongBtn: 'پخش ملودی و شاردهای نوری',
    micBlowBtn: 'فوت با میکروفون',
    micListening: 'در حال شنیدن صدای فوت در میکروفون...',
    micDenied: 'دسترسی به میکروفون فعال نیست؛ مستقیم روی شعله‌ها کلیک کن.',
    replayLevelsBtn: 'آرشیو مراحل',
    hintModalTitle: 'سرنخ تحلیلی',
    showSolutionBtn: 'نمایش استنتاج کامل و جواب',
    gotItBtn: 'بستن',
    mapModalTitle: 'فهرست ده مرحله',
    mapModalSub: 'هر مرحله پس از باز شدن مرحله قبل فعال می‌شود. صفحه پایانی بعد از حل هر ده چالش باز خواهد شد.',
    resetAllBtn: 'پاک کردن کل حافظه پیشرفت',
    closeBtn: 'بستن',
    levelOf: (n) => `STAGE ${String(n).padStart(2, '0')} / 10`,
    movesCount: (n) => `اقدام: ${n}`,
    statsLine: (moves, secs) => `TOTAL ACTIONS: ${moves}   //   ELAPSED: ${Math.floor(secs / 60)}m ${secs % 60}s   //   CLEARANCE: LEVEL-10`,
    finaleMapItem: 'پرونده نهایی // THUNER',
    levels: [
      {
        category: 'تکانه و انحراف',
        title: '۰۱. شکستِ بردار (۹×۹)',
        desc: 'هسته تا برخورد به مانع متوقف نمی‌شود. تیغه‌های مورب (/ و \\) جهت حرکت را ۹۰ درجه می‌شکنند و عبور از کلید فاز (T) وضعیت دروازه‌های A و B را برعکس می‌کند. هر دو شارد داده را جمع کن و دقیقاً روی سوکت مرکزی (G) بایست.',
        hint: 'در شروع، دروازه B باز است. اگر اول به پایین سر بخوری، تیغه پایینی تو را به گوشه چپ پرتاب می‌کند و از آنجا می‌توانی به نیمه بالایی دسترسی پیدا کنی.',
        solution: 'مسیر ۱۹ حرکتی بهینه از حالت بازنشانی: پایین، بالا، راست، پایین، بالا، پایین، راست، بالا، پایین، چپ، چپ، بالا، بالا، راست، بالا، پایین، چپ، چپ، بالا.',
        winMsg: 'مسیر ۱۹ مرحله‌ای با محاسبه دقیق زاویه بازتاب باز شد.'
      },
      {
        category: 'پرونده کارآگاهی ۰۱',
        title: '۰۲. نفوذ به اتاق سرور',
        desc: 'ساعت ۲۳:۳۱ کلید رمزگشایی از «اتاق سرور» کپی شده است. چهار بخش ساختمان به ترتیب خطی (لابی ← راهرو ← آرشیو ← اتاق سرور) به هم وصل‌اند و طی کردن هر بخش حداقل ۸ دقیقه زمان می‌برد. سارق کارت یکی از افراد بی‌گناه را کلون کرده و دقیقاً در یکی از لاگ‌ها استفاده کرده است. همه افراد بی‌گناه راست می‌گویند و فقط سارق دروغ می‌گوید.',
        hint: 'به لاگ‌های «کیان» نگاه کن: فاصله زمانی بین حضور در اتاق سرور (۲۳:۳۱) و راهرو (۲۳:۳۵) فقط ۴ دقیقه است، در حالی که ۲ بخش فاصله دارند (حداقل ۱۶ دقیقه). پس کارت کیان کلون شده است. حالا بررسی کن در ساعت ۲۳:۳۱ چه کسانی از نظر فیزیکی می‌توانستند به اتاق سرور برسند و شهادت‌ها چطور یکی از آن‌ها را رد می‌کند.',
        solution: 'لاگ جعلی L6 (ساعت ۲۳:۳۱ با کارت کلون‌شده کیان) است. تارا به خاطر لاگ ۲۳:۳۶ در راهرو نمی‌توانسته ۲۳:۳۱ در سرور باشد. آرش و نیما هر دو حضور نیما در راهرو در ساعت ۲۳:۲۸ را تأیید می‌کنند. بنابراین تنها کسی که از ۲۳:۲۲ در آرشیو بوده و دروغ می‌گوید «السا» است. جواب: سارق = السا | صاحب کارت کلون‌شده = کیان | لاگ جعلی = L6.',
        winMsg: 'تناقض زمانی ۴ دقیقه‌ای و کارت کلون‌شده کاملاً اثبات شد.'
      },
      {
        category: 'ماتریس کوانتومی',
        title: '۰۳. شبکه قطبی ۵×۵',
        desc: 'گره‌های این شبکه دو رفتار متفاوت دارند: خانه‌های روی دو قطر اصلی (علامت ×) خودشان و ۴ همسایه قطری را تغییر می‌دهند، اما بقیه خانه‌ها (علامت +) خودشان و ۴ همسایه بالا، پایین، چپ و راست را معکوس می‌کنند. تمام ۲۵ گره را روشن کن.',
        hint: 'عملگرهای قطری (×) و متعامد (+) با هم جابه‌جا می‌شوند؛ ترتیب کلیک مهم نیست و هر خانه حداکثر یک بار نیاز به کلیک دارد.',
        solution: 'از حالت بازنشانی (Reset)، دقیقاً این ۱۰ خانه را بزن (ردیف ۱ تا ۵ از بالا، ستون ۱ تا ۵ از چپ): (۱،۱)، (۱،۳)، (۲،۴)، (۲،۵)، (۳،۱)، (۳،۳)، (۴،۲)، (۴،۵)، (۵،۲) و (۵،۵).',
        winMsg: 'ماتریس هیبریدی ۲۵ گره‌ای به حالت اشباع کامل رسید.'
      },
      {
        category: 'پرونده کارآگاهی ۰۲',
        title: '۰۴. میزِ طبقه دوازدهم',
        desc: 'پنج مهمان روی صندلی‌های ۱ تا ۵ (از چپ به راست) نشستند؛ هر کدام در ساعت متفاوتی رسیدند و نوشیدنی متفاوتی سفارش دادند. ساعت ۲۰:۳۵ ظرف آب از چپ به راست دست‌به‌دست شد. مسموم‌کننده کسی است که: ۱) تا ساعت ۲۰:۳۰ سر میز حاضر بوده، ۲) بلافاصله سمت چپِ «رها» نشسته، و ۳) اسپرسو سفارش نداده است. چیدمان کامل صندلی‌ها و هویت مجرم را مشخص کن.',
        hint: 'صندلی ۵ ساعت ۲۱:۰۰ رسیده و اسپرسو خورده؛ پس فرهاد (که ۲۰:۴۵ رسیده) نمی‌تواند صندلی ۵ باشد. چون فرهاد و بهرام در دو سر میز هستند، فرهاد صندلی ۱ و بهرام صندلی ۵ است.',
        solution: 'ترتیب صندلی ۱ تا ۵: صندلی ۱ = فرهاد (۲۰:۴۵، ماچا) | صندلی ۲ = مونا (۲۰:۰۰، تونیک) | صندلی ۳ = سایه (۲۰:۱۵، چای) | صندلی ۴ = رها (۲۰:۳۰، سودا) | صندلی ۵ = بهرام (۲۱:۰۰، اسپرسو). فردِ سمت چپ رها که قبل از ۲۰:۳۰ رسیده «سایه» است (ورود ۲۰:۱۵).',
        winMsg: 'چیدمان کامل میز و جدول زمانی بدون خطا بازسازی شد.'
      },
      {
        category: 'توپولوژی مسیر',
        title: '۰۵. شبکه فروپاشی و شکاف فضا',
        desc: 'هسته را طوری حرکت بده که ظرفیت تمام گره‌ها دقیقاً صفر شود و حرکت آخر روی سوکت هدف (G) تمام شود. خانه‌های ۲× و ۳× باید به همان تعداد عبور شوند. ورود به یکی از دو دریچه پرش (W) هسته را بلافاصله به دریچه جفتش منتقل می‌کند و از ظرفیت هر دو یک واحد کم می‌شود.',
        hint: 'گره مرکزی ۳× باید سه بار در طول مسیر لمس شود. ابتدا از پایین-چپ وارد شو، از طریق گره مرکزی به دریچه پرش بالا-راست (W) برو تا به پایین پرتاب شوی، سپس نیمه راست را کامل جارو کن و در نهایت سراغ گوشه بالا-چپ برو.',
        solution: 'مسیر ۲۸ حرکتی از حالت بازنشانی: بالا، بالا، راست، بالا، راست، بالا، بالا، راست (پرش!)، راست، بالا، چپ، راست، پایین، پایین، راست، بالا، بالا، چپ، بالا، بالا، چپ، پایین، پایین، چپ، بالا، چپ، بالا، راست.',
        winMsg: 'تمام ۲۸ گام شبکه و پرش کوانتومی بدون باقی‌مانده بسته شد.'
      },
      {
        category: 'فیزیک نور',
        title: '۰۶. تداخلِ دوپرتویی (۷×۷)',
        desc: 'دو لیزر عمود بر هم داریم: پرتو کوبالت (آبی تیره) و پرتو سیان (فیروزه‌ای). تیغه‌های خط‌چین (SP) پرتو را به دو شاخه تقسیم می‌کنند (عبور مستقیم + بازتاب). فیلتر [B] فقط کوبالت و فیلتر [C] فقط سیان را عبور می‌دهد. آینه‌ها را طوری بچرخان که گیرنده کوبالت، گیرنده سیان، و منشور همگرایی (که هم‌زمان هر دو رنگ را می‌خواهد) فعال شوند.',
        hint: 'پرتو کوبالت از چپ پس از دو آینه اول باید به مقسم بالا (ردیف ۱ ستون ۴) برسد تا یک شاخه‌اش به سمت راست و شاخه دیگر از فیلتر [B] به سمت پایین برود.',
        solution: 'زاویه ۱۱ آینه به ترتیب ردیف از بالا به پایین و چپ به راست: (ردیف ۱ ستون ۲: /) ، (ردیف ۱ ستون ۷: \\) ، (ردیف ۲ ستون ۳: /) ، (ردیف ۲ ستون ۶: \\) ، (ردیف ۳ ستون ۲: /) ، (ردیف ۴ ستون ۴: \\) ، (ردیف ۴ ستون ۶: \\) ، (ردیف ۵ ستون ۱: /) ، (ردیف ۵ ستون ۷: /) ، (ردیف ۷ ستون ۱: \\) ، (ردیف ۷ ستون ۶: /).',
        winMsg: 'هر دو طول موج در منشور همگرایی قفل شدند.'
      },
      {
        category: 'پرونده کارآگاهی ۰۳',
        title: '۰۷. رمزگشاییِ مخابره نیمه‌شب',
        desc: 'کلید دسترسی ۶ کاراکتری در قالب سه بخش دوبخشی (XX-YY-ZZ) قفل شده است. با تحلیل سه مدرک ضبط‌شده (شیفت تصاعدی حروف، لاگ بسته‌های فایروال هگزادسیمال، و گراف رله‌های شبکه)، هر سه قطعه کلید را استخراج کن.',
        hint: 'در مدرک اول، حروف به ترتیب +2، +4، +6، +8 شیفت خورده‌اند. در مدرک دوم، عملگر بین دو بایت ورودی فایروال XOR بیتی است. در مدرک سوم، هر مقداری که بر ۳ بخش‌پذیر باشد توسط سیستم امنیتی مسدود می‌شود.',
        solution: '۱) عبارت CTKF با شیفت معکوس (-2,-4,-6,-8) می‌شود APEX که کد سکتور آن B7 است. ۲) عملیات فایروال XOR است: F3 XOR A9 برابر 5A می‌شود. ۳) تنها مسیر ۳ پرشی بدون مضرب ۳ در گراف: R1(13) → R2(31) → R4(53) → R5(64) است. کد نهایی: B7-5A-64.',
        winMsg: 'هر سه لایه رمزنگاری شکسته شد و کلید مخابراتی تأیید گشت.'
      },
      {
        category: 'مکانیک تشدید',
        title: '۰۸. قفلِ پنج‌حلقه‌ای (پیمانه ۴)',
        desc: 'پنج حلقه کریستالی به هم کوپل شده‌اند؛ چرخاندن هر حلقه، علاوه بر خودش چند حلقه دیگر را هم ۹۰، ۱۸۰ یا ۲۷۰ درجه می‌چرخاند (با نگه داشتن نشانگر روی هر حلقه، اتصالاتش نمایش داده می‌شود). هر پنج شاخص را دقیقاً روی زاویه ۰ درجه (شمال) تراز کن.',
        hint: 'این سیستم در حساب پیمانه ۴ (۴ بار چرخش = حالت اول) دقیقاً یک جواب یکتا دارد. به حلقه‌ای که زاویه ۱۸۰ درجه روی حلقه اول یا چهارم اعمال می‌کند دقت کن.',
        solution: 'از حالت بازنشانی (Reset)، به ترتیب روی حلقه‌ها به این تعداد کلیک کن: حلقه I (۲ بار) ، حلقه II (۳ بار) ، حلقه III (۲ بار) ، حلقه IV (۱ بار) ، حلقه V (۳ بار). (ترتیب کلیک‌ها تأثیری در نتیجه نهایی ندارد).',
        winMsg: 'تشدید هر پنج حلقه روی صفر درجه قفل شد.'
      },
      {
        category: 'پرونده کارآگاهی ۰۴',
        title: '۰۹. معمای آسانسورِ باربری',
        desc: 'بین ساعت ۰۲:۰۰ تا ۰۳:۰۰ یک محفظه تیتانیومی ۱۵ کیلوگرمی از خزانه طبقه منفی دو (B2) خارج شده است. تنها راه ارتباطی بین همکف (G) و B2 آسانسور باربری است که مجموع وزن دقیق سرنشینان و بار را ثبت می‌کند. دقیقاً دو نفر در این سرقت همدست‌اند و دروغ می‌گویند، و دو نفر بی‌گناه کاملاً حقیقت را می‌گویند.',
        hint: 'کاوه (۸۲ کیلو) هم ساعت ۰۲:۱۰ از B2 بالا رفته (E1) و هم ساعت ۰۲:۵۱ دوباره از B2 بالا رفته (E5)؛ پس در تنها سفر رو به پایین (E2 با وزن ۱۵۷ کیلو) حتماً کاوه حضور داشته (۸۲ + ۷۵ = ۱۵۷، یعنی کاوه و مهران!). این فوراً دروغ مهران و سارا را فاش می‌کند.',
        solution: 'چون E2 مربوط به کاوه و مهران است، مهران به B2 آمده؛ پس مهران و سارا دو دروغگوی پرونده هستند و کاوه و نادر راست می‌گویند. بنابراین سفر E4 (۹۰ کیلو در ۰۲:۴۴) واقعاً نادرِ تنها بوده (نه مهران + محفظه ۱۵ کیلویی!) و نادر در سفر E3 نبوده است. پس وزن ۱۵۲ کیلویی سفر E3 (ساعت ۰۲:۳۶) تنها یک ترکیب ممکن دارد: سارا (۶۲) + مهران (۷۵) + محفظه (۱۵) = ۱۵۲ کیلوگرم!',
        winMsg: 'معادله وزن آسانسور و حلقه تردد کاوه، هر دو همدست را لو داد.'
      },
      {
        category: 'چالش نهایی',
        title: '۱۰. تقارنِ معکوس (۷×۷)',
        desc: 'قفل آخر. دو هسته آلفا (فیروزه‌ای) و امگا (کوبالت) هم‌زمان حرکت می‌کنند؛ محور عمودی‌شان یکسان است اما محور افقی امگا معکوس است (چپ برای آلفا = راست برای امگا). عبور هر هسته از کلید T وضعیت دروازه‌های ۱ و ۲ را جابه‌جا می‌کند. هر دو هسته را هم‌زمان روی سوکت‌های هم‌رنگشان در پایین صفحه قرار بده.',
        hint: 'از دیوارها برای برهم زدن تقارن فاصله افقی دو هسته استفاده کن. قبل از رساندن هسته‌ها به ردیف آخر، باید فاز دروازه‌ها را طوری تنظیم کنی که مسیر باز بماند.',
        solution: 'مسیر ۲۴ حرکتی بهینه از حالت بازنشانی (جهت‌ها بر اساس حرکت هسته فیروزه‌ای آلفا): راست، پایین، راست، راست، راست، چپ، چپ، چپ، پایین، پایین، پایین، راست، پایین، راست، راست، راست، راست، پایین، راست، پایین، پایین، پایین، پایین، چپ.',
        winMsg: 'همگام‌سازی نهایی کامل شد. دسترسی به آرشیو تانر باز است.'
      }
    ]
  },
  en: {
    appTitle: 'THUNER PROTOCOL',
    bootPrompt: 'Click to initialize system boot & intro audio',
    bootInitBtn: 'Initialize System',
    bootSkipBtn: 'Skip',
    mapBtn: 'Archive',
    hintBtn: 'Intel',
    heroTitle: 'Ten Analytical Locks. One Final Dossier.',
    heroSubtitle: 'No filler puzzles or lucky guesses. Ahead lie ten demanding challenges: four forensic & cryptographic investigations built on airtight deduction, paired with six spatial, optical, and algebraic systems.',
    chip1: 'Forensic & Alibi Investigations',
    chip2: 'Core Momentum & Warp Topology',
    chip3: 'Dual-Beam Optics & Mod-4 Gears',
    startBtn: 'Enter Stage 01',
    continueBtn: 'Resume Stage ',
    resetBtn: 'Reset',
    levelCleared: 'Lock Disengaged',
    nextLevelBtn: 'Next Stage',
    openSurpriseBtn: 'Unseal Final Archive',
    allClearedBadge: 'ARCHIVE UNLOCKED // 10 OF 10 VERIFIED',
    bdaySubtitle: 'Wish bests for you Thuner!',
    candlePrompt: 'Click the crystalline flames (or blow into your mic) to extinguish them.',
    candlesOutMsg: 'All five flames extinguished. Happy Birthday, Thuner.',
    bdayLetter: 'Clearing all ten of those stages takes serious focus. Wishing you a sharp, rewarding year ahead filled with great moments, solid wins, and peace of mind. Happy Birthday, Thuner.',
    playSongBtn: 'Play Synth Melody & Shards',
    micBlowBtn: 'Use Microphone',
    micListening: 'Listening for airflow on microphone...',
    micDenied: 'Microphone unavailable — tap the flames directly.',
    replayLevelsBtn: 'Stage Archive',
    hintModalTitle: 'Analytical Lead',
    showSolutionBtn: 'Reveal Full Deduction & Solution',
    gotItBtn: 'Close',
    mapModalTitle: '10-Stage Index',
    mapModalSub: 'Stages unlock sequentially. The final archive unseals once all ten challenges are verified.',
    resetAllBtn: 'Wipe All Progress',
    closeBtn: 'Close',
    levelOf: (n) => `STAGE ${String(n).padStart(2, '0')} / 10`,
    movesCount: (n) => `Actions: ${n}`,
    statsLine: (moves, secs) => `TOTAL ACTIONS: ${moves}   //   ELAPSED: ${Math.floor(secs / 60)}m ${secs % 60}s   //   CLEARANCE: LEVEL-10`,
    finaleMapItem: 'FINAL ARCHIVE // THUNER',
    levels: [
      {
        category: 'Vector Momentum',
        title: '01. Vector Refraction (9×9)',
        desc: 'The Core slides until hitting an obstacle. Angled blades (/ and \\) deflect momentum by 90°, while crossing Phase Switch (T) inverts Gates A and B. Collect both Data Shards and stop squarely on the Goal Socket (G).',
        hint: 'Gate B starts open. Sliding Down first hits the lower-left blade and kicks you into column 1, opening access to the upper corridors.',
        solution: 'Optimal 19-move sequence from Reset: D, U, R, D, U, D, R, U, D, L, L, U, U, R, U, D, L, L, U.',
        winMsg: '19-vector trajectory verified.'
      },
      {
        category: 'Forensic Case 01',
        title: '02. Server Room Breach',
        desc: 'At 23:31, the master key was copied inside the Server Room. Four sectors connect linearly (Lobby → Corridor → Archive → Server Room), requiring at least 8 minutes per sector transition. The culprit cloned one innocent person’s badge for a single forged swipe. Innocents tell 100% truth; only the culprit lies.',
        hint: 'Inspect Kian’s swipes: Server Room at 23:31 (L6) and Corridor at 23:35 (L7) are 4 minutes apart across 2 sectors (needs 16m). Kian’s badge was cloned for L6. Now check who could physically reach Server by 23:31 and check alibis.',
        solution: 'Forged log is L6 using Kian’s cloned badge. Tara swiped at Corridor at 23:36 (clearing her). Both Arash and Nima confirm Nima was in Corridor at 23:28. Only Elsa (in Archive at 23:22) could reach Server by 23:31, exposing her alibi as false. Verdict: Elsa | Kian | L6.',
        winMsg: '4-minute impossibility and cloned badge proven.'
      },
      {
        category: 'Quantum Lattice',
        title: '03. Polarity Matrix (5×5)',
        desc: 'Nodes on the two main diagonals (×) invert themselves and their 4 diagonal neighbors. All other nodes (+) invert themselves and their 4 orthogonal neighbors. Bring all 25 nodes online.',
        hint: 'All toggle operators commute mod 2—order does not matter, and no cell needs more than a single tap.',
        solution: 'From Reset, tap these 10 coordinates (Row, Col from 1 to 5): (1,1), (1,3), (2,4), (2,5), (3,1), (3,3), (4,2), (4,5), (5,2), and (5,5).',
        winMsg: '25-node hybrid matrix stabilized.'
      },
      {
        category: 'Forensic Case 02',
        title: '04. Floor 12 Table',
        desc: 'Five guests sat in Seats 1–5 (left to right), arriving at distinct times and ordering distinct drinks. At 20:35 a poisoned carafe passed left-to-right. The culprit: 1) was already seated by 20:30, 2) sat immediately left of Raha, and 3) did not order Espresso. Reconstruct all 5 seats and identify the culprit.',
        hint: 'Seat 5 arrived last (21:00) and ordered Espresso—so Farhad (arrived 20:45) cannot be Seat 5. Since Farhad and Bahram occupy the two ends, Farhad is Seat 1 and Bahram is Seat 5.',
        solution: 'Seats 1–5: 1 = Farhad (20:45, Matcha) | 2 = Mona (20:00, Tonic) | 3 = Sayeh (20:15, Tea) | 4 = Raha (20:30, Soda) | 5 = Bahram (21:00, Espresso). Culprit immediately left of Raha: Sayeh (arrived 20:15).',
        winMsg: 'Complete seating matrix and timeline verified.'
      },
      {
        category: 'Path Topology',
        title: '05. Collapse & Slip-Gate',
        desc: 'Deplete every node’s durability to zero and finish squarely on Goal (G). Multi-layer nodes (2×, 3×) require multiple passes. Stepping onto either Slip-Gate (W) immediately warps the Core to its paired gate, consuming 1 charge from both.',
        hint: 'The central 3× hub must be crossed three times. Sweep up to the top-right Slip-Gate first to warp bottom-left, clear the right flank, then finish the top-left corner.',
        solution: '28-step sequence from Reset: U, U, R, U, R, U, U, R (warps!), R, U, L, R, D, D, R, U, U, L, U, U, L, D, D, L, U, L, U, R.',
        winMsg: 'Full 28-step warp topology traversed.'
      },
      {
        category: 'Wave Optics',
        title: '06. Dual-Beam Interference (7×7)',
        desc: 'Route two perpendicular lasers: Cobalt (deep blue) and Cyan. Dashed Splitters (SP) pass half the beam straight and reflect half at 90°. Filter [B] passes only Cobalt; Filter [C] passes only Cyan. Power the Cobalt sensor, Cyan sensor, and White Convergence Prism (requires BOTH beams simultaneously).',
        hint: 'Send the Cobalt beam up to row 1 so the top splitter divides it toward column 7 and down through Filter [B].',
        solution: '11 mirror angles ordered top-to-bottom, left-to-right: (R1,C2: /), (R1,C7: \\), (R2,C3: /), (R2,C6: \\), (R3,C2: /), (R4,C4: \\), (R4,C6: \\), (R5,C1: /), (R5,C7: /), (R7,C1: \\), (R7,C6: /).',
        winMsg: 'Dual-wavelength convergence achieved.'
      },
      {
        category: 'Forensic Case 03',
        title: '07. Midnight Dispatch Cryptanalysis',
        desc: 'Recover the 6-character dispatch key (XX-YY-ZZ) from three seized artifacts: a progressive shift intercept, a hardware firewall hex packet log, and an IDS-monitored relay network.',
        hint: 'Artifact 1 shifts letters by +2, +4, +6, +8. Artifact 2 combines input bytes via bitwise XOR. Artifact 3 drops any packet whose token becomes divisible by 3.',
        solution: '1) CTKF reverses (-2,-4,-6,-8) to APEX -> sector code B7. 2) F3 XOR A9 = 5A. 3) Only 3-hop path avoiding multiples of 3 is R1(13) → R2(31) → R4(53) → R5(64). Key: B7-5A-64.',
        winMsg: 'All three cryptographic layers broken.'
      },
      {
        category: 'Modulo-4 Algebra',
        title: '08. Five-Ring Resonance Lock',
        desc: 'Five crystalline rings are mechanically coupled; rotating any ring shifts linked rings by +90°, +180°, or -90° (hover a ring to inspect its linkage). Align all five blades to 0° (North).',
        hint: 'The coupling matrix has full rank over Z4, meaning a unique click count (0–3) exists for each ring regardless of order.',
        solution: 'From Reset, click each ring this many times: Ring I (2×), Ring II (3×), Ring III (2×), Ring IV (1×), Ring V (3×).',
        winMsg: 'All five crystalline rings locked to 0°.'
      },
      {
        category: 'Forensic Case 04',
        title: '09. Freight Elevator Conspiracy',
        desc: 'Between 02:00 and 03:00, a 15 kg titanium case left the B2 Vault. The freight elevator is the sole route between B2 and Ground (G), logging exact total load in kg. Exactly TWO conspirators are lying, while the two innocent specialists tell the complete truth.',
        hint: 'Kaveh (82 kg) rode UP at 02:10 (E1) and UP again at 02:51 (E5)—so he MUST have ridden the only downward trip E2 (157 kg = 82 + 75, Kaveh + Mehran!). That immediately proves both Mehran and Sara lied.',
        solution: 'Since Mehran and Sara are the two liars, Kaveh and Nader tell 100% truth. Thus Nader rode E4 (90 kg at 02:44) alone, ruling out Nader on E3 and ruling out Mehran+Case on E4. E3 (152 kg at 02:36) can only be Sara (62) + Mehran (75) + Case (15) = 152 kg!',
        winMsg: 'Weight ledger and elevator loop exposed both conspirators.'
      },
      {
        category: 'Final Lock',
        title: '10. Inverse Symmetry (7×7)',
        desc: 'Final barrier. Core-Alpha (Cyan) and Core-Omega (Cobalt) move simultaneously, sharing vertical direction while Omega mirrors horizontal inputs (Left = Right). Stepping on T flips Gates 1 and 2. Land both cores on their matching bottom sockets simultaneously.',
        hint: 'Use asymmetric walls to desynchronize their horizontal mirror offset, and toggle T so Gate 1/2 stays clear for the final descent.',
        solution: 'Optimal 24-move sequence from Reset (relative to Cyan Alpha): R, D, R, R, R, L, L, L, D, D, D, R, D, R, R, R, R, D, R, D, D, D, D, L.',
        winMsg: 'Final synchronization complete. Archive unlocked.'
      }
    ]
  }
};
