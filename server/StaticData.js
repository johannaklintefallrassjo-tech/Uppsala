'use strict';
import { readFileSync, writeFileSync, existsSync } from "fs";

const overridesURL = new URL("./data/weight_overrides.json", import.meta.url);

const loadJSON = fileName =>
  JSON.parse(readFileSync(new URL(`./data/${fileName}`, import.meta.url), "utf8"));

function StaticData() {
  this.studyData = {
    courses: loadJSON("all_courses.json"),
    programNames: {
      en: loadJSON("program_names_en.json"),
      sv: loadJSON("program_names_sv.json")
    },
    courseNames: {
      en: loadJSON("course_names_en.json"),
      sv: loadJSON("course_names_sv.json")
    },
    classificationsProfiles_en: loadJSON("classifications-profiles_en.json")
  };

  this.weightOverrides = existsSync(overridesURL)
    ? JSON.parse(readFileSync(overridesURL, "utf8"))
    : {};
}

StaticData.prototype.getUILabels = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";
  return loadJSON(`labels-${lang}.json`);
}

StaticData.prototype.getRandomCourseQuestion = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";

  const courses = this.studyData.courses;
  const courseNames = this.studyData.courseNames[lang];
  const programNames = this.studyData.programNames[lang];

  // Choose a random course from all_courses.json
  const courseIds = Object.keys(courses);
  const courseIndex = Math.floor(Math.random() * courseIds.length);
  const courseId = courseIds[courseIndex];
  const course = courses[courseId];
  const courseName = courseNames[courseId]?.[0] || courseId;

  // Get the names of programs that include this course.
  const includedProgramNames = [];
  for (const entry of course.in_programs || []) {
    const programName = programNames[entry.program]?.[0] || entry.program;
    if (!includedProgramNames.includes(programName)) {
      includedProgramNames.push(programName);
    }
  }

  // this should never happen but just to be safe
  if (includedProgramNames.length === 0) {
    throw new Error(`${courseId} is not in any program!`);
  }

  // Randomly choose one included program as the correct answer.
  const correctProgramIndex = Math.floor(Math.random() * includedProgramNames.length);
  const correctProgramName = includedProgramNames[correctProgramIndex];

  // Gather program names from the dictionary for possible wrong answers.
  const allProgramNames = [];
  for (const programId of Object.keys(programNames)) {
    const programName = programNames[programId]?.[0] || programId;
    if (!allProgramNames.includes(programName)) {
      allProgramNames.push(programName);
    }
  }
  // Filter out the included program names to get wrong options.
  const wrongNames = allProgramNames.filter(
    name => !includedProgramNames.includes(name)
  );


  // Pick three wrong answers, then place the correct answer at a random position.
  const answers = [];
  for (let i = 0; i < 3; i++) {
    const wrongAnswerIndex = Math.floor(Math.random() * wrongNames.length);
    const wrongAnswer = wrongNames.splice(wrongAnswerIndex, 1)[0];
    answers.push(wrongAnswer);
  }

  const correctAnswerPosition = Math.floor(Math.random() * (answers.length + 1));
  answers.splice(correctAnswerPosition, 0, correctProgramName);

  return {
    q: lang === "sv"
      ? `Vilket program innehåller kursen ${courseName}?`
      : `Which program includes the course ${courseName}?`,
    a: answers
  };
};

StaticData.prototype.getProgramsForKompass = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "sv";

  const programNames = this.studyData.programNames[lang] || {};
  const courses = this.studyData.courses || {};
  const validSubjects = Object.keys(this.studyData.classificationsProfiles_en?.classifications || {});

  // Omvandlar en andel (0.0 - 1.0) till er 5 gradiga skala (-2 = mycket starkt, 2 = saknas)
  const shareToScale = (share) => {
    if (share >= 0.25) return -2;
    if (share >= 0.14) return -1;
    if (share >= 0.06) return 0;
    if (share > 0) return 1;
    return 2;
  };

  // Samlar ihop högskolepoäng per ämnesklassificering för varje program
  const programStats = {};
  Object.keys(programNames).forEach(programId => {
    programStats[programId] = { totalCredits: 0, subjectCredits: {} };
  });

  Object.values(courses).forEach(course => {
    const credits = Number(course.credits) || 5;
    const courseText = JSON.stringify(course);

    // Hittar vilka officiella klassificeringar från classifications-profiles_en.json som finns på kursen
    const matchedSubjects = validSubjects.filter(subj => courseText.includes(subj));

    (course.in_programs || []).forEach(entry => {
      const pid = entry.program;
      if (programStats[pid]) {
        programStats[pid].totalCredits += credits;
        matchedSubjects.forEach(subj => {
          programStats[pid].subjectCredits[subj] = (programStats[pid].subjectCredits[subj] || 0) + credits;
        });
      }
    });
  });

  // hämtar alla programkoder från JSON och omvandlar till färdiga objekt för kompassen
  return Object.keys(programNames).map(programId => {
    const rawName = programNames[programId];
    const name = Array.isArray(rawName) ? rawName[0] : rawName;
    const stats = programStats[programId];

    const weights = {};
    validSubjects.forEach(subj => {
      const subCred = stats.subjectCredits[subj] || 0;
      const share = stats.totalCredits > 0 ? subCred / stats.totalCredits : 0;
      weights[subj] = shareToScale(share);
    });
    return {
      id: programId,
      name: name,
      weights: {
        ...weights,
        ...(this.weightOverrides[programId] || {})
      }
    };
  });
};

StaticData.prototype.saveWeightOverride = function (programId, weights) {
  this.weightOverrides[programId] = weights;
  writeFileSync(overridesURL, JSON.stringify(this.weightOverrides, null, 2), "utf8");
};

export { StaticData };
