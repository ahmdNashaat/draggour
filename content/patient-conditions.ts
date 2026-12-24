import { stripConditionMarkup } from "../lib/condition-text";

/**
 * Optional illustration or short video for one condition, authored per locale
 * because alt text, captions and even the video can differ between English and
 * Arabic. Media is added only after the client approves the supplied asset.
 *
 * Content rules for whoever adds media later:
 * - Illustrations preferred; no identifiable patient images or scans without written consent.
 * - Own or licensed assets only.
 * - Alt text and captions in both languages.
 * - YouTube captions uploaded in both languages.
 */
export type ConditionMedia = Readonly<
  | {
      type: "image";
      /** Optimized image under public/conditions/<slug>/, max 1600px wide. */
      src: string;
      width: number;
      height: number;
      /** Required; "" only with decorative: true. */
      alt: string;
      decorative?: boolean;
      caption?: string;
      credit?: string;
    }
  | {
      type: "video";
      provider: "youtube";
      /** 11 characters. */
      videoId: string;
      /** Accessible name and iframe title. */
      title: string;
      /** Self-hosted image under public/, never the YouTube thumbnail host. */
      poster: string;
      posterWidth: number;
      posterHeight: number;
      caption?: string;
      /** e.g. "1:20" */
      durationLabel?: string;
    }
>;

/** A condition illustration used only by the aggregated conditions index. */
export type ConditionListingImage = Extract<ConditionMedia, { type: "image" }>;

export type PatientConditionPage = Readonly<{
  slug: string;
  title: string;
  subtitle?: string;
  /**
   * Patient-facing condition copy for patients, relatives and general visitors.
   *
   * Inline markup, rendered as React nodes (never HTML):
   *   **text**   -> label such as "Ask your doctor:"   (.condition-label)
   *   !!text!!   -> safety / emergency sentence        (.condition-urgent)
   *   blank line -> a new paragraph, preserving the supplied document structure
   */
  body: string;
  /** Emergency instruction shown above the paragraph. Stroke only, plain text. */
  urgentLead?: string;
  /** Optional media for the individual condition page (for example, a video). */
  media?: ConditionMedia;
  /** Optional illustration shown only on the aggregated conditions index. */
  listingImage?: ConditionListingImage;
  searchTerms: readonly string[];
}>;

export type PatientCondition = Readonly<{
  slug: string;
  en: PatientConditionPage;
  ar: PatientConditionPage;
}>;

/**
 * Patient-facing source copy transcribed from the doctor's December 2026
 * English and Arabic biography and conditions documents.
 *
 * The current patient copy and review month come from the doctor's supplied
 * biography and conditions documents.
 */
