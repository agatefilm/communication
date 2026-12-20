/* A363TG course website configuration.
   All dates, links, names and videos live here so the site can be reused next year.
   Empty fields are rendered as "to be announced" sections; nothing is hardcoded in the pages.
   Privacy: this file contains no student data and no sharing links (OneDrive links stay in Canvas). */
window.COURSE = {
  kurs: {
    kod: "A363TG",
    namn: "Popular Science Communication for Engineers",
    ar: "HT2026",
    hp: "2 hp",
    uppdaterad: "2026-12-20",
    updated: "2026-12-20"
  },
  code: "A363TG",
  title: "Popular Science Communication for Engineers",
  term: "HT2026",
  credits: 2,
  coordinator: { name: "Michael Johansson", note: "Contact via the Canvas inbox" },
  studyAdmin: "A1@hb.se",
  language: "en",
  canvas: {
    /* Course room. The site replaces Canvas Modules, so only hand-ins, the forum and the course room stay linked */
    courseUrl: "",            /* to be filled by the coordinator; the exact URL changes per term */
    assignments: "",
    announcements: "",
    /* Hand-ins and forum (the "Back to Canvas" button on the related pages goes straight here) */
    preReflection: "",
    posterAssignment: "",
    videoAssignment: "",
    peerReviewForum: "",
    peerReviewAssignment: "",
    syllabusEn: "",
    syllabusSv: ""
  },
  /* Shown in settings/index.html. "used" = where the link appears on the site. */
  canvasLabels: {
    courseUrl: { label: "Course room (start page)", used: "Back to Canvas on most pages, fallback for every other link" },
    assignments: { label: "Hand-ins overview (assignments page)", used: "Poster and video track overviews, Where does each file go?, If you do not pass" },
    announcements: { label: "Announcements", used: "Oral presentation, Resubmission" },
    preReflection: { label: "Pre-Supervision Reflection (assignment)", used: "Pre-supervision reflection, Where does each file go?" },
    posterAssignment: { label: "Poster hand-in (assignment)", used: "Poster assignment, Poster export, Step 3 pages" },
    videoAssignment: { label: "Video hand-in (assignment)", used: "Video assignment, Video export, Step 3 pages" },
    peerReviewForum: { label: "Peer review forum (discussion)", used: "Post your draft, Peer review, Oral presentation, Step 3: Evaluation" },
    peerReviewAssignment: { label: "Peer Review document (optional assignment)", used: "Where does each file go?" },
    syllabusEn: { label: "Syllabus, English", used: "Resubmission, About" },
    syllabusSv: { label: "Syllabus, Swedish", used: "Resubmission, About" }
  },
  kronox: "https://schema.hb.se/setup/jsp/Schema.jsp?sprak=SV&sokMedAND=false&intervallAntal=6&startDatum=idag&intervallTyp=m&resurser=k.A363TG-20262-R58H6-",
  activeTerm: "HT2026",
  feedbackModel: "after",     /* "after" = written peer comments come after the final submission; "before" = comments on drafts before final */
  maxReviews: 5,              /* each student reviews up to this many classmates (all classmates if the class is smaller) */
  reviewOrder: "postOrder",   /* "postOrder" (forum post order, frozen at the post deadline) or "manual" */
  timezone: "Europe/Stockholm",
  holidays: ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"],
  terms: {
    "HT2026": {
      label: "Autumn 2026",
      steps: {
        preReflection: { label: "Pre-Supervision Reflection", when: "2026-11-26T16:00", kind: "deadline", critical: true, where: "canvas.preReflection" },
        supervision:   { label: "Supervision session", when: "2026-11-27", kind: "event", critical: true },
        lecture:       { label: "Digital lecture (recording)", when: "", kind: "event", critical: false },
        draftPost:     { label: "Post your draft in the forum", when: "2027-01-03", kind: "deadline", critical: true, recommendedBefore: "2026-12-30", note: "Do not wait until Sunday." },
        oral:          { label: "Oral presentation of your draft", when: "2027-01-04", kind: "event", critical: true },
        finalDue:      { label: "Final submission: poster or video + reflection", when: "2027-01-08T16:00", kind: "deadline", critical: true, where: "canvas.posterAssignment / canvas.videoAssignment" },
        commentsDue:   { label: "Peer comments in the forum", when: "2027-01-10", kind: "deadline", critical: true, recommendedBefore: "2027-01-08" },
        peerReviewDoc: { label: "Peer Review document (optional alternative)", when: "2027-01-15T16:00", kind: "deadline", critical: false, where: "canvas.peerReviewAssignment" }
      }
    }
  },
  supervision: { time: "", place: "", mode: "" },
  oralPresentation: { date: "2027-01-04", time: "", mode: "", minutes: "" },
  /* Lecture L01 (recorded). recordingUrl: paste the HB Play (Kaltura) embed code, or only its src URL. watchUrl: the normal HB Play page link (fallback). slidesUrl: link to the slides. Empty recordingUrl shows a "will be published" box. */
  lecture: { title: "From expert to audience: how engineers explain technical work", date: "", duration: "about 13 minutes", recordingUrl: "", watchUrl: "", slidesUrl: "" },
  exit: { date: "", place: "", printingInfo: "" },
  videos: {
    F1: { id: "EMbZ72cCAzI", title: "How to explain something complicated", speaker: "", duration: "" },
    F2: { id: "lg48Bi9DA54", title: "The science behind dramatically better conversations", speaker: "Charles Duhigg", duration: "" },
    F3: { id: "hVimVzgtD6w", title: "The Best Stats You've Ever Seen", speaker: "Hans Rosling", duration: "about 20 min" },
    F4: { id: "y66YKWz_sf0", title: "Talk Nerdy to Me", speaker: "Melissa Marshall", duration: "about 5 min" },
    F5: { id: "oTvRlbIOMzg", title: "The Art of Communicating Science", speaker: "Alan Alda in conversation with Brian Greene", duration: "about 48 min" },
    P1: { id: "SYk29tnxASs", title: "How to create a better research poster in less time", speaker: "Mike Morrison", duration: "" },
    V1: { id: "gp9ZH9PsgOI", title: "How to edit videos with Clipchamp video editor", speaker: "", duration: "" }
  },
  flags: {
    showPeerReviewDocument: false,  /* false = the forum is the recommended peer review route; the document stays in Canvas as an alternative */
    showExit: true,
    showAiGreyZoneTable: true,
    saveProgress: false,             /* false = nothing at all is stored in the student's browser */
    lectureClickToLoad: true         /* true = the HB Play player loads only when the student presses the button (privacy); false = embedded straight away */
  }
};
