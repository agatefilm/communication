/* A363TG course website configuration.
   All dates, links, names and videos live here so the site can be reused next year.
   Empty fields are rendered as "to be announced" sections; nothing is hardcoded in the pages.
   Privacy: this file contains no student data and no sharing links (OneDrive links stay in Canvas). */
window.COURSE = {
  kurs: {
    kod: "A363TG",
    namn: "Popular Science Communication for Engineers",
    ar: "Spring 2027",
    hp: "2 hp",
    uppdaterad: "2026-12-24",
    updated: "2026-12-24"
  },
  code: "A363TG",
  title: "Popular Science Communication for Engineers",
  term: "VT2027",
  credits: 2,
  coordinator: { name: "Michael Johansson", note: "Contact via the Canvas inbox" },
  studyAdmin: "A1@hb.se",
  language: "en",
  /* Canvas course 13323 (spring 2027). The links to hand-ins, forum and syllabus go through Modules, so the items must stay there.
     Next course round: replace every link here, or use settings/index.html. */
  canvas: {
    courseUrl: "https://hb.instructure.com/courses/13323",
    assignments: "https://hb.instructure.com/courses/13323/assignments",
    announcements: "https://hb.instructure.com/courses/13323/announcements",
    preReflection: "https://hb.instructure.com/courses/13323/modules/items/325898",
    posterAssignment: "https://hb.instructure.com/courses/13323/modules/items/325903",
    videoAssignment: "https://hb.instructure.com/courses/13323/modules/items/325908",
    peerReviewForum: "https://hb.instructure.com/courses/13323/modules/items/325911",
    syllabusEn: "https://hb.instructure.com/courses/13323/modules/items/325892",
    syllabusSv: "https://hb.instructure.com/courses/13323/modules/items/325891"
  },
  /* Shown in settings/index.html. "used" = where the link appears on the site. */
  canvasLabels: {
    courseUrl: { label: "Course room (start page)", used: "Back to Canvas on most pages, fallback for every other link" },
    assignments: { label: "Hand-ins overview (assignments page)", used: "Poster and video track overviews, Step 3: Evaluation" },
    announcements: { label: "Announcements", used: "Show your draft" },
    preReflection: { label: "Pre-Supervision Reflection (assignment)", used: "Pre-supervision reflection, Dates, Step 3: Evaluation" },
    posterAssignment: { label: "Poster hand-in (assignment)", used: "Poster track, Dates, Step 3 pages" },
    videoAssignment: { label: "Video hand-in (assignment)", used: "Video track, Dates, Step 3 pages" },
    peerReviewForum: { label: "Peer review forum (discussion)", used: "Show your draft, Peer review, Dates, Step 3: Evaluation" },
    syllabusEn: { label: "Syllabus, English", used: "Step 3: Evaluation, Help" },
    syllabusSv: { label: "Syllabus, Swedish", used: "Step 3: Evaluation, Help" }
  },
  kronox: "https://schema.hb.se/setup/jsp/Schema.jsp?startDatum=idag&intervallTyp=a&intervallAntal=1&sokMedAND=false&sprak=SV&resurser=k.A363TG-20271-IN73V-%2Ck.A363TG-20271-R03V7-%2C",
  activeTerm: "VT2027",
  feedbackModel: "after",     /* "after" = written peer comments come after the final submission; "before" = comments on drafts before final */
  maxReviews: 5,              /* each student reviews up to this many classmates (all classmates if the class is smaller) */
  reviewOrder: "postOrder",   /* "postOrder" (forum post order, frozen at the post deadline) or "manual" */
  timezone: "Europe/Stockholm",
  holidays: ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06", "2027-03-26", "2027-03-28", "2027-03-29", "2027-05-01", "2027-05-06", "2027-05-16", "2027-06-06"],
  terms: {
    "HT2026": {
      label: "Autumn 2026",
      steps: {
        preReflection: { label: "Pre-Supervision Reflection", when: "2026-11-26T16:00", kind: "deadline", critical: true, where: "canvas.preReflection" },
        supervision:   { label: "Supervision session", when: "2026-11-27", kind: "event", critical: true },
        draftPost:     { label: "Post your draft in the forum", when: "2027-01-03", kind: "deadline", critical: true, recommendedBefore: "2026-12-30", note: "Do not wait until Sunday." },
        oral:          { label: "Oral presentation of your draft", when: "2027-01-04", kind: "event", critical: true },
        finalDue:      { label: "Final submission: poster or video + reflection", when: "2027-01-08T16:00", kind: "deadline", critical: true, where: "canvas.posterAssignment / canvas.videoAssignment" },
        commentsDue:   { label: "Peer comments in the forum", when: "2027-01-10", kind: "deadline", critical: true, recommendedBefore: "2027-01-08" }
      }
    },
    /* preliminary: true shows "These dates are preliminary" on the dates page. Change to false when the dates are decided. */
    "VT2027": {
      label: "Spring 2027",
      preliminary: true,
      steps: {
        preReflection: { label: "Pre-Supervision Reflection", when: "2027-04-22T16:00", kind: "deadline", critical: true, where: "canvas.preReflection" },
        supervision:   { label: "Supervision session", when: "2027-04-27", kind: "event", critical: true },
        draftPost:     { label: "Post your draft in the forum", when: "2027-05-14T16:00", kind: "deadline", critical: true },
        oral:          { label: "Oral presentation of your draft", when: "2027-05-18", kind: "event", critical: true },
        finalDue:      { label: "Final submission: poster or video + reflection", when: "2027-05-27T16:00", kind: "deadline", critical: true, where: "canvas.posterAssignment / canvas.videoAssignment" },
        commentsDue:   { label: "Peer comments in the forum", when: "2027-06-03T16:00", kind: "deadline", critical: true },
        exit:          { label: "EXIT, the student exhibition (posters)", when: "2027-06-04", kind: "event", critical: false }
      }
    }
  },
  /* Shown to students as soon as a field is filled in */
  supervision: { time: "", place: "", mode: "" },
  oralPresentation: { time: "", mode: "", minutes: "" },
  /* Four short course films on HB Play. recordingUrl: paste the HB Play (Kaltura) embed code, or only its src URL. watchUrl: the normal HB Play page link (optional).
     As long as recordingUrl is empty, the page shows a placeholder and the film can be read as slides with text. */
  lectures: {
    film1: { title: "Film 1: Who is it for?", page: "start/index.html", recordingUrl: "", watchUrl: "" },
    film2: { title: "Film 2: What should they remember?", page: "foundation/message/index.html", recordingUrl: "", watchUrl: "" },
    film3: { title: "Film 3: Poster or video?", page: "foundation/choose-track/index.html", recordingUrl: "", watchUrl: "" },
    film4: { title: "Film 4: From draft to final", page: "poster/index.html and video/index.html", recordingUrl: "", watchUrl: "" }
  },
  videos: {
    F1: { id: "EMbZ72cCAzI", title: "How to explain something complicated", speaker: "TED-Ed", duration: "" },
    F2: { id: "lg48Bi9DA54", title: "The science behind dramatically better conversations", speaker: "Charles Duhigg", duration: "about 12 min" },
    F3: { id: "hVimVzgtD6w", title: "The Best Stats You've Ever Seen", speaker: "Hans Rosling", duration: "about 20 min" },
    F4: { id: "y66YKWz_sf0", title: "Talk Nerdy to Me", speaker: "Melissa Marshall", duration: "about 5 min" },
    F5: { id: "oTvRlbIOMzg", title: "The Art of Communicating Science", speaker: "Beth Malow", duration: "about 11 min" },
    P1: { id: "SYk29tnxASs", title: "How to create a better research poster in less time", speaker: "Mike Morrison", duration: "" },
    V1: { id: "gp9ZH9PsgOI", title: "How to edit videos with Clipchamp video editor", speaker: "Microsoft Clipchamp", duration: "" }
  },
  flags: {
    showAiGreyZoneTable: true,
    saveProgress: false,             /* false = nothing at all is stored in the student's browser */
    lectureClickToLoad: true         /* true = the HB Play player loads only when the student presses the button (privacy); false = embedded straight away */
  }
};