export const patientConditions: readonly PatientCondition[] = [
  {
    slug: "angiography",
    en: {
      slug: "angiography",
      title: "Diagnostic cerebral angiography (DSA)",
      listingImage: {
        type: "image",
        src: "/conditions/angiography/angiography-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Diagnostic cerebral angiography (DSA)",
      },
      body: "Cerebral angiography is the most precise test for seeing the blood vessels of the brain and spine.\r\n\r\n**When it helps.** It confirms or rules out an aneurysm, malformation or fistula seen on MRI or CT. It also plans treatment and checks the result afterwards.\r\n\r\n**How it is done.** The team can use local anaesthetic. A thin catheter is passed from the wrist or groin to the neck arteries. Contrast dye is injected while X-ray images are taken; you may feel a brief warmth.\r\n\r\n**Safety.** Serious problems are rare. In large studies, lasting neurological complications occurred in about 1 to 2 of every 1,000 examinations.\r\n\r\n**What to expect.** The test takes about an hour or less. Most people rest for a few hours and go home the same day. Tell the team about allergies, kidney problems, blood thinners or pregnancy.",
      searchTerms: ["cerebral angiogram", "catheter angiography", "diagnostic cerebral catheter angiography"],
    },
    ar: {
      slug: "angiography",
      title: "القسطرة التشخيصية للمخ (DSA)",
      listingImage: {
        type: "image",
        src: "/conditions/angiography/angiography-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: القسطرة التشخيصية للمخ (DSA)",
      },
      body: "القسطرة التشخيصية هي أدق فحص لرؤية الأوعية الدموية في المخ والعمود الفقري.\r\n\r\n**متى نحتاجها.** لتأكيد أو استبعاد وجود تمدد شرياني أو تشوه أو ناسور ظهر في الرنين المغناطيسي أو الأشعة المقطعية، وللتخطيط للعلاج، ولمتابعة نتيجته بعد ذلك.\r\n\r\n**كيف تتم.** قد يُستخدم التخدير الموضعي، وتُدخل قسطرة رفيعة من الرسغ أو أعلى الفخذ حتى شرايين الرقبة، ثم تُحقن صبغة وتُلتقط صور بالأشعة. قد تشعر بإحساس دافئ لثوانٍ.\r\n\r\n**الأمان.** المضاعفات الخطيرة نادرة. وفي دراسات كبيرة، حدثت مضاعفات عصبية دائمة في نحو 1 إلى 2 من كل 1,000 فحص.\r\n\r\n**ماذا تتوقع.** يستغرق الفحص أقل من ساعة تقريبًا. يرتاح معظم المرضى بضع ساعات ثم يعودون إلى المنزل في اليوم نفسه. أخبر الفريق الطبي إن كانت لديك حساسية، أو مشكلة في الكلى، أو كنت تتناول أدوية سيولة، أو في حالة الحمل.",
      searchTerms: ["قسطرة تشخيصية للمخ", "تصوير الأوعية الدماغية بالقسطرة", "قسطرة المخ التشخيصية"],
    },
  },
  {
    slug: "brain-aneurysm",
    en: {
      slug: "brain-aneurysm",
      title: "Brain aneurysm (cerebral or intracranial aneurysm)",
      listingImage: {
        type: "image",
        src: "/conditions/brain-aneurysm/brain-aneurysm-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Brain aneurysm (cerebral or intracranial aneurysm)",
      },
      body: "An aneurysm is a small balloon-like bulge on a brain artery. About 3 in 100 adults have one, and most never rupture.\r\n\r\n**Signs.** Most cause no symptoms and are found by chance. A rupture causes a sudden, explosive headache; vomiting, a stiff neck or fainting may also occur. This is an emergency.\r\n\r\n**Treatment.** Not every aneurysm needs treatment. The decision weighs its size, shape and location against your age, health, smoking and blood pressure. Options include:\r\n\r\nCoiling, with balloon or stent support when needed, which fills the aneurysm from inside.\r\n\r\nFlow diverters, fine mesh stents that redirect blood so the aneurysm heals over months.\r\n\r\nIntrasaccular devices, small mesh implants placed inside the aneurysm.\r\n\r\nSurgical clipping remains an alternative, discussed with the neurosurgeons. For ruptured aneurysms suitable for both, the ISAT trial found better one-year outcomes with coiling than with clipping.\r\n\r\n**What to expect.** Planned treatment may involve one or two nights in hospital. Follow-up MRI checks that the aneurysm stays closed. Stopping smoking and controlling blood pressure lower the risk of rupture. If two or more first-degree relatives (parents, siblings or children) have had an aneurysm, ask about screening.",
      searchTerms: ["brain aneurysm treatment", "coiling", "flow diverter"],
    },
    ar: {
      slug: "brain-aneurysm",
      title: "تمدد شرايين المخ (الأنيوريزم)",
      listingImage: {
        type: "image",
        src: "/conditions/brain-aneurysm/brain-aneurysm-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: تمدد شرايين المخ (الأنيوريزم)",
      },
      body: "التمدد الشرياني انتفاخ صغير يشبه البالون في جدار أحد شرايين المخ. يوجد لدى نحو 3 من كل 100 شخص بالغ، ومعظم هذه التمددات لا ينفجر أبدًا.\r\n\r\n**الأعراض.** معظمها بلا أعراض ويُكتشف بالصدفة. أما الانفجار فيسبب صداعًا مفاجئًا شديدًا جدًا، وقد يصاحبه قيء أو تيبس في الرقبة أو إغماء. هذه حالة طارئة.\r\n\r\n**العلاج.** ليس كل تمدد يحتاج إلى علاج. يعتمد القرار على حجم التمدد وشكله ومكانه، مع عمر المريض وصحته العامة والتدخين وضغط الدم. ومن الخيارات المتاحة:\r\n\r\nاللفائف (الكويلز)، مع بالون أو دعامة عند الحاجة، لملء التمدد من الداخل.\r\n\r\nمحوّلات التدفق، وهي دعامات دقيقة من شبكة رفيعة تعيد توجيه الدم فيلتئم التمدد خلال شهور.\r\n\r\nالأجهزة داخل كيس التمدد، وهي شبكات صغيرة توضع داخل التمدد نفسه.\r\n\r\nوتبقى الجراحة بالمشبك (Clipping) خيارًا بديلًا يُناقش مع جراحي المخ والأعصاب. وفي التمددات المنفجرة التي تصلح للطريقتين، أظهرت دراسة ISAT نتائج أفضل بعد عام مع اللفائف مقارنة بالجراحة.\r\n\r\n**ماذا تتوقع.** قد يحتاج العلاج المخطط له إلى ليلة أو ليلتين في المستشفى، ويتابع الرنين المغناطيسي بقاء التمدد مغلقًا. والإقلاع عن التدخين وضبط ضغط الدم يقللان خطر الانفجار. وإذا أصيب اثنان أو أكثر من أقاربك من الدرجة الأولى (الوالدان أو الإخوة أو الأبناء) بتمدد شرياني، فاسأل عن الفحص المبكر.",
      searchTerms: ["تمدد الأوعية الدموية في المخ", "أم الدم", "أعراض التمدد الشرياني في المخ"],
    },
  },
  {
    slug: "avm",
    en: {
      slug: "avm",
      title: "Brain and spinal arteriovenous malformations (AVMs)",
      listingImage: {
        type: "image",
        src: "/conditions/avm/avm-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Brain and spinal arteriovenous malformations (AVMs)",
      },
      body: "An AVM is a tangle of abnormal vessels in which arteries connect directly to veins. It is thought to form early in life and is often found in young adults.\r\n\r\n**Signs.** Headaches, seizures or a brain bleed. A spinal AVM can cause back pain, leg weakness, numbness or bladder problems.\r\n\r\n**Treatment.** Options are embolisation, surgery and focused radiation (radiosurgery), alone or combined. Embolisation injects a liquid agent through a microcatheter to close the abnormal vessels. An AVM that has bled may need treatment.\r\n\r\n**Unruptured AVMs.** The ARUBA trial found fewer strokes and deaths with careful observation than with treatment over about three years. Each decision is therefore individual and made by the multidisciplinary team.\r\n\r\n**What to expect.** Treatment is often staged over several sessions, with MRI and angiography follow-up.",
      searchTerms: ["brain AVM treatment", "AVM embolisation", "spinal AVM", "brain and spinal AVM catheter"],
    },
    ar: {
      slug: "avm",
      title: "التشوهات الشريانية الوريدية في المخ والحبل الشوكي (AVM)",
      listingImage: {
        type: "image",
        src: "/conditions/avm/avm-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: التشوهات الشريانية الوريدية في المخ والحبل الشوكي (AVM)",
      },
      body: "التشوه الشرياني الوريدي تشابك من أوعية دموية غير طبيعية تتصل فيها الشرايين بالأوردة مباشرة. يُعتقد أنه يتكوّن في مرحلة مبكرة من الحياة، وكثيرًا ما يُكتشف لدى الشباب.\r\n\r\n**الأعراض.** صداع، أو نوبات تشنج، أو نزيف في المخ. وفي الحبل الشوكي قد يسبب ألمًا في الظهر، أو ضعفًا في الساقين، أو تنميلًا، أو مشكلات في التحكم في البول.\r\n\r\n**العلاج.** الخيارات هي السد بالقسطرة، والجراحة، والإشعاع الموجّه (الجراحة الإشعاعية)، منفردة أو مجتمعة. وفي السد بالقسطرة تُحقن مادة سائلة عبر قسطرة دقيقة لغلق الأوعية غير الطبيعية. وقد يحتاج التشوه الذي حدث منه نزيف إلى علاج.\r\n\r\n**التشوهات التي لم تنزف.** وجدت دراسة ARUBA أن المتابعة الدقيقة ارتبطت بسكتات دماغية ووفيات أقل من العلاج خلال نحو ثلاث سنوات. لذلك يكون القرار فرديًا لكل مريض، ويتخذه فريق متعدد التخصصات.\r\n\r\n**ماذا تتوقع.** قد يتم العلاج على عدة جلسات، مع متابعة بالرنين المغناطيسي والقسطرة التشخيصية.",
      searchTerms: ["تشوه شرياني وريدي بالمخ", "علاج التشوهات الشريانية الوريدية", "قسطرة التشوه الشرياني الوريدي"],
    },
  },
  {
    slug: "stroke-thrombectomy",
    en: {
      slug: "stroke-thrombectomy",
      title: "Ischaemic stroke and mechanical thrombectomy",
      listingImage: {
        type: "image",
        src: "/conditions/stroke-thrombectomy/stroke-thrombectomy-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Ischaemic stroke and mechanical thrombectomy",
      },
      urgentLead:
        "If you think someone is having a stroke, call 123 in Egypt or your local emergency number now. Do not use this website or send a message. Look for face drooping, arm weakness and slurred speech, and note the time symptoms started.",
      body: "Most strokes happen when a clot blocks a brain artery. Each minute without treatment, a typical stroke destroys about 1.9 million nerve cells, so speed protects the brain.\r\n\r\n**BE FAST.** Balance loss · Eyes: sudden loss of vision · Face drooping · Arm or leg weakness · Speech trouble · Time: call 123 in Egypt, or your local emergency number. Call even if the symptoms fade.\r\n\r\n**Treatment.** Clot-dissolving medicine can be given within the first 4.5 hours. When a large artery is blocked, thrombectomy removes the clot through a catheter, using a stent retriever or suction. In pooled trials, 46% of treated patients were independent at three months, against 27% with medicine alone.\r\n\r\n**Who benefits.** Selected patients can benefit up to 24 hours after onset, including some with large strokes. Trials published in 2025 found no benefit for clots in smaller, medium-sized branches, so brain imaging decides who is treated.\r\n\r\n**What to expect.** Care continues on a stroke unit, then rehabilitation. Prevention targets blood pressure, cholesterol, diabetes, heart rhythm and smoking.",
      searchTerms: ["stroke thrombectomy", "mechanical thrombectomy", "stroke symptoms"],
    },
    ar: {
      slug: "stroke-thrombectomy",
      title: "جلطة المخ (السكتة الدماغية) وسحب الجلطة بالقسطرة",
      listingImage: {
        type: "image",
        src: "/conditions/stroke-thrombectomy/stroke-thrombectomy-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: جلطة المخ (السكتة الدماغية) وسحب الجلطة بالقسطرة",
      },
      urgentLead:
        "إذا شككت في إصابة شخص بجلطة دماغية فاتصل بالإسعاف على رقم الطوارئ المحلي فورًا. لا تستخدم هذا الموقع ولا ترسل رسالة. انتبه إلى ميل الوجه وضعف الذراع وثقل الكلام، وسجّل وقت بدء الأعراض.",
      body: "تحدث معظم السكتات الدماغية عندما تسد جلطة أحد شرايين المخ. وفي كل دقيقة دون علاج، تفقد السكتة النموذجية نحو 1.9 مليون خلية عصبية، لذلك فإن السرعة تحمي المخ.\r\n\r\n**علامات الجلطة (BE FAST).** فقدان مفاجئ للتوازن · فقدان مفاجئ للرؤية · ميل في الوجه · ضعف في الذراع أو الساق · صعوبة في الكلام · الوقت: اتصل فورًا بالإسعاف رقم الطوارئ في بلدك، حتى لو اختفت الأعراض.\r\n\r\n**العلاج.** يمكن إعطاء دواء مذيب للجلطة قد يُعطى خلال أول 4.5 ساعات. وعندما يُسد شريان كبير، تُسحب الجلطة بالقسطرة باستخدام دعامة ساحبة أو بالشفط. وفي تحليل مجمّع لعدة تجارب، أصبح 46% من المرضى الذين عولجوا بالقسطرة قادرين على الاعتماد على أنفسهم بعد ثلاثة أشهر، مقابل 27% مع الأدوية وحدها.\r\n\r\n**من يستفيد.** يمكن أن يستفيد مرضى مختارون حتى 24 ساعة من بداية الأعراض، ومنهم بعض مرضى الجلطات الكبيرة. وأظهرت تجارب نُشرت في 2025 عدم وجود فائدة للجلطات في الفروع المتوسطة الأصغر، لذلك تحدد الأشعة من يستفيد من العلاج.\r\n\r\n**ماذا تتوقع.** تستمر الرعاية في وحدة السكتة الدماغية، ثم يبدأ التأهيل. وتركز الوقاية على ضغط الدم، والكوليسترول، والسكر، وانتظام ضربات القلب، والإقلاع عن التدخين.",
      searchTerms: ["استخراج الجلطة الدماغية بالقسطرة", "جلطة دماغية", "سكتة دماغية"],
    },
  },
  {
    slug: "fistulas",
    en: {
      slug: "fistulas",
      title: "Dural arteriovenous fistulas and carotid-cavernous fistulas",
      listingImage: {
        type: "image",
        src: "/conditions/fistulas/fistulas-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Dural arteriovenous fistulas and carotid-cavernous fistulas",
      },
      body: "A fistula is an abnormal direct connection between an artery and a vein in the brain\u0027s outer covering. It can develop in adulthood, sometimes after an injury, surgery or a clot in a brain vein.\r\n\r\n**Signs.** A whooshing sound in time with the heartbeat, or headaches. A fistula draining into brain veins can cause bleeding, seizures or memory problems. A carotid-cavernous fistula causes a red, bulging eye, double vision or failing sight, and needs urgent care.\r\n\r\n**Treatment.** The fistula\u0027s drainage pattern on angiography sets its risk. Higher-risk fistulas should be closed; some low-risk ones can be watched. Embolisation through the artery or the vein closes the abnormal connection with liquid agents or coils.\r\n\r\n**What to expect.** Endovascular treatment closes most fistulas. Eye symptoms can settle over days to weeks.",
      searchTerms: ["dural arteriovenous fistula", "carotid-cavernous fistula", "spinal dural AVF"],
    },
    ar: {
      slug: "fistulas",
      title: "النواسير الشريانية الوريدية الجافية والنواسير السباتية الكهفية",
      listingImage: {
        type: "image",
        src: "/conditions/fistulas/fistulas-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: النواسير الشريانية الوريدية الجافية والنواسير السباتية الكهفية",
      },
      body: "الناسور اتصال مباشر غير طبيعي بين شريان ووريد في الغشاء الخارجي المغطي للمخ. قد يظهر لدى البالغين، وأحيانًا بعد إصابة أو جراحة أو جلطة في أحد أوردة المخ.\r\n\r\n**الأعراض.** صوت «وشيش» في الأذن مع نبضات القلب، أو صداع. وإذا كان الناسور يصب في أوردة المخ فقد يسبب نزيفًا أو تشنجات أو مشكلات في الذاكرة. أما الناسور السباتي الكهفي فيسبب احمرار العين وجحوظها، أو ازدواج الرؤية أو ضعف النظر، ويحتاج إلى رعاية عاجلة.\r\n\r\n**العلاج.** يحدد نمط تصريف الناسور في القسطرة التشخيصية درجة خطورته. النواسير الأعلى خطورة يجب غلقها، وبعض النواسير منخفضة الخطورة يمكن متابعتها. ويُغلق الاتصال غير الطبيعي بالقسطرة عبر الشريان أو الوريد باستخدام مواد سائلة أو لفائف.\r\n\r\n**ماذا تتوقع.** يغلق العلاج بالقسطرة معظم النواسير، وقد تتحسن أعراض العين خلال أيام إلى أسابيع.",
      searchTerms: ["ناسور شرياني وريدي جافي", "ناسور سباتي كهفي", "طنين الأذن النابض"],
    },
  },
  {
    slug: "venous-sinus-stenting",
    en: {
      slug: "venous-sinus-stenting",
      title: "Pulsatile tinnitus and idiopathic intracranial hypertension (IIH)",
      listingImage: {
        type: "image",
        src: "/conditions/venous-sinus-stenting/venous-sinus-stenting-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Pulsatile tinnitus and idiopathic intracranial hypertension (IIH)",
      },
      body: "Pulsatile tinnitus means hearing your own heartbeat in one or both ears. Unlike ordinary ringing, it often has a vascular cause that can be found and treated.\r\n\r\n**Possible causes.** A narrowed brain vein, a small pouch in a vein wall near the ear, a dural fistula, or raised pressure around the brain. Rarer causes also need to be ruled out.\r\n\r\n**IIH.** This is raised fluid pressure around the brain with no other cause, such as a tumour. It mostly affects young women who have gained weight. It was once called \"benign\", but it can permanently damage sight. Signs are daily headaches, pulsatile tinnitus, brief visual blackouts and swelling of the optic nerves.\r\n\r\n**Treatment.** Weight loss and medicines such as acetazolamide come first, with regular eye checks. Many patients also have a narrowed venous sinus, a large vein draining the brain. Venous sinus stenting reopens it, which lowers the pressure.\r\n\r\n**Evidence.** Studies show stenting often improves optic-nerve swelling and pulsatile tinnitus; headache improves less consistently. A UK randomised trial, IIH Intervention, is now comparing stenting with shunt surgery.\r\n\r\n**What to expect.** Antiplatelet (blood-thinning) tablets are taken for some months after stenting, with eye and clinic follow-up.",
      searchTerms: ["venous sinus stenting", "pulsatile tinnitus", "idiopathic intracranial hypertension"],
    },
    ar: {
      slug: "venous-sinus-stenting",
      title: "الطنين النابض وارتفاع الضغط داخل الجمجمة مجهول السبب (IIH)",
      listingImage: {
        type: "image",
        src: "/conditions/venous-sinus-stenting/venous-sinus-stenting-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: الطنين النابض وارتفاع الضغط داخل الجمجمة مجهول السبب (IIH)",
      },
      body: "الطنين النابض يعني أن تسمع نبضات قلبك في إحدى الأذنين أو كلتيهما. وعلى عكس الطنين المعتاد، كثيرًا ما يكون له سبب في الأوعية الدموية يمكن اكتشافه وعلاجه.\r\n\r\n**الأسباب المحتملة.** ضيق في أحد أوردة المخ، أو جيب صغير في جدار وريد قريب من الأذن، أو ناسور جافي، أو ارتفاع الضغط حول المخ. ويجب أيضًا استبعاد أسباب أخرى أقل شيوعًا.\r\n\r\n**ارتفاع الضغط داخل الجمجمة مجهول السبب (IIH).** هو ارتفاع في ضغط السائل المحيط بالمخ دون سبب آخر مثل الأورام. يشيع بين السيدات الشابات اللاتي زاد وزنهن. كان يُسمى قديمًا «الحميد»، لكنه قد يضر بالنظر بشكل دائم. ومن أعراضه الصداع اليومي، والطنين النابض، وإظلام الرؤية لثوانٍ، وتورم العصب البصري.\r\n\r\n**العلاج.** يبدأ العلاج بإنقاص الوزن وأدوية مثل الأسيتازولاميد، مع متابعة منتظمة لدى طبيب العيون. ولدى كثير من المرضى ضيق في أحد الجيوب الوريدية، وهي أوردة كبيرة تصرّف الدم من المخ. وتعيد دعامة الجيب الوريدي فتح هذا الضيق، فينخفض الضغط.\r\n\r\n**الأدلة العلمية.** تُظهر الدراسات أن الدعامة كثيرًا ما تحسّن تورم العصب البصري والطنين النابض، أما الصداع فيتحسن بدرجة أقل ثباتًا. وتقارن تجربة بريطانية عشوائية (IIH Intervention) حاليًا بين الدعامة وجراحة التحويلة.\r\n\r\n**ماذا تتوقع.** تُؤخذ أقراص مضادة للصفائح (مسيلة للدم) لعدة أشهر بعد تركيب الدعامة، مع متابعة لدى طبيب العيون وفي العيادة.",
      searchTerms: ["طنين الأذن النابض", "ارتفاع ضغط المخ الحميد", "ارتفاع الضغط داخل الجمجمة مجهول السبب", "دعامة الجيوب الوريدية"],
    },
  },
  {
    slug: "carotid-intracranial-stenting",
    en: {
      slug: "carotid-intracranial-stenting",
      title: "Carotid and intracranial artery stenosis",
      listingImage: {
        type: "image",
        src: "/conditions/carotid-intracranial-stenting/carotid-intracranial-stenting-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Carotid and intracranial artery stenosis",
      },
      body: "Stenosis is the narrowing of an artery by fatty plaque, either in the neck (carotid) or inside the skull. It can cause a mini-stroke (TIA) or a stroke.\r\n\r\n**Warning signs.** Brief weakness, numbness, speech trouble or loss of sight in one eye. Even if it passes within minutes, seek urgent care.\r\n\r\n**For everyone.** Intensive medical treatment is the foundation: antiplatelet tablets, cholesterol-lowering drugs, blood pressure and diabetes control, no smoking, and regular exercise.\r\n\r\n**Neck arteries.** After a TIA or stroke caused by significant narrowing, treating the artery lowers the risk of another stroke, ideally within two weeks. Surgery (endarterectomy) or stenting is chosen with the vascular surgeons, based on age and anatomy. Without symptoms, the CREST-2 trial (2025) found stenting plus medical treatment halved stroke risk against medicine alone (2.8% vs 6.0%); endarterectomy showed no significant benefit in the parallel surgery trial.\r\n\r\n**Inside the skull.** Medical treatment comes first, because earlier trials found stenting no better. A 2024 trial in China (BASIS) found that balloon angioplasty helped selected patients. Endovascular treatment is therefore reserved for carefully chosen cases, especially when symptoms recur despite treatment.\r\n\r\n**What to expect.** Stenting is done through the wrist or groin, with a one-night hospital stay in many cases.",
      searchTerms: ["carotid stenting", "carotid stenosis", "TIA", "intracranial stenosis"],
    },
    ar: {
      slug: "carotid-intracranial-stenting",
      title: "ضيق الشريان السباتي (شريان الرقبة) وضيق شرايين المخ",
      listingImage: {
        type: "image",
        src: "/conditions/carotid-intracranial-stenting/carotid-intracranial-stenting-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: ضيق الشريان السباتي (شريان الرقبة) وضيق شرايين المخ",
      },
      body: "الضيق هو تضيّق الشريان بسبب ترسبات دهنية، سواء في الرقبة (الشريان السباتي) أو داخل الجمجمة. وقد يسبب نوبة إقفارية عابرة (جلطة صغيرة مؤقتة) أو سكتة دماغية.\r\n\r\n**علامات التحذير.** ضعف أو تنميل مؤقت، أو صعوبة في الكلام، أو فقدان الرؤية في عين واحدة. حتى لو زالت الأعراض خلال دقائق، اطلب الرعاية الطبية العاجلة.\r\n\r\n**لكل المرضى.** العلاج الدوائي المكثف هو الأساس: أدوية مضادة للصفائح، وأدوية خفض الكوليسترول، وضبط الضغط والسكر، والإقلاع عن التدخين، وممارسة الرياضة بانتظام.\r\n\r\n**شرايين الرقبة.** بعد نوبة عابرة أو سكتة سببها ضيق واضح، يقلل علاج الشريان خطر حدوث سكتة أخرى، ويُفضّل أن يتم خلال أسبوعين. ويُختار بين الجراحة (استئصال بطانة الشريان) والدعامة بالتشاور مع جراحي الأوعية الدموية، حسب العمر وشكل الشريان. وفي الحالات التي لا تسبب أعراضًا، وجدت تجربة CREST-2 (2025) أن الدعامة مع العلاج الدوائي قللت خطر السكتة إلى النصف مقارنة بالدواء وحده (2.8% مقابل 6.0%)، بينما لم تُظهر الجراحة فائدة واضحة في تجربة الجراحة الموازية.\r\n\r\n**داخل الجمجمة.** يأتي العلاج الدوائي أولًا، لأن التجارب السابقة لم تجد الدعامة أفضل منه. ووجدت تجربة صينية في 2024 (BASIS) أن التوسيع بالبالون أفاد مرضى مختارين. لذلك يُخصّص العلاج بالقسطرة لحالات مختارة بعناية، خاصة عند تكرار الأعراض رغم العلاج.\r\n\r\n**ماذا تتوقع.** تُركّب الدعامة عبر الرسغ أو أعلى الفخذ، مع إقامة ليلة واحدة في المستشفى في حالات كثيرة.",
      searchTerms: ["تضيق الشريان السباتي", "قسطرة الشريان السباتي", "علامات تنذر بالسكتة الدماغية"],
    },
  },
  {
    slug: "paediatric",
    en: {
      slug: "paediatric",
      title: "Brain vascular malformations in children (paediatric AVMs)",
      listingImage: {
        type: "image",
        src: "/conditions/paediatric/paediatric-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Brain vascular malformations in children (paediatric AVMs)",
      },
      body: "Brain vascular malformations are rare in children but are a leading cause of brain bleeding in childhood. They include AVMs, fistulas and the vein of Galen malformation in newborns and infants.\r\n\r\n**Signs.** A sudden headache, vomiting, a seizure or weakness. In babies: breathing or heart difficulties, an enlarging head, or delayed development.\r\n\r\n**Treatment.** Care is planned by a specialised paediatric team. Embolisation is often the main treatment and may be staged, timed around the child\u0027s growth and heart condition.\r\n\r\n**What to expect.** Procedures are done under general anaesthesia, with techniques that keep radiation low. Parents are involved in every decision.",
      searchTerms: ["vein of Galen malformation", "paediatric AVM"],
    },
    ar: {
      slug: "paediatric",
      title: "التشوهات الوعائية في مخ الأطفال",
      listingImage: {
        type: "image",
        src: "/conditions/paediatric/paediatric-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: التشوهات الوعائية في مخ الأطفال",
      },
      body: "التشوهات الوعائية في المخ نادرة لدى الأطفال، لكنها من الأسباب الرئيسية لنزيف المخ في الطفولة. وتشمل التشوهات الشريانية الوريدية، والنواسير، وتشوه وريد جالينوس لدى حديثي الولادة والرضع.\r\n\r\n**الأعراض.** صداع مفاجئ، أو قيء، أو تشنج، أو ضعف. وعند الرضع: صعوبة في التنفس أو مشكلات في القلب، أو زيادة في حجم الرأس، أو تأخر في النمو.\r\n\r\n**العلاج.** يخطط للعلاج فريق متخصص في الأطفال. وكثيرًا ما يكون السد بالقسطرة هو العلاج الرئيسي، وقد يتم على مراحل حسب نمو الطفل وحالة القلب.\r\n\r\n**ماذا تتوقع.** تُجرى الإجراءات تحت تخدير كلي، مع تقنيات تقلل الإشعاع إلى أدنى حد. ويشارك الوالدان في كل قرار.",
      searchTerms: ["تشوه وريد جالين", "علاج تشوهات أوعية المخ عند الأطفال"],
    },
  },
  {
    slug: "chronic-subdural-haematoma",
    en: {
      slug: "chronic-subdural-haematoma",
      title: "Chronic subdural haematoma (CSDH)",
      listingImage: {
        type: "image",
        src: "/conditions/chronic-subdural-haematoma/chronic-subdural-haematoma-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Chronic subdural haematoma (CSDH)",
      },
      body: "A chronic subdural haematoma is a collection of old blood on the surface of the brain. It mainly affects older adults, often weeks after a minor knock to the head, and is more common with blood thinners.\r\n\r\n**Signs.** Symptoms build over days or weeks: headache, confusion, memory change, unsteady walking or weakness on one side.\r\n\r\n**Treatment.** Small collections can be watched. Larger or symptomatic ones are drained by a neurosurgeon through a small hole in the skull. After surgery, the collection returns in roughly 1 in 10 patients.\r\n\r\n**Middle meningeal artery embolisation.** This closes the small artery that feeds the haematoma\u0027s membrane. Three randomised trials published in 2024 showed fewer recurrences; in EMBOLISE, repeat surgery fell from 11.3% to 4.1%. It is added to surgery or, in selected patients, used on its own.\r\n\r\n**What to expect.** It is done through the wrist or groin. Scans over the following weeks show the collection shrinking.",
      searchTerms: ["chronic subdural haematoma", "MMA embolisation"],
    },
    ar: {
      slug: "chronic-subdural-haematoma",
      title: "التجمع الدموي المزمن تحت الأم الجافية (CSDH)",
      listingImage: {
        type: "image",
        src: "/conditions/chronic-subdural-haematoma/chronic-subdural-haematoma-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: التجمع الدموي المزمن تحت الأم الجافية (CSDH)",
      },
      body: "هو تجمع لدم قديم على سطح المخ. يصيب كبار السن، وكثيرًا ما يظهر بعد أسابيع من إصابة بسيطة (خبطة) في الرأس، ويكون أكثر شيوعًا مع أدوية السيولة.\r\n\r\n**الأعراض.** تتطور خلال أيام أو أسابيع: صداع، أو تشوش، أو تغيّر في الذاكرة، أو عدم اتزان في المشي، أو ضعف في جانب واحد من الجسم.\r\n\r\n**العلاج.** يمكن متابعة التجمعات الصغيرة. أما الكبيرة أو التي تسبب أعراضًا فيسحبها جراح المخ عبر فتحة صغيرة في الجمجمة. وبعد الجراحة، يعود التجمع لدى نحو 1 من كل 10 مرضى.\r\n\r\n**سد الشريان السحائي الأوسط بالقسطرة.** يغلق هذا الإجراء الشريان الصغير الذي يغذي غشاء التجمع الدموي. وأظهرت ثلاث تجارب عشوائية نُشرت في 2024 انخفاض معدل عودة التجمع؛ ففي تجربة EMBOLISE انخفضت الحاجة إلى جراحة أخرى من 11.3% إلى 4.1%. ويُضاف هذا الإجراء إلى الجراحة، أو يُستخدم وحده في حالات مختارة.\r\n\r\n**ماذا تتوقع.** يتم الإجراء عبر الرسغ أو أعلى الفخذ، وتُظهر الأشعة خلال الأسابيع التالية انكماش التجمع تدريجيًا.",
      searchTerms: ["نزيف تحت الجافية", "تجمع دموي تحت الجافية", "كدمة في المخ بعد السقوط"],
    },
  },
  {
    slug: "other-embolisation",
    en: {
      slug: "other-embolisation",
      title: "Other embolisations: nosebleeds, tumours and trauma",
      listingImage: {
        type: "image",
        src: "/conditions/other-embolisation/other-embolisation-en.jpg",
        width: 1600,
        height: 1280,
        alt: "Illustration: Other embolisations: nosebleeds, tumours and trauma",
      },
      body: "Embolisation can stop or prevent serious bleeding by closing selected small arteries from the inside.\r\n\r\n**Severe nosebleeds.** When packing and ENT treatment fail, closing the small arteries of the nose stops the bleeding in most patients. First aid: sit up, lean forward and pinch the soft part of the nose for 10–15 minutes. Seek emergency care if the bleeding is heavy or does not stop.\r\n\r\n**Tumours.** Before surgery for blood-rich tumours of the head, neck and skull base, such as some meningiomas, embolisation reduces bleeding during the operation.\r\n\r\n**Trauma.** After an injury to the arteries of the head and neck, embolisation can urgently control bleeding or close an abnormal connection.\r\n\r\n**What to expect.** A short procedure through the wrist or groin, with a brief hospital stay in many cases.",
      searchTerms: ["embolisation", "epistaxis embolisation", "tumour embolisation"],
    },
    ar: {
      slug: "other-embolisation",
      title: "حالات سد أخرى بالقسطرة: نزيف الأنف والأورام والإصابات",
      listingImage: {
        type: "image",
        src: "/conditions/other-embolisation/other-embolisation-ar.jpg",
        width: 1600,
        height: 1280,
        alt: "صورة توضيحية: حالات سد أخرى بالقسطرة: نزيف الأنف والأورام والإصابات",
      },
      body: "يمكن للسد بالقسطرة أن يوقف نزيفًا خطيرًا أو يمنعه، بغلق شرايين صغيرة مختارة من الداخل.\r\n\r\n**نزيف الأنف الشديد.** عندما لا ينجح حشو الأنف وعلاج طبيب الأنف والأذن والحنجرة، يوقف غلقُ الشرايين الصغيرة في الأنف النزيفَ لدى معظم المرضى. الإسعافات الأولية: اجلس، وانحنِ للأمام، واضغط على الجزء الليّن من الأنف لمدة 10 إلى 15 دقيقة. اطلب الرعاية الطارئة إذا كان النزيف شديدًا أو لم يتوقف.\r\n\r\n**الأورام.** قبل جراحة الأورام الغنية بالأوعية الدموية في الرأس والرقبة وقاعدة الجمجمة، مثل بعض أورام السحايا، يقلل السد بالقسطرة النزيف أثناء العملية.\r\n\r\n**الإصابات.** بعد إصابة شرايين الرأس والرقبة، يمكن للسد بالقسطرة أن يوقف النزيف أو يغلق اتصالًا غير طبيعي بشكل عاجل.\r\n\r\n**ماذا تتوقع.** إجراء قصير عبر الرسغ أو أعلى الفخذ، مع إقامة قصيرة في المستشفى في حالات كثيرة.",
      searchTerms: ["رعاف شديد", "انسداد الشرايين بالقسطرة", "سد أوعية الأورام قبل الجراحة"],
    },
  },
];

