import { db } from "./index";
import { exams, passages, questions, vocabNotes } from "./schema";
import { count } from "drizzle-orm";

export async function ensureSeeded() {
  const [{ value }] = await db.select({ value: count() }).from(exams);
  if (value > 0) {
    return { seeded: false, message: "Database already populated" };
  }

  // 1. Seed Exams
  const insertedExams = await db
    .insert(exams)
    .values([
      {
        slug: "ptnk-2026",
        title: "Đề Chuyên Anh PTNK 2026–2027 (Chính thức)",
        school: "PTNK – ĐHQG TP.HCM",
        year: 2026,
        difficulty: "C2",
        description:
          "Đề thi tuyển sinh lớp 10 Chuyên Tiếng Anh Trường Phổ thông Năng khiếu (Mã đề 139/306). Đậm chất phân loại với Subjunctive, Đảo ngữ, Idioms hiếm, Guided/Open Cloze học thuật và Sentence Transformation.",
      },
      {
        slug: "ptnk-2025",
        title: "Đề Chuyên Anh PTNK 2025–2026 (Chính thức)",
        school: "PTNK – ĐHQG TP.HCM",
        year: 2025,
        difficulty: "C1+",
        description:
          "Đề chính thức PTNK 2025 với chủ đề đọc sâu về tâm lý học ('Cute Aggression', 'Uncanny Valley') và loạt idioms/phrasal verbs sát hạch tư duy ngữ cảnh.",
      },
      {
        slug: "ptnk-2024",
        title: "Đề Chuyên Anh PTNK 2024–2025 (Tổng hợp)",
        school: "PTNK – ĐHQG TP.HCM",
        year: 2024,
        difficulty: "C1+",
        description:
          "Tuyển chọn câu hỏi Word Formation, Sentence Transformation và Lexico-Grammar từ bộ đề PTNK 2024–2025.",
      },
      {
        slug: "hcm-2025",
        title: "Đề Chuyên Anh Sở TP.HCM 2025–2026 (LHP / TĐN)",
        school: "Sở GD&ĐT TP.HCM",
        year: 2025,
        difficulty: "C1+",
        description:
          "Đề tuyển sinh chuyên Anh vào THPT Chuyên Lê Hồng Phong & Trần Đại Nghĩa năm 2025. Nổi bật với phần Key Word Transformation lồng ghép Idiom & Đảo ngữ.",
      },
      {
        slug: "hcm-2024",
        title: "Đề Chuyên Anh Sở TP.HCM 2024–2025 (LHP / TĐN)",
        school: "Sở GD&ĐT TP.HCM",
        year: 2024,
        difficulty: "C1",
        description:
          "Đề tuyển sinh chuyên Anh Sở TP.HCM 2024 với các câu hỏi Idioms, Phrasal Verbs và Word Forms phân hóa cao.",
      },
      {
        slug: "olympic-30-4",
        title: "Olympic Truyền Thống 30/4 – Khối Chuyên",
        school: "Olympic 30/4",
        year: 2025,
        difficulty: "C2",
        description:
          "Các câu hỏi nâng cao cấp độ HSG khu vực phía Nam (C2): thành ngữ cổ điển, cấu trúc đảo ngữ đặc biệt và diễn đạt học thuật.",
      },
      {
        slug: "custom-bank",
        title: "Kho Tài Liệu Tự Thêm",
        school: "Tài liệu cá nhân",
        year: 2026,
        difficulty: "C1",
        description:
          "Nơi lưu trữ câu hỏi, bài đọc và vốn từ bạn tự nạp thêm trong quá trình ôn luyện chuyên Anh PTNK.",
      },
    ])
    .returning();

  const examMap = Object.fromEntries(insertedExams.map((e) => [e.slug, e.id]));

  // 2. Seed Passages
  const insertedPassages = await db
    .insert(passages)
    .values([
      {
        examId: examMap["ptnk-2026"],
        type: "guided_cloze",
        title: "The Revival of Handwriting in Digital Classrooms",
        topic: "Education & Cognitive Science",
        wordCount: 225,
        sourceNote: "PTNK 2026 Official Paper – Guided Cloze 2 (Q51–60)",
        content: `In many schools, handwriting has begun to make a modest comeback. For years, it was [51] dismissed as a nostalgic skill, likely to be eclipsed by keyboards. Yet recent classroom experiments suggest that putting pen to paper can [52] memory in ways typing often cannot. The point is not to [53] one tool against the other, but to ask which tool best suits a particular task.

When pupils take handwritten notes, they are [54] to compress ideas, deciding what matters before it reaches the page. That act of selection can [55] understanding. By contrast, laptops make it easy to transcribe a lesson word [56] word, a habit that can create the illusion of learning without much processing.

None of this means schools should turn their backs on digital literacy. A child who cannot search responsibly or revise a shared document is at a [57]. But a curriculum that treats handwriting as obsolete may be throwing away a simple [58] for thought. The best classrooms are not those that [59] to old methods or chase every new device; they teach students to choose deliberately. In that sense, the revival of handwriting is less a reactionary move than a reminder that learning is not always [60] by speed.`,
      },
      {
        examId: examMap["ptnk-2026"],
        type: "open_cloze",
        title: "Museums and the Stories Objects Tell",
        topic: "Culture & Heritage",
        wordCount: 215,
        sourceNote: "PTNK 2026 Official Paper – Open Cloze 1 (Q61–70)",
        content: `Every museum tells a story, but the most honest ones admit that their story could have been told otherwise. Objects rarely speak for [61]. They acquire meaning in relation [62] the labels, rooms and routes that surround them. A cracked bowl may be presented [63] evidence of hardship, ingenuity or trade, [64] on the questions curators ask. This does not make museums unreliable; on the [65], it makes their responsibility clearer. Visitors need to know not only what is on [66] but also what has been left out.

In recent years, many museums have begun to invite communities [67] histories were once treated as marginal to help decide how collections should be interpreted. Such collaboration is not always easy. There are arguments over ownership, over painful memories, and over [68] a national institution can ever speak for those it once ignored. Still, the attempt matters. A museum that refuses to revise its story [69] turning heritage into decoration. A museum that listens, by contrast, allows the past to remain alive enough to challenge the present. It asks visitors to see history not as a set of facts over and done with, but as a conversation in which they too have a [70].`,
      },
      {
        examId: examMap["ptnk-2026"],
        type: "reading_mcq",
        title: "A Librarian Reflects on the Value of Public Libraries",
        topic: "Society & Public Institutions",
        wordCount: 540,
        sourceNote: "PTNK 2026 Official Paper – Reading Passage 1",
        content: `Unlike many librarians who always dreamed of standing behind a counter and stamping books, I came to the profession by accident. When I left university with a humanities degree in the 1970s, I had no clue about what I wanted to do with my state-funded higher education. I applied for a job as a gas meter reader which seemed suitable for a working-class lad from a council estate, but at the interview I was told that I was over-qualified and so I became a library assistant instead. I quickly discovered that there wasn't much to the library lark, and if I wanted to get on I would have to become a fully qualified librarian. Armed with my diploma and a burning social conscience, I set out to change the world of public libraries. Nearly 40 years on I have made the smallest of dents in its battleship armour.

But on the way I have met some amazing people. My bosses have mostly been of the keep-your-head-down-and-don't-rock-the-boat variety. Colleagues have ranged from shrinking violets to strident activists who share my passion. And the customers – whom we endearingly call borrowers, like those little people who live under the floor – have come from every walk of life. There is never a dull moment in the life of a public library. We open our doors and anyone can come in, so we never know quite what to expect and every day is very different. One of the most extraordinary things that has happened to me at work was when I was asked to search my central London library for bombs during a terror alert. Fortunately, it was a false alarm. Some of the funniest things include the discovery of a piece of streaky bacon stuck between the pages of a detective novel.

The only regret I have about my long career in public libraries is that I have not been able to convince more librarians that they should be less book-focused and more people-focused; that they should look outward to the community rather than inward to the library; that they should get rid of desks and counters and do more active roving inside the library and outside in the community; and, most important of all, that libraries should be community-led and based on the needs of the public they serve.

What I dislike most about the profession is its insistence on standards of excellence and a rule-bound culture which tends to exclude those for whom public libraries were founded in the first place – the deserving poor and, indeed, the undeserving poor as well. For it is a fact that libraries are used most by those who need them the least (the middle class) and used the least by those who need them the most (the working class). The job has, regrettably, not changed much from when I started out. Libraries have been modernised through technology but their underlying strategies, structures, structures and culture remain the same. We have a plethora of rules and regulations, and the part of my job I dread the most is having to ban someone from the library, because usually they come from the section of society that needs libraries the most.

But this is more than balanced out by the many pleasures of the job, which include helping borrowers to improve the quality of their lives and meet their needs – whether that is for books and information, or helping them to find a job or a roof over their head. Librarians are chronically underpaid but we don't do the job just for the money. More money is always good, but what we really want is recognition from politicians that we are the fourth emergency service. Library closures are low-hanging fruit, yet the tiny amounts that this saves from the public purse are more than outweighed by the costs of increased crime, and worsening health and education outcomes.`,
      },
      {
        examId: examMap["ptnk-2025"],
        type: "reading_mcq",
        title: "Cute Aggression & The Uncanny Valley",
        topic: "Psychology & Human-Robot Interaction",
        wordCount: 510,
        sourceNote: "PTNK 2025 Official Paper – Reading Passages",
        content: `If you've ever had the desire to hug a cute baby or animal super tight, you're part of the approximately 50% of people who experience what psychologists call "cute aggression." A physically enthusiastic response to a chubby one-year-old or a new puppy is just one example of what psychologists call a "dimorphous expression," or an incongruent display of emotion. Without proper context, these urges might seem puzzling, but recent studies show they not only make sense psychologically, but may also serve as an important protective mechanism.

Oriana Aragon, PhD, assistant professor of psychology at Clemson University, began researching dimorphous expression in 2015, testing the hypothesis that people grimace or weep during happy moments instinctively to regulate positive emotions that overwhelm them. Since feeling emotionally and physically overwhelmed isn't sustainable, researchers have long presumed that the brain may respond with a seemingly contradictory expression to "balance" out or shift the individual away from the other, all-encompassing emotion. The sudden desire to squeeze the baby could help regulate that sense of overwhelming cuteness, essentially bringing you down from the "high."

In a separate study in 2018, Aragon found another byproduct of dimorphous responses: something called "motivational orientation," which is our unconscious way of showing not just our emotions, but our intentions to the people around us. Expressing and understanding intent is important because it can help us coordinate actions toward people around us. Moreover, researchers found in a 2009 study that women who viewed images of cute babies exhibited more careful, slow, and deliberate behavior afterward, suggesting cute aggression may act as an adaptive mechanism to activate caretaking behaviors and remind adults of an infant's fragility.

Meanwhile, a parallel psychological phenomenon occurs in our reactions to artificial beings. The "uncanny valley" is a characteristic dip in emotional response that happens when we encounter an entity that is almost, but not quite, human. First hypothesised in 1970 by Japanese roboticist Masahiro Mori, it describes how as robots become more human-like, people find them more appealing than mechanical counterparts—but only up to a point. When they become close to, yet subtly short of, human, observers experience acute discomfort. Only when likeness crosses into near-indistinguishability does the emotional response return to positive. While critics long debated whether this dip was measurable, Maya Mathur and David Reichling studied 80 real-world robots and found the classic rise-dip-rise curve in both physical robots and systematically varied CGI faces.`,
      },
    ])
    .returning();

  const passageMap = Object.fromEntries(
    insertedPassages.map((p) => [p.title, p.id])
  );

  // 3. Seed Questions
  await db.insert(questions).values([
    // ==========================
    // SECTION: IDIOMS & PHRASAL VERBS
    // ==========================
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 1,
      prompt:
        "If you _____ with the shares that you have, it might be your ticket to early retirement.",
      options: [
        { label: "A", text: "stick to your guns" },
        { label: "B", text: "play your cards right" },
        { label: "C", text: "follow your nose" },
        { label: "D", text: "throw your hat in the ring" },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. play your cards right",
      explanation:
        "'play your cards right' = hành động khôn ngoan, tận dụng tốt lợi thế đang có để đạt thành công. 'stick to your guns' = giữ vững lập trường; 'follow your nose' = đi thẳng / làm theo trực giác; 'throw your hat in the ring' = tham gia tranh cử/ứng tuyển.",
      tags: ["Idiom", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 2,
      prompt:
        "With no major releases _____, the media company decided to lay off a portion of its staff.",
      options: [
        { label: "A", text: "in the offing" },
        { label: "B", text: "in the balance" },
        { label: "C", text: "on the back burner" },
        { label: "D", text: "against the grain" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. in the offing",
      explanation:
        "'in the offing' = sắp xảy ra, sắp tới trong tương lai gần (likely to happen soon). 'in the balance' = đang ở thế bấp bênh chưa ngã ngũ; 'on the back burner' = tạm gác lại; 'against the grain' = trái với lẽ thường/bản chất.",
      tags: ["Idiom", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 3,
      prompt:
        "In preparation for a large incoming shipment, warehouse workers were instructed to _____.",
      options: [
        { label: "A", text: "bridge the gaps" },
        { label: "B", text: "clear the decks" },
        { label: "C", text: "cut corners" },
        { label: "D", text: "draw lines" },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. clear the decks",
      explanation:
        "'clear the decks' = dọn dẹp, thu xếp mọi thứ sẵn sàng cho một sự kiện/nhiệm vụ lớn sắp tới (nghĩa đen lẫn nghĩa bóng trong kho bãi). 'cut corners' = làm ẩu để tiết kiệm thời gian/chi phí.",
      tags: ["Idiom", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 4,
      prompt:
        "Surrounded at Dien Bien Phu with their supply lifelines severed, the French forces were _____.",
      options: [
        { label: "A", text: "out on a limb" },
        { label: "B", text: "on a hiding to nothing" },
        { label: "C", text: "in the doldrums" },
        { label: "D", text: "digging their own grave" },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. on a hiding to nothing",
      explanation:
        "'on a hiding to nothing' = ở thế chắc chắn thất bại, làm việc vô vọng không có cơ hội thắng. 'out on a limb' = ở thế cô lập/dễ bị công kích do giữ quan điểm khác biệt; 'in the doldrums' = chán nản, trì trệ.",
      tags: ["Idiom", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 5,
      prompt:
        "Realizing that his matcha-flavored dog food venture had completely failed, the entrepreneur chose to _____.",
      options: [
        { label: "A", text: "burn his boats" },
        { label: "B", text: "bide his time" },
        { label: "C", text: "cut his losses" },
        { label: "D", text: "raise his stakes" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. cut his losses",
      explanation:
        "'cut one's losses' = ngừng đầu tư/dừng lại một dự án đang thua lỗ trước khi thiệt hại nặng hơn. 'burn one's boats' = chặt đường lui; 'bide one's time' = kiên nhẫn chờ thời cơ.",
      tags: ["Idiom", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 6,
      prompt:
        "Jerry's coach _____ for failing to defend his champion title.",
      options: [
        { label: "A", text: "phased him out" },
        { label: "B", text: "passed him up" },
        { label: "C", text: "wrote him off" },
        { label: "D", text: "ruled him out" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. wrote him off",
      explanation:
        "'write somebody off' = đánh giá thấp, gạt tên ai khỏi danh sách tiềm năng / coi như hết cơ hội thành công. 'phase out' = loại bỏ dần; 'pass up' = bỏ lỡ cơ hội; 'rule out' = loại trừ khả năng.",
      tags: ["Phrasal Verb", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 7,
      prompt:
        "The executive requires his assistant to run all sorts of _____ for him, including getting his laundry, picking up his children from school, and walking his dog.",
      options: [
        { label: "A", text: "errands" },
        { label: "B", text: "menial tasks" },
        { label: "C", text: "odd jobs" },
        { label: "D", text: "gigs" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. errands",
      explanation:
        "Collocation cố định: 'run errands (for someone)' = chạy việc vặt (giặt ủi, đón con, mua đồ lặt vặt...).",
      tags: ["Collocation", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2025"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 8,
      prompt:
        "_____ her better judgment, Maya agreed to co-sign the loan for her unreliable cousin.",
      options: [
        { label: "A", text: "Against" },
        { label: "B", text: "Contrary" },
        { label: "C", text: "Opposed" },
        { label: "D", text: "Behind" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. Against",
      explanation:
        "Idiom cố định: 'against one's better judgment' = làm điều mà lý trí mách bảo là không nên, trái với suy xét khôn ngoan của bản thân.",
      tags: ["Idiom", "PTNK 2025"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2025"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 9,
      prompt:
        "Before signing any binding freelance contract, you should always _____ so you don't miss hidden penalty clauses.",
      options: [
        { label: "A", text: "call the shots" },
        { label: "B", text: "toe the line" },
        { label: "C", text: "read the fine print" },
        { label: "D", text: "face the music" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. read the fine print",
      explanation:
        "'read the fine print' = đọc kỹ các điều khoản chi tiết (thường in chữ nhỏ và dễ chứa ràng buộc bất lợi) trong hợp đồng.",
      tags: ["Idiom", "PTNK 2025"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2025"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 10,
      prompt:
        "The initial draft of the urban renewal plan was far too vague, so the board asked the architects to _____ the budget section.",
      options: [
        { label: "A", text: "iron out" },
        { label: "B", text: "flesh out" },
        { label: "C", text: "weed out" },
        { label: "D", text: "phase out" },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. flesh out",
      explanation:
        "'flesh out' = bổ sung chi tiết, phát triển ý tưởng sơ khai cho đầy đặn, cụ thể hơn. 'iron out' = giải quyết khúc mắc nhỏ; 'weed out' = loại bỏ phần yếu kém.",
      tags: ["Phrasal Verb", "PTNK 2025"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2025"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 11,
      prompt:
        "Having ignored every safety warning on the construction site for months, the contractor really _____ when the authorities revoked his licence.",
      options: [
        { label: "A", text: "made off with it" },
        { label: "B", text: "called it a day" },
        { label: "C", text: "rose to the occasion" },
        { label: "D", text: "had it coming" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. had it coming",
      explanation:
        "'have it coming (to one)' = đáng bị như vậy, gieo gió gặt bão vì hành động sai trái trước đó.",
      tags: ["Idiom", "PTNK 2025"],
      difficulty: "C1+",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "idioms",
      subType: "mcq",
      orderIndex: 12,
      prompt:
        "Anyone who invests their life savings in an unverified crypto scheme without researching it first must have _____.",
      options: [
        { label: "A", text: "taken leave of their senses" },
        { label: "B", text: "come to a head" },
        { label: "C", text: "taken it in their stride" },
        { label: "D", text: "kept their nose to the grindstone" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. taken leave of their senses",
      explanation:
        "'take leave of one's senses' = mất trí, hành động thiếu suy nghĩ tỉnh táo (xuất hiện trong đề Chuyên Anh Sở TP.HCM 2024–2025).",
      tags: ["Idiom", "Sở TP.HCM"],
      difficulty: "C2",
    },

    // ==========================
    // SECTION: LEXICO-GRAMMAR
    // ==========================
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 1,
      prompt:
        "The law requires that this factory _____ the machines every week.",
      options: [
        { label: "A", text: "have an engineer to inspect" },
        { label: "B", text: "has an engineer to inspect" },
        { label: "C", text: "has an engineer inspect" },
        { label: "D", text: "have an engineer inspect" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. have an engineer inspect",
      explanation:
        "Kết hợp 2 điểm ngữ pháp kinh điển PTNK: (1) Thức giả định (Subjunctive): 'require that S + (should) + V-bare' → dùng 'have' (không chia 'has'); (2) Thể sai khiến chủ động (Causative): 'have someone do something' (không có 'to').",
      tags: ["Subjunctive", "Causative", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 2,
      prompt:
        "_____ a medic present at the scene of the accident, the victim would not have survived.",
      options: [
        { label: "A", text: "Had it been for" },
        { label: "B", text: "Were there not" },
        { label: "C", text: "Were it not for" },
        { label: "D", text: "Had there not been" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. Had there not been",
      explanation:
        "Đảo ngữ câu điều kiện loại 3 (hoặc hỗn hợp) với chủ ngữ giả 'there': mệnh đề chính dùng 'would not have survived' (quá khứ) nên mệnh đề điều kiện phải là 'If there had not been...' → đảo ngữ thành 'Had there not been...'. Lưu ý bẫy A ('Had it been for' thiếu 'not') và C ('Were it not for' là loại 2).",
      tags: ["Conditional Inversion", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 3,
      prompt:
        "_____, the movie was panned by critics as formulaic and lacking in substance.",
      options: [
        { label: "A", text: "Commercially successful though was the film" },
        { label: "B", text: "Successfully commercial though the film was" },
        { label: "C", text: "Commercially successful though the film was" },
        { label: "D", text: "Successfully commercial though was the film" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. Commercially successful though the film was",
      explanation:
        "Đảo ngữ nhượng bộ: 'Adv + Adj + as/though + S + V' (không đảo trợ động từ trước chủ ngữ!). 'Commercially' (trạng từ) bổ nghĩa cho 'successful' (tính từ), đứng trước 'though the film was'.",
      tags: ["Concessive Inversion", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 4,
      prompt:
        "Not until the files were declassified decades later _____ the true extent of the criminal operation.",
      options: [
        { label: "A", text: "did the public realize" },
        { label: "B", text: "were the public realizing" },
        { label: "C", text: "that the public realized" },
        { label: "D", text: "had the public realized" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. did the public realize",
      explanation:
        "Đảo ngữ với 'Not until + mệnh đề quá khứ + trợ động từ + S + V-bare': hành động nhận ra diễn ra ngay sau khi tài liệu được giải mật, nên dùng thì quá khứ đơn đảo ngữ 'did the public realize'.",
      tags: ["Inversion", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 5,
      prompt:
        "Sabrina wrote down 'baking soda for mom' on her shopping list, lest in her hurry she _____ it.",
      options: [
        { label: "A", text: "forgets" },
        { label: "B", text: "will forget" },
        { label: "C", text: "forgot" },
        { label: "D", text: "forget" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. forget",
      explanation:
        "Cấu trúc 'lest + S + (should) + V-bare' = vì sợ rằng, kẻo mà. Đây là câu bẫy thức giả định rất đặc trưng của PTNK.",
      tags: ["Subjunctive", "lest", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 6,
      prompt:
        "The university is offering grants in astrophysics, _____ have to be women currently pursuing a PhD program.",
      options: [
        { label: "A", text: "the recipients of which" },
        { label: "B", text: "the recipients of those" },
        { label: "C", text: "which the recipients for them" },
        { label: "D", text: "of that the recipients" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. the recipients of which",
      explanation:
        "Mệnh đề quan hệ không xác định với cụm danh từ + giới từ: 'the recipients of which' (= the recipients of these grants). Không dùng 'that' hay 'those' sau dấu phẩy để nối mệnh đề quan hệ.",
      tags: ["Relative Clause", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 7,
      prompt:
        "Our dean announced extra funding for the faculty, only _____ it withdrawn two weeks later.",
      options: [
        { label: "A", text: "having had" },
        { label: "B", text: "by having" },
        { label: "C", text: "having" },
        { label: "D", text: "to have" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. to have",
      explanation:
        "'only to + V-bare' diễn tả một kết quả bất ngờ, trớ trêu hoặc đáng thất vọng ngay sau hành động trước ('...nhưng rồi rốt cuộc lại bị rút lại hai tuần sau đó').",
      tags: ["Infinitive of Result", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 8,
      prompt:
        "The documentary was criticised not so much for what it said _____ for what it left unsaid.",
      options: [
        { label: "A", text: "and" },
        { label: "B", text: "but" },
        { label: "C", text: "as" },
        { label: "D", text: "than" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. as",
      explanation:
        "Cấu trúc song hành cố định: 'not so much A as B' = không phải A mà đúng hơn là B.",
      tags: ["Correlative Conjunction", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 9,
      prompt:
        "For basing their argument on _____ evidence rather than verified documentation, the plaintiff's civil lawsuit was dismissed.",
      options: [
        { label: "A", text: "incidental" },
        { label: "B", text: "hypothetical" },
        { label: "C", text: "anecdotal" },
        { label: "D", text: "accidental" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. anecdotal",
      explanation:
        "'anecdotal evidence' = bằng chứng giai thoại/truyền miệng (dựa trên lời kể cá nhân thay vì tài liệu xác thực/thống kê khoa học).",
      tags: ["Collocation", "Vocabulary", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "lexico_grammar",
      subType: "mcq",
      orderIndex: 10,
      prompt:
        "_____ is comfortable with relocating the fragile fresco.",
      options: [
        { label: "A", text: "Both the restoration experts and the museum curator" },
        { label: "B", text: "The restoration experts as well as the museum curator" },
        { label: "C", text: "Either the museum curator or the restoration experts" },
        { label: "D", text: "Neither the restoration experts nor the museum curator" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. Neither the restoration experts nor the museum curator",
      explanation:
        "Hòa hợp chủ vị (Subject-Verb Agreement): động từ chính là số ít ('is'). Với 'Neither A nor B' / 'Either A or B', động từ chia theo chủ ngữ gần nhất (B = 'the museum curator' → số ít). C sai vì B là 'experts' (số nhiều); B sai vì 'A as well as B' chia theo A ('experts' → số nhiều); A luôn số nhiều.",
      tags: ["Subject-Verb Agreement", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2024"],
      sectionType: "lexico_grammar",
      subType: "word_form",
      orderIndex: 11,
      prompt:
        "Data journalists often rely on compelling _____ to summarize complex census figures at a glance. (GRAPH)",
      keyword: "GRAPH",
      acceptedAnswers: ["infographics"],
      displayAnswer: "infographics",
      explanation:
        "Đề PTNK 2024 Q81: từ gốc GRAPH → 'infographics' (đồ họa thông tin, dạng số nhiều không có mạo từ đứng trước). Một cú bẫy kinh điển vì thí sinh hay điền 'graphics' hoặc 'graphs'.",
      tags: ["Word Formation", "PTNK 2024"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2024"],
      sectionType: "lexico_grammar",
      subType: "word_form",
      orderIndex: 12,
      prompt:
        "Manual transcription of thousands of lab records proved highly _____ and time-consuming. (ERROR)",
      keyword: "ERROR",
      acceptedAnswers: ["error-prone"],
      displayAnswer: "error-prone",
      explanation:
        "Đề PTNK 2024 Q87: tính từ ghép 'error-prone' = dễ mắc sai sót. Cần đọc logic câu ('and time-consuming') để nhận ra cần tính từ ghép chỉ nhược điểm.",
      tags: ["Word Formation", "Compound Adjective", "PTNK 2024"],
      difficulty: "C2",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "lexico_grammar",
      subType: "word_form",
      orderIndex: 13,
      prompt:
        "The committee concluded that the treaty was not as _____ as the diplomats had initially claimed. (CUT)",
      keyword: "CUT",
      acceptedAnswers: ["cut-and-dried", "cut and dried"],
      displayAnswer: "cut-and-dried",
      explanation:
        "Đề Chuyên Anh Sở TP.HCM 2025 (Word Forms Q6): 'cut-and-dried' (hoặc 'cut and dried') = rõ ràng, đã được định đoạt xong xuôi, không còn tranh cãi.",
      tags: ["Word Formation", "Idiom", "Sở TP.HCM 2025"],
      difficulty: "C2",
    },
    {
      examId: examMap["hcm-2024"],
      sectionType: "lexico_grammar",
      subType: "word_form",
      orderIndex: 14,
      prompt:
        "Over the decades, the coastline shifted so _____ that few local residents noticed the erosion. (PERCEIVE)",
      keyword: "PERCEIVE",
      acceptedAnswers: ["imperceptibly"],
      displayAnswer: "imperceptibly",
      explanation:
        "Đề Chuyên Anh Sở TP.HCM 2024 (Word Forms Q6): Cần trạng từ mang nghĩa phủ định bổ nghĩa cho 'shifted' để khớp với 'few local residents noticed' → 'imperceptibly' (một cách khó nhận thấy, dần dần không thể cảm nhận).",
      tags: ["Word Formation", "Sở TP.HCM 2024"],
      difficulty: "C1+",
    },

    // ==========================
    // SECTION: REWRITE SENTENCES (IDIOMS, PHRASAL VERBS & STRUCTURES)
    // ==========================
    {
      examId: examMap["ptnk-2026"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 1,
      prompt:
        "The fraudster was given the maximum prison sentence as a warning to others.",
      keyword: "EXAMPLE",
      rewritePrefix: "The fraudster",
      rewriteSuffix: "with the maximum prison sentence.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "was made an example of",
        "had an example made of him",
      ],
      displayAnswer: "was made an example of",
      explanation:
        "Idiom cố định: 'make an example of someone' = trừng phạt ai thật nặng để làm gương răn đe người khác. Chuyển sang bị động: 'The fraudster was made an example of...'",
      tags: ["Idiom", "Passive", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 2,
      prompt:
        "The children were so tired that they fell asleep almost immediately.",
      keyword: "EXHAUSTION",
      rewritePrefix: "Such",
      rewriteSuffix: "like a light.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "was the children's exhaustion that they went out",
        "was the children's exhaustion that they were out",
        "was their exhaustion that the children went out",
        "was their exhaustion that the children were out",
      ],
      displayAnswer: "was the children's exhaustion that they went out",
      explanation:
        "Kết hợp Đảo ngữ với 'Such' + Idiom 'go out / be out like a light' (ngủ thiếp đi ngay lập tức). Công thức: 'Such + be + Noun Phrase + that + S + V'.",
      tags: ["Inversion", "Idiom", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 3,
      prompt: "It seemed to me that they already knew each other.",
      keyword: "ACQUAINTED",
      rewritePrefix: "I was under",
      rewriteSuffix: "",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "the impression that they were already acquainted",
        "the impression they were already acquainted",
        "the impression that they had been acquainted",
      ],
      displayAnswer: "the impression that they were already acquainted",
      explanation:
        "Cấu trúc cố định: 'be under the impression (that)...' = có cảm tưởng/nghĩ rằng... + 'be acquainted (with each other)' = quen biết nhau.",
      tags: ["Collocation", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 4,
      prompt:
        "Catherine never thought of paying for her medical bills with her children's money.",
      keyword: "COVER",
      rewritePrefix: "It never crossed",
      rewriteSuffix: "with her children's money.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "Catherine's mind to cover her medical bills",
        "her mind to cover her medical bills",
      ],
      displayAnswer: "Catherine's mind to cover her medical bills",
      explanation:
        "Idiom: 'It never crossed someone's mind to do sth' = ai đó chưa từng mảy may nghĩ tới việc làm gì + Collocation 'cover medical bills' = trang trải viện phí.",
      tags: ["Idiom", "Collocation", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 5,
      prompt:
        "Americans are disappointed with the fact that their taxes are paying for foreign wars.",
      keyword: "DISMAY",
      rewritePrefix: "Much to the Americans'",
      rewriteSuffix: "the bill for foreign wars.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "dismay, their taxes are footing",
        "dismay their taxes are footing",
        "dismay, their tax money is footing",
      ],
      displayAnswer: "dismay, their taxes are footing",
      explanation:
        "Kết hợp cụm 'Much to one's dismay' (trước sự thất vọng lớn của ai) + Idiom 'foot the bill (for sth)' = phải chi trả hóa đơn/chi phí cho việc gì.",
      tags: ["Idiom", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 6,
      prompt:
        "Plastic surgery changed Jim's looks to the point that we do not recognize him anymore.",
      keyword: "RECOGNITION",
      rewritePrefix: "Jim's looks",
      rewriteSuffix: "to plastic surgery.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "have changed beyond recognition due",
        "were changed beyond recognition due",
        "altered beyond recognition owing",
        "have been altered beyond recognition due",
      ],
      displayAnswer: "have changed beyond recognition due",
      explanation:
        "Collocation/Idiom: 'change / alter beyond recognition' = thay đổi đến mức không thể nhận ra + 'due to / owing to' = do/nhờ.",
      tags: ["Collocation", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2024"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 7,
      prompt:
        "Women often feel offended when people ask them about their age.",
      keyword: "EXCEPTION",
      rewritePrefix: "Women may",
      rewriteSuffix: "about their age.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "take exception to being asked",
        "take exception to people asking them",
      ],
      displayAnswer: "take exception to being asked",
      explanation:
        "Idiom rất hay gặp ở PTNK & Sở TP.HCM: 'take exception to (doing) sth' = phật ý, bất bình trước việc gì (lưu ý 'to' là giới từ nên đi với V-ing/being V3).",
      tags: ["Idiom", "Gerund", "PTNK 2024"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2024"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 8,
      prompt:
        "The fact that he recently bought a property is completely irrelevant to any potential involvement in fraud.",
      keyword: "BEARING",
      rewritePrefix: "His recent purchase of a property",
      rewriteSuffix: "any potential involvement in fraud.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "has no bearing on",
        "bears no relation — wait no: has no bearing whatsoever on",
      ].slice(0, 1).concat(["has no bearing whatsoever on"]),
      displayAnswer: "has no bearing on",
      explanation:
        "Cấu trúc học thuật: 'have no bearing on sth' = không có liên quan hay ảnh hưởng gì tới vấn đề gì.",
      tags: ["Collocation", "PTNK 2024"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2024"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 9,
      prompt:
        "He is finding it very hard to accept the death of his wife.",
      keyword: "TERMS",
      rewritePrefix: "He is finding it difficult to",
      rewriteSuffix: "of his wife.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "come to terms with the passing",
        "come to terms with the death",
      ],
      displayAnswer: "come to terms with the passing",
      explanation:
        "Idiom/Phrasal idiom: 'come to terms with sth' = dần chấp nhận một sự thật đau buồn hoặc khó khăn.",
      tags: ["Idiom", "Phrasal Verb", "PTNK 2024"],
      difficulty: "C1",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 10,
      prompt:
        "If the charity were not lacking in funding, it wouldn't be in such a terrible financial situation.",
      keyword: "STRAITS",
      rewritePrefix: "Were the charity not lacking in funding,",
      rewriteSuffix: "",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "it would not be in dire straits",
        "it wouldn't be in dire straits",
      ],
      displayAnswer: "it would not be in dire straits",
      explanation:
        "Đề Sở TP.HCM 2025: Đảo ngữ điều kiện loại 2 'Were S not...' + Idiom 'in dire straits' = ở trong tình cảnh vô cùng ngặt nghèo, túng quẫn.",
      tags: ["Idiom", "Inversion", "Sở TP.HCM 2025"],
      difficulty: "C2",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 11,
      prompt:
        "Even though the company tried hard to hide the scandal, it was eventually revealed.",
      keyword: "LID",
      rewritePrefix: "Much as the company tried to",
      rewriteSuffix: "at last.",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "keep a lid on the scandal, it came out",
        "keep the lid on the scandal, it came out",
        "keep a lid on the scandal, it got out",
        "keep the lid on the scandal, it got out",
      ],
      displayAnswer: "keep a lid on the scandal, it came out",
      explanation:
        "Đề Sở TP.HCM 2025: 'Much as + S + V' (Mặc dù...) + Idiom 'keep a/the lid on sth' (giữ bí mật, ém nhẹm chuyện gì) + Phrasal verb 'come out / get out' (bị phanh phui, lộ ra).",
      tags: ["Idiom", "Phrasal Verb", "Concessive", "Sở TP.HCM 2025"],
      difficulty: "C2",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 12,
      prompt:
        "We immediately liked the city the moment we arrived at the main square.",
      keyword: "FANCY",
      rewritePrefix: "The city",
      rewriteSuffix: "foot in the main square.",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "took our fancy the moment we set",
        "caught our fancy the moment we set",
      ],
      displayAnswer: "took our fancy the moment we set",
      explanation:
        "Đề Sở TP.HCM 2025: 'take/catch someone's fancy' = khiến ai đó thích thú ngay + 'set foot in...' = đặt chân tới đâu.",
      tags: ["Idiom", "Collocation", "Sở TP.HCM 2025"],
      difficulty: "C1+",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 13,
      prompt:
        "There are one million unemployed in the city, and many of them are trying as hard as possible to earn just enough to survive.",
      keyword: "ENDS",
      rewritePrefix: "There are one million unemployed in the city,",
      rewriteSuffix: "meet.",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "many of whom are going all out to make ends",
        "many of whom are trying their best to make ends",
      ],
      displayAnswer: "many of whom are going all out to make ends",
      explanation:
        "Đề Sở TP.HCM 2025: Mệnh đề quan hệ 'many of whom' + Phrasal verb 'go all out to V' (dốc toàn lực) + Idiom 'make ends meet' (kiếm đủ tiền trang trải cuộc sống).",
      tags: ["Idiom", "Phrasal Verb", "Relative Clause", "Sở TP.HCM 2025"],
      difficulty: "C1+",
    },
    {
      examId: examMap["hcm-2025"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 14,
      prompt:
        "Instead of getting annoyed by Jack's behaviour, she stayed completely calm.",
      keyword: "HEAD",
      rewritePrefix: "Far from being irritated by Jack's behaviour,",
      rewriteSuffix: "",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "she kept a cool head",
        "she managed to keep a cool head",
      ],
      displayAnswer: "she kept a cool head",
      explanation:
        "Đề Sở TP.HCM 2025: 'Far from V-ing' (Không những không...) + Idiom 'keep a cool head' = giữ bình tĩnh, giữ cái đầu lạnh.",
      tags: ["Idiom", "Sở TP.HCM 2025"],
      difficulty: "C1",
    },
    {
      examId: examMap["hcm-2024"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 15,
      prompt:
        "Almost every single day, we stay up very late studying for the final exam.",
      keyword: "OIL",
      rewritePrefix: "Hardly a day",
      rewriteSuffix: "for the final exam.",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "goes by without our burning the midnight oil",
        "goes by without us burning the midnight oil",
        "passes without our burning the midnight oil",
        "passes without us burning the midnight oil",
      ],
      displayAnswer: "goes by without our burning the midnight oil",
      explanation:
        "Đề Sở TP.HCM 2024: 'Hardly a day goes by without (one's) V-ing' (hiếm có ngày nào trôi qua mà không...) + Phrasal verb 'go by' + Idiom 'burn the midnight oil' (thức khuya học tập/làm việc).",
      tags: ["Idiom", "Phrasal Verb", "Sở TP.HCM 2024"],
      difficulty: "C1+",
    },
    {
      examId: examMap["olympic-30-4"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 16,
      prompt:
        "I will never regret telling the truth plainly and directly.",
      keyword: "SPADE",
      rewritePrefix: "Not once",
      rewriteSuffix: "",
      minWords: 3,
      maxWords: 10,
      acceptedAnswers: [
        "will I regret calling a spade a spade",
        "shall I regret calling a spade a spade",
      ],
      displayAnswer: "will I regret calling a spade a spade",
      explanation:
        "Olympic 30/4: Đảo ngữ với 'Not once + trợ động từ + S + V' + Idiom 'call a spade a spade' = nói thẳng, có sao nói vậy không vòng vo.",
      tags: ["Idiom", "Inversion", "Olympic 30/4"],
      difficulty: "C2",
    },
    {
      examId: examMap["olympic-30-4"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 17,
      prompt:
        "It was Jane who came up with the idea for the sales promotion.",
      keyword: "BRAINS",
      rewritePrefix: "Jane",
      rewriteSuffix: "the sales promotion.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: ["was the brains behind"],
      displayAnswer: "was the brains behind",
      explanation:
        "Olympic 30/4: Idiom 'be the brains behind sth' = là bộ óc/người đứng sau khởi xướng ý tưởng cho một kế hoạch hay dự án.",
      tags: ["Idiom", "Olympic 30/4"],
      difficulty: "C1+",
    },
    {
      examId: examMap["olympic-30-4"],
      sectionType: "rewrite",
      subType: "rewrite_keyword",
      orderIndex: 18,
      prompt:
        "My father has not been feeling well over the past few days.",
      keyword: "WEATHER",
      rewritePrefix: "My father has been",
      rewriteSuffix: "these past few days.",
      minWords: 3,
      maxWords: 8,
      acceptedAnswers: [
        "feeling under the weather",
        "a bit under the weather",
        "feeling a bit under the weather",
      ],
      displayAnswer: "feeling under the weather",
      explanation:
        "Olympic 30/4: Idiom kinh điển 'feel / be under the weather' = cảm thấy hơi mệt, không được khỏe.",
      tags: ["Idiom", "Olympic 30/4"],
      difficulty: "B2+",
    },

    // ==========================
    // SECTION: READING PASSAGE 1 (PTNK 2026 GUIDED CLOZE - 10 Qs)
    // ==========================
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 51,
      prompt: "Blank [51]: For years, it was _____ dismissed as a nostalgic skill...",
      options: [
        { label: "A", text: "totally" },
        { label: "B", text: "utterly" },
        { label: "C", text: "summarily" },
        { label: "D", text: "superficially" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. summarily",
      explanation:
        "Collocation chuẩn: 'summarily dismissed' = bị bác bỏ/gạt phắt đi một cách vội vã không xem xét kỹ lưỡng.",
      tags: ["Guided Cloze", "Collocation", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 52,
      prompt: "Blank [52]: ...putting pen to paper can _____ memory in ways typing often cannot.",
      options: [
        { label: "A", text: "restore" },
        { label: "B", text: "retrieve" },
        { label: "C", text: "reinforce" },
        { label: "D", text: "recollect" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. reinforce",
      explanation:
        "'reinforce memory' = củng cố, tăng cường trí nhớ. 'retrieve/recollect' đi với thông tin đã lưu chứ không dùng với danh từ 'memory' theo nghĩa làm mạnh thêm.",
      tags: ["Guided Cloze", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 53,
      prompt: "Blank [53]: The point is not to _____ one tool against the other...",
      options: [
        { label: "A", text: "pit" },
        { label: "B", text: "position" },
        { label: "C", text: "plant" },
        { label: "D", text: "place" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. pit",
      explanation:
        "Collocation/Phrasal structure: 'pit A against B' = đặt A vào thế đối đầu/cạnh tranh với B.",
      tags: ["Guided Cloze", "Collocation", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 54,
      prompt: "Blank [54]: When pupils take handwritten notes, they are _____ to compress ideas...",
      options: [
        { label: "A", text: "prompted" },
        { label: "B", text: "permitted" },
        { label: "C", text: "prohibited" },
        { label: "D", text: "forced" },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. prompted",
      explanation:
        "'be prompted to do sth' = được thúc đẩy/gợi mở làm điều gì một cách tự nhiên (hợp sắc thái hơn 'forced' mang nghĩa cưỡng ép).",
      tags: ["Guided Cloze", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 55,
      prompt: "Blank [55]: That act of selection can _____ understanding.",
      options: [
        { label: "A", text: "extend" },
        { label: "B", text: "inflate" },
        { label: "C", text: "deepen" },
        { label: "D", text: "enlarge" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. deepen",
      explanation:
        "Collocation chuẩn học thuật: 'deepen understanding' = đào sâu sự thấu hiểu.",
      tags: ["Guided Cloze", "Collocation", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 56,
      prompt: "Blank [56]: ...transcribe a lesson word _____ word...",
      options: [
        { label: "A", text: "by" },
        { label: "B", text: "over" },
        { label: "C", text: "for" },
        { label: "D", text: "in" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. for",
      explanation:
        "Cụm cố định: 'word for word' = nguyên văn từng chữ một (khác với 'word by word' = từng từ một cách chậm rãi).",
      tags: ["Guided Cloze", "Idiom", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 57,
      prompt: "Blank [57]: A child who cannot search responsibly or revise a shared document is at a _____.",
      options: [
        { label: "A", text: "drawback" },
        { label: "B", text: "deficit" },
        { label: "C", text: "disadvantage" },
        { label: "D", text: "downfall" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. disadvantage",
      explanation:
        "Cụm giới từ cố định: 'at a disadvantage' = ở thế bất lợi.",
      tags: ["Guided Cloze", "Collocation", "PTNK 2026"],
      difficulty: "B2+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 58,
      prompt: "Blank [58]: ...may be throwing away a simple _____ for thought.",
      options: [
        { label: "A", text: "substitute" },
        { label: "B", text: "shortcut" },
        { label: "C", text: "shelter" },
        { label: "D", text: "scaffold" },
      ],
      acceptedAnswers: ["D"],
      displayAnswer: "D. scaffold",
      explanation:
        "'scaffold for thought' = khung nâng đỡ cho tư duy (ẩn dụ trong giáo dục: scaffolding = sự hỗ trợ cấu trúc cho quá trình nhận thức).",
      tags: ["Guided Cloze", "Metaphor", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 59,
      prompt: "Blank [59]: The best classrooms are not those that _____ to old methods...",
      options: [
        { label: "A", text: "commit" },
        { label: "B", text: "cling" },
        { label: "C", text: "affix" },
        { label: "D", text: "abide" },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. cling",
      explanation:
        "Phrasal verb: 'cling to sth' = bám víu, khư khư giữ lấy (cái cũ). 'abide' đi với 'by', 'commit' thường không dùng sắc thái bám víu tiêu cực đối lập 'chase every new device'.",
      tags: ["Guided Cloze", "Phrasal Verb", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["The Revival of Handwriting in Digital Classrooms"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 60,
      prompt: "Blank [60]: ...a reminder that learning is not always _____ by speed.",
      options: [
        { label: "A", text: "exceeded" },
        { label: "B", text: "exacerbated" },
        { label: "C", text: "enriched" },
        { label: "D", text: "accelerated" },
      ],
      acceptedAnswers: ["C"],
      displayAnswer: "C. enriched",
      explanation:
        "'learning is not always enriched by speed' = việc học không phải lúc nào cũng trở nên sâu sắc/phong phú hơn nhờ tốc độ nhanh (trái với ý 'accelerated' là tăng tốc đơn thuần).",
      tags: ["Guided Cloze", "PTNK 2026"],
      difficulty: "C1+",
    },

    // ==========================
    // SECTION: READING PASSAGE 2 (PTNK 2026 OPEN CLOZE - 10 Qs)
    // ==========================
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 61,
      prompt: "Blank [61]: Objects rarely speak for _____.",
      acceptedAnswers: ["themselves"],
      displayAnswer: "themselves",
      explanation:
        "Cụm cố định: 'speak for themselves' = tự nói lên ý nghĩa/giá trị của mình.",
      tags: ["Open Cloze", "PTNK 2026"],
      difficulty: "B2+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 62,
      prompt: "Blank [62]: They acquire meaning in relation _____ the labels, rooms and routes...",
      acceptedAnswers: ["to"],
      displayAnswer: "to",
      explanation:
        "Giới từ ghép: 'in relation to' = trong mối tương quan với.",
      tags: ["Open Cloze", "PTNK 2026"],
      difficulty: "B2+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 63,
      prompt: "Blank [63]: A cracked bowl may be presented _____ evidence of hardship...",
      acceptedAnswers: ["as"],
      displayAnswer: "as",
      explanation:
        "'be presented as sth' = được trình bày/diễn giải như là...",
      tags: ["Open Cloze", "PTNK 2026"],
      difficulty: "B2+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 64,
      prompt: "Blank [64]: ...ingenuity or trade, _____ on the questions curators ask.",
      acceptedAnswers: ["depending"],
      displayAnswer: "depending",
      explanation:
        "Cụm phân từ: 'depending on...' = tùy thuộc vào...",
      tags: ["Open Cloze", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 65,
      prompt: "Blank [65]: ...; on the _____, it makes their responsibility clearer.",
      acceptedAnswers: ["contrary"],
      displayAnswer: "contrary",
      explanation:
        "Từ nối đối lập: 'on the contrary' = trái lại.",
      tags: ["Open Cloze", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 66,
      prompt: "Blank [66]: Visitors need to know not only what is on _____ but also what has been left out.",
      acceptedAnswers: ["display", "show", "view", "exhibit"],
      displayAnswer: "display",
      explanation:
        "Collocation bảo tàng: 'on display / on show / on view' = được trưng bày.",
      tags: ["Open Cloze", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 67,
      prompt: "Blank [67]: ...invite communities _____ histories were once treated as marginal...",
      acceptedAnswers: ["whose"],
      displayAnswer: "whose",
      explanation:
        "Đại từ quan hệ sở hữu: 'communities whose histories...' = các cộng đồng mà lịch sử của họ...",
      tags: ["Open Cloze", "Relative Clause", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 68,
      prompt: "Blank [68]: ...and over _____ a national institution can ever speak for those it once ignored.",
      acceptedAnswers: ["whether"],
      displayAnswer: "whether",
      explanation:
        "Sau giới từ 'over' + mệnh đề danh ngữ nghi vấn có sắc thái nghi ngờ ('ever'): dùng 'whether' (không dùng 'if' sau giới từ).",
      tags: ["Open Cloze", "Noun Clause", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 69,
      prompt: "Blank [69]: A museum that refuses to revise its story _____ turning heritage into decoration.",
      acceptedAnswers: ["risks"],
      displayAnswer: "risks",
      explanation:
        "Cấu trúc 'risk + V-ing' = đối mặt với nguy cơ làm điều gì (ở đây chủ ngữ số ít 'A museum' → 'risks').",
      tags: ["Open Cloze", "Collocation", "PTNK 2026"],
      difficulty: "C2",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["Museums and the Stories Objects Tell"],
      sectionType: "reading",
      subType: "open_cloze",
      orderIndex: 70,
      prompt: "Blank [70]: ...as a conversation in which they too have a _____.",
      acceptedAnswers: ["voice", "say", "stake", "part", "role"],
      displayAnswer: "voice",
      explanation:
        "Idiom/Collocation: 'have a voice / say (in sth)' = có tiếng nói, được góp phần định hình cuộc đối thoại.",
      tags: ["Open Cloze", "Idiom", "PTNK 2026"],
      difficulty: "C1+",
    },

    // ==========================
    // SECTION: READING PASSAGE 3 (PTNK 2026 READING MCQ)
    // ==========================
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["A Librarian Reflects on the Value of Public Libraries"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 81,
      prompt: "What does the writer imply about entering librarianship in the first paragraph?",
      options: [
        { label: "A", text: "It fulfilled a childhood ambition he had held since school." },
        { label: "B", text: "It was a fallback option after being turned down for another role." },
        { label: "C", text: "He only took it because of its exceptionally high starting salary." },
        { label: "D", text: "He initially intended to stay in it for less than a year." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. It was a fallback option after being turned down for another role.",
      explanation:
        "Đoạn 1: Tác giả viết 'I came to the profession by accident... I applied for a job as a gas meter reader... at the interview I was told that I was over-qualified and so I became a library assistant instead.'",
      tags: ["Reading Comprehension", "Inference", "PTNK 2026"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["A Librarian Reflects on the Value of Public Libraries"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 82,
      prompt: "In paragraph 1, what does the phrase 'made the smallest of dents in its battleship armour' suggest?",
      options: [
        { label: "A", text: "He managed to completely modernize every public library in London." },
        { label: "B", text: "Public libraries are extremely resistant to systemic reform." },
        { label: "C", text: "His colleagues actively sabotaged his career advancement." },
        { label: "D", text: "He regrets choosing a humanities degree over engineering." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. Public libraries are extremely resistant to systemic reform.",
      explanation:
        "Ẩn dụ 'battleship armour' (lớp giáp tàu chiến) + 'smallest of dents' cho thấy bộ máy thư viện công cộng cực kỳ cứng nhắc, khó thay đổi dù tác giả đã nỗ lực gần 40 năm.",
      tags: ["Reading Comprehension", "Metaphor", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["A Librarian Reflects on the Value of Public Libraries"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 83,
      prompt: "What paradox does the writer highlight about library users in paragraph 4?",
      options: [
        { label: "A", text: "Technology has driven away middle-class readers while attracting poorer visitors." },
        { label: "B", text: "Strict rules discourage the very social groups libraries were created to support." },
        { label: "C", text: "Working-class patrons donate more books than they actually borrow." },
        { label: "D", text: "Most borrowers prefer banning rules to be enforced more strictly." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. Strict rules discourage the very social groups libraries were created to support.",
      explanation:
        "Đoạn 4 nêu rõ: văn hóa nặng nề quy tắc ('rule-bound culture') có xu hướng loại trừ người nghèo ('exclude those for whom public libraries were founded in the first place'), dẫn đến nghịch lý người cần nhất lại dùng ít nhất.",
      tags: ["Reading Comprehension", "PTNK 2026"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2026"],
      passageId: passageMap["A Librarian Reflects on the Value of Public Libraries"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 84,
      prompt: "Why does the author refer to library closures as 'low-hanging fruit' in the final paragraph?",
      options: [
        { label: "A", text: "They are an easy target for politicians seeking quick budget cuts, despite greater long-term social costs." },
        { label: "B", text: "Libraries are mostly located near local food markets and community gardens." },
        { label: "C", text: "Closing small branches immediately improves education and health outcomes." },
        { label: "D", text: "Librarians themselves suggest closing older buildings to raise salaries." },
      ],
      acceptedAnswers: ["A"],
      displayAnswer: "A. They are an easy target for politicians seeking quick budget cuts, despite greater long-term social costs.",
      explanation:
        "Idiom 'low-hanging fruit' = mục tiêu dễ xơi/dễ thực hiện nhất. Chính quyền dễ cắt ngân sách thư viện để tiết kiệm khoản nhỏ trước mắt nhưng phải gánh chi phí xã hội lớn hơn (tội phạm tăng, y tế & giáo dục tệ đi).",
      tags: ["Reading Comprehension", "Idiom in Context", "PTNK 2026"],
      difficulty: "C2",
    },

    // ==========================
    // SECTION: READING PASSAGE 4 (PTNK 2025 READING MCQ)
    // ==========================
    {
      examId: examMap["ptnk-2025"],
      passageId: passageMap["Cute Aggression & The Uncanny Valley"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 85,
      prompt: "According to Oriana Aragon's 2015 hypothesis, what is the primary psychological function of 'cute aggression'?",
      options: [
        { label: "A", text: "It prepares adults to defend infants from physical predators." },
        { label: "B", text: "It counterbalances overwhelming positive emotion so the brain can restore equilibrium." },
        { label: "C", text: "It signals aggressive dominance to rival caregivers nearby." },
        { label: "D", text: "It suppresses empathy when humans feel physically exhausted." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. It counterbalances overwhelming positive emotion so the brain can restore equilibrium.",
      explanation:
        "Đoạn 2: 'the brain may respond with a seemingly contradictory expression to \"balance\" out or shift the individual away from the other, all-encompassing emotion... bringing you down from the \"high.\"'",
      tags: ["Reading Comprehension", "PTNK 2025"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2025"],
      passageId: passageMap["Cute Aggression & The Uncanny Valley"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 86,
      prompt: "How does the 2009 study mentioned in paragraph 3 complement Aragon's work?",
      options: [
        { label: "A", text: "It proves that viewing cute babies increases reckless behavior." },
        { label: "B", text: "It shows that exposure to cuteness induces gentler, more cautious actions rather than real harm." },
        { label: "C", text: "It contradicts the idea that dimorphous expressions have evolutionary value." },
        { label: "D", text: "It demonstrates that only parents experience motivational orientation." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. It shows that exposure to cuteness induces gentler, more cautious actions rather than real harm.",
      explanation:
        "Đoạn 3: Phụ nữ xem ảnh em bé dễ thương sau đó có hành vi 'more careful, slow, and deliberate', ủng hộ giả thuyết cute aggression giúp kích hoạt bản năng chăm sóc và nhắc nhở sự mong manh của trẻ.",
      tags: ["Reading Comprehension", "PTNK 2025"],
      difficulty: "C1+",
    },
    {
      examId: examMap["ptnk-2025"],
      passageId: passageMap["Cute Aggression & The Uncanny Valley"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 87,
      prompt: "What does the 'uncanny valley' graph proposed by Masahiro Mori illustrate?",
      options: [
        { label: "A", text: "Human trust drops steadily as robots become more mechanical." },
        { label: "B", text: "Affinity rises with human likeness, plunges when an entity is nearly human, then rises again at full human likeness." },
        { label: "C", text: "CGI characters are always perceived as less eerie than physical androids." },
        { label: "D", text: "People prefer robots that show dimorphous emotional expressions." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. Affinity rises with human likeness, plunges when an entity is nearly human, then rises again at full human likeness.",
      explanation:
        "Đoạn 4 mô tả đường cong kinh điển 'rise-dip-rise': càng giống người càng dễ mến, nhưng đến ngưỡng gần giống mà chưa đạt ('almost, but not quite, human') thì tụt dốc gây rùng mình, rồi tăng lại khi đạt độ giống hoàn toàn.",
      tags: ["Reading Comprehension", "PTNK 2025"],
      difficulty: "C1",
    },
    {
      examId: examMap["ptnk-2025"],
      passageId: passageMap["Cute Aggression & The Uncanny Valley"],
      sectionType: "reading",
      subType: "mcq",
      orderIndex: 88,
      prompt: "What contribution did Mathur and Reichling make to the uncanny valley debate?",
      options: [
        { label: "A", text: "They disproved Mori's hypothesis using 80 industrial factory arms." },
        { label: "B", text: "They provided empirical evidence across both real robots and CGI faces confirming Mori's predicted curve." },
        { label: "C", text: "They argued that the effect only applies to nineteenth-century dolls." },
        { label: "D", text: "They showed that trust has no relationship with human-like appearance." },
      ],
      acceptedAnswers: ["B"],
      displayAnswer: "B. They provided empirical evidence across both real robots and CGI faces confirming Mori's predicted curve.",
      explanation:
        "Câu cuối đoạn 4: 'Mathur and Reichling studied 80 real-world robots and found a clear valley effect... This was found with the original robots and also with CGI images built to systematically vary in human likeness.'",
      tags: ["Reading Comprehension", "PTNK 2025"],
      difficulty: "C1",
    },
  ]);

  // 4. Seed Vocab & Idiom Notebook
  await db.insert(vocabNotes).values([
    {
      term: "on a hiding to nothing",
      category: "Idiom",
      meaningVi: "ở thế chắc chắn thất bại, làm việc vô vọng không có cửa thắng",
      meaningEn: "in a situation where you have no chance of succeeding",
      example:
        "With their supply lines severed, the surrounded garrison was on a hiding to nothing.",
      sourceTag: "PTNK 2026",
      mastery: 1,
    },
    {
      term: "in the offing",
      category: "Idiom",
      meaningVi: "sắp xảy ra, sắp xuất hiện trong tương lai gần",
      meaningEn: "likely to happen or appear soon",
      example:
        "With no major releases in the offing, the studio postponed its expansion.",
      sourceTag: "PTNK 2026",
      mastery: 0,
    },
    {
      term: "make an example of someone",
      category: "Idiom",
      meaningVi: "trừng phạt ai làm gương để răn đe người khác",
      meaningEn: "punish someone severely as a warning to others",
      example:
        "The fraudster was made an example of with the maximum prison sentence.",
      sourceTag: "PTNK 2026",
      mastery: 2,
    },
    {
      term: "take exception to (doing) sth",
      category: "Idiom",
      meaningVi: "phật ý, phản đối hoặc cảm thấy bị xúc phạm trước điều gì",
      meaningEn: "object strongly to; be offended by",
      example:
        "Many candidates take exception to being asked intrusive personal questions.",
      sourceTag: "PTNK 2024",
      mastery: 1,
    },
    {
      term: "have no bearing on sth",
      category: "Collocation",
      meaningVi: "không liên quan hay ảnh hưởng gì tới điều gì",
      meaningEn: "have no relevance to or influence on",
      example:
        "His past mistakes have no bearing on his current qualifications.",
      sourceTag: "PTNK 2024",
      mastery: 1,
    },
    {
      term: "come to terms with sth",
      category: "Phrasal Verb",
      meaningVi: "dần chấp nhận một sự thật khó khăn, đau buồn",
      meaningEn: "gradually accept a sad or difficult situation",
      example:
        "It took him months to come to terms with the passing of his mentor.",
      sourceTag: "PTNK 2024",
      mastery: 2,
    },
    {
      term: "against one's better judgment",
      category: "Idiom",
      meaningVi: "trái với suy xét khôn ngoan của chính mình (biết dở nhưng vẫn làm)",
      meaningEn: "contrary to what one believes to be wise or sensible",
      example:
        "Against his better judgment, he agreed to lend his car to a reckless friend.",
      sourceTag: "PTNK 2025",
      mastery: 1,
    },
    {
      term: "flesh out",
      category: "Phrasal Verb",
      meaningVi: "bổ sung chi tiết để làm rõ kế hoạch/ý tưởng còn sơ sài",
      meaningEn: "add more details or information to make something fuller",
      example:
        "The committee asked the team to flesh out the financial projections.",
      sourceTag: "PTNK 2025",
      mastery: 0,
    },
    {
      term: "in dire straits",
      category: "Idiom",
      meaningVi: "trong tình cảnh vô cùng khó khăn, ngặt nghèo (thường về tài chính)",
      meaningEn: "in a very serious, difficult, or desperate situation",
      example:
        "Were the charity not lacking in funding, it would not be in dire straits.",
      sourceTag: "Sở TP.HCM 2025",
      mastery: 0,
    },
    {
      term: "keep a lid on sth",
      category: "Idiom",
      meaningVi: "kiềm chế, ém nhẹm, giữ kín (scandal, lạm phát, cảm xúc)",
      meaningEn: "keep something under control or secret",
      example:
        "Much as the company tried to keep a lid on the scandal, it came out at last.",
      sourceTag: "Sở TP.HCM 2025",
      mastery: 1,
    },
    {
      term: "left to one's own devices",
      category: "Idiom",
      meaningVi: "được tự do tự lo liệu không có người giám sát/hướng dẫn",
      meaningEn: "left alone to do as one wishes without supervision",
      example:
        "Students often become more resourceful when left to their own devices.",
      sourceTag: "Sở TP.HCM 2025",
      mastery: 0,
    },
    {
      term: "burn the midnight oil",
      category: "Idiom",
      meaningVi: "thức khuya học bài hoặc làm việc chăm chỉ",
      meaningEn: "read, study, or work late into the night",
      example:
        "Hardly a day goes by without candidates burning the midnight oil before PTNK.",
      sourceTag: "Sở TP.HCM 2024",
      mastery: 2,
    },
    {
      term: "call a spade a spade",
      category: "Idiom",
      meaningVi: "nói thẳng, có sao nói vậy không né tránh",
      meaningEn: "speak plainly and bluntly without euphemisms",
      example:
        "Not once will I regret calling a spade a spade during the debate.",
      sourceTag: "Olympic 30/4",
      mastery: 1,
    },
    {
      term: "lest + S + (should) + V-bare",
      category: "Structure",
      meaningVi: "vì sợ rằng, kẻo mà (thức giả định phủ định)",
      meaningEn: "with the intention of preventing something undesirable",
      example:
        "She wrote down a reminder on her list, lest in her hurry she forget it.",
      sourceTag: "PTNK 2026",
      mastery: 0,
    },
    {
      term: "Adj/Adv + though/as + S + V",
      category: "Structure",
      meaningVi: "mặc dù... nhưng... (đảo ngữ nhượng bộ, không đảo trợ động từ)",
      meaningEn: "concessive inversion emphasizing an adjective or adverb",
      example:
        "Commercially successful though the film was, critics panned its plot.",
      sourceTag: "PTNK 2026",
      mastery: 2,
    },
    {
      term: "write someone off",
      category: "Phrasal Verb",
      meaningVi: "đánh giá thấp, coi ai đó như hết thời/không còn khả năng",
      meaningEn: "dismiss someone or something as insignificant or a failure",
      example:
        "It would be foolish to write her off after just one disappointing performance.",
      sourceTag: "PTNK 2026",
      mastery: 1,
    },
  ]);

  return { seeded: true, message: "Curated PTNK question bank seeded" };
}