export function getPatientCondition(slug: string): PatientCondition | undefined {
  return patientConditions.find((condition) => condition.slug === slug);
}

export type ConditionListingLocale = "en" | "ar";

export type ConditionListingItem = Readonly<{
  slug: string;
  title: string;
  subtitle?: string;
  /** The full condition copy, markup stripped: what the home card truncates. */
  description: string;
  body: string;
  urgentLead?: string;
  listingImage?: ConditionListingImage;
}>;

/**
 * Review stamp printed under the heading of the conditions hub and of every
 * condition page: who checked the copy, and when. One source, both locales.
 *
 * The month matches the medical-review date supplied with the doctor's new
 * condition copy.
 */
export const conditionLastReviewed = {
  en: "December 2026",
  ar: "ديسمبر 2026",
} as const;

export function getConditionReviewLine(locale: ConditionListingLocale): string {
  return locale === "ar"
    ? `راجعه د. محمد عبد الفتاح عجور · آخر مراجعة ${conditionLastReviewed.ar}`
    : `Reviewed by Dr. Mohamed Aggour · Last reviewed ${conditionLastReviewed.en}`;
}

/**
 * Standing patient notice repeated at the foot of those same pages, so the
 * general-terms and emergency wording never drifts between them.
 */
export const conditionMedicalDisclaimer = {
  en: "This page explains a condition in general terms. It is not advice about your own case, and it cannot respond to an emergency. If you have sudden weakness, trouble speaking, loss of vision, a sudden severe headache or a seizure, call 123 in Egypt or your local emergency number now.",
  ar: "تشرح هذه الصفحة الحالة بشكل عام، وليست نصيحة طبية لحالتك الخاصة، ولا يمكنها الاستجابة للطوارئ. عند ظهور ضعف مفاجئ أو صعوبة في الكلام أو فقدان البصر أو صداع شديد مفاجئ أو تشنج، اتصل بالإسعاف على 123 في مصر أو برقم الطوارئ المحلي فورًا.",
} as const;

const CARD_DESCRIPTION_LIMIT = 130;

/** A comma at least this far into the slice counts as a usable clause end
    (about a third of the cap: literal "last comma before the limit", floored
    only so an early clause cannot shrink the summary to a stub). */
const CLAUSE_FLOOR = Math.round(CARD_DESCRIPTION_LIMIT / 3);

/**
 * One truncation marker, never two: a cut that lands beside a sentence period
 * ("…." / "....") collapses to a single ellipsis or a single period.
 */
const tidyTruncatedEnd = (text: string): string =>
  text.replace(/[.…]+$/u, (match) => (match.includes("…") ? "…" : "."));

/**
 * End an unfinished slice with exactly one ellipsis, dropping any punctuation
 * that would stack against it ("،…" or a bare trailing comma or period).
 */
const withEllipsis = (text: string): string =>
  `${text.replace(/[.,،؛:!?؟۔…]+$/u, "").trimEnd()}…`;

/**
 * The condition description for the home card: the paragraph plain text,
 * trimmed inside ~130 characters at the most natural boundary available —
 * a sentence end first, then the last clause comma (UI/UX committee K3
 * follow-up), then the last word — so the card (which has no visual clamp)
 * never stops mid-sentence or mid-phrase.
 */
export function getConditionDescription(page: PatientConditionPage): string {
  const text = stripConditionMarkup(page.body);
  if (text.length <= CARD_DESCRIPTION_LIMIT) return text;

  const slice = text.slice(0, CARD_DESCRIPTION_LIMIT);

  // 1) Walk backwards for the last sentence-ending punctuation followed by
  //    whitespace or end-of-slice, so we never cut inside a decimal or
  //    abbreviation.
  for (let index = slice.length - 1; index >= 0; index -= 1) {
    const character = slice[index];
    if (!character || !SENTENCE_ENDINGS.has(character)) continue;
    const next = text[index + 1];
    if (next === undefined || /\s/.test(next)) return tidyTruncatedEnd(slice.slice(0, index + 1).trimEnd());
  }

  // 2) No sentence fits: stop at the last clause comma instead of mid-phrase.
  //    The comma must reach at least a third of the cap, or the summary would
  //    waste most of its budget on an early clause (UI/UX committee K3
  //    follow-up; measured 2026-10-21: every published card lands ≥43, and
  //    only the Galen card sits as low as 60).
  for (let index = slice.length - 1; index >= CLAUSE_FLOOR; index -= 1) {
    const character = slice[index];
    if (character !== "," && character !== "،") continue;
    const next = text[index + 1];
    if (next === undefined || /\s/.test(next)) return withEllipsis(slice.slice(0, index));
  }

  // 3) Otherwise cut on the last word boundary, never stacking "،…" together.
  const wordBoundary = slice.lastIndexOf(" ");
  if (wordBoundary > 0) return withEllipsis(slice.slice(0, wordBoundary));
  return withEllipsis(slice);
}

const META_DESCRIPTION_LIMIT = 155;
const SENTENCE_ENDINGS = new Set([".", "!", "?", "؟", "۔"]);

/**
 * Description for <meta name="description">, Open Graph and anything else a
 * crawler reads: up to two sentences within 155 characters from the approved
 * condition copy, and never carrying the emergency `urgentLead`.
 */
export function getConditionMetaDescription(page: PatientConditionPage): string {
  const text = stripConditionMarkup(page.body);
  if (text.length <= META_DESCRIPTION_LIMIT) return text;

  // Find sentence endings within the limit
  const sentenceEndings: number[] = [];
  for (let index = 0; index < Math.min(text.length, META_DESCRIPTION_LIMIT); index += 1) {
    const character = text[index];
    if (!character || !SENTENCE_ENDINGS.has(character)) continue;
    const next = text[index + 1];
    if (next === undefined || /\s/.test(next)) {
      sentenceEndings.push(index + 1);
    }
  }

  // Up to two sentences within 155 characters
  if (sentenceEndings.length >= 2) {
    return text.slice(0, sentenceEndings[1]).trimEnd();
  }
  if (sentenceEndings.length === 1) {
    return text.slice(0, sentenceEndings[0]).trimEnd();
  }

  // No full sentence fits: cut on a word boundary and mark the truncation.
  const slice = text.slice(0, META_DESCRIPTION_LIMIT);
  const wordBoundary = slice.lastIndexOf(" ");
  if (wordBoundary > 0) return `${slice.slice(0, wordBoundary).trimEnd()}…`;
  return `${slice.slice(0, META_DESCRIPTION_LIMIT - 1).trimEnd()}…`;
}

/**
 * The condition index shared by the home cards and the /conditions list.
 * The optional listing image is rendered only by the aggregated /conditions page.
 *
 * Both surfaces render this array in document order, so a title or body edit
 * in `patientConditions` lands on the home page, the hub page and the
 * condition detail page at once, and both locales keep the same order.
 */
export function getConditionListing(locale: ConditionListingLocale): readonly ConditionListingItem[] {
  return patientConditions.map((condition) => {
    const page = condition[locale];
    return {
      slug: condition.slug,
      title: page.title,
      ...(page.subtitle ? { subtitle: page.subtitle } : {}),
      description: getConditionDescription(page),
      body: page.body,
      ...(page.urgentLead ? { urgentLead: page.urgentLead } : {}),
      ...(page.listingImage ? { listingImage: page.listingImage } : {}),
    };
  });
}
