const gradeScale = [
    { grade: "A+", points: 4.00, minimum: 90 },
    { grade: "A", points: 4.00, minimum: 85 },
    { grade: "A-", points: 3.75, minimum: 80 },
    { grade: "B+", points: 3.50, minimum: 75 },
    { grade: "B", points: 3.00, minimum: 70 },
    { grade: "B-", points: 2.75, minimum: 65 },
    { grade: "C+", points: 2.50, minimum: 60 },
    { grade: "C", points: 2.00, minimum: 50 },
    { grade: "C-", points: 1.75, minimum: 45 },
    { grade: "D", points: 1.00, minimum: 40 },
    { grade: "F", points: 0.00, minimum: 0 }
];

const firstSemesterCourses = [
    { code: "FLEn-1011", name: "Communicative English Language Skill I", ects: 5 },
    { code: "Math-1011", name: "Mathematics for Natural Sciences", ects: 5 },
    { code: "LoCT 1011", name: "Critical Thinking", ects: 5 },
    { code: "Psch 1011", name: "General Psychology", ects: 5 },
    { code: "Phys 1011", name: "General Physics", ects: 5 },
    { code: "GeES - 1011", name: "Geography of Ethiopia and the Horn", ects: 5 }
];

function getGrade(mark) {
    return gradeScale.find(({ minimum }) => mark >= minimum);
}

if (typeof document !== "undefined") {
    const courseList = document.querySelector("#course-list");
    const error = document.querySelector("#form-error");
    const calculateButton = document.querySelector("#calculate-button");
    const resetButton = document.querySelector("#reset-button");
    let hasCalculated = false;
    let courseNumber = 0;

    function invalidateResult() {
        hasCalculated = false;
        error.textContent = "";
        document.querySelector("#cgpa-value").textContent = "0.00";
        document.querySelector("#total-ects").textContent = "0";
        document.querySelector("#total-points").textContent = "0.00";
        document.querySelector("#gpa-rating").textContent = "Add courses to get started";
        document.querySelector("#gpa-honors").textContent = "Your academic standing will appear here.";
        document.querySelector("#gpa-summary").textContent = "GPA —";
        document.querySelector("#gpa-ring").style.setProperty("--gpa-progress", "0%");
    }

    function addCourse(course = null, focus = true) {
        courseNumber += 1;
        const row = document.createElement("div");
        row.className = "course-row";
        row.innerHTML = `
            <label class="course-field course-name-field">
                <span class="sr-only">Course name</span>
                <input class="course-name" type="text" placeholder="Course name" aria-label="Course name ${courseNumber}" required>
                <input class="course-code" type="text" placeholder="Course code (optional)" aria-label="Course code ${courseNumber}">
            </label>
            <label class="course-field">
                <span class="sr-only">Mark out of 100</span>
                <input class="course-mark" type="number" min="0" max="100" step="any" placeholder="—" aria-label="Mark out of 100 for course ${courseNumber}" required>
            </label>
            <output class="course-grade" aria-label="Calculated grade">—</output>
            <label class="course-field">
                <span class="sr-only">ECTS credits</span>
                <input class="course-ects" type="number" min="0.1" step="any" placeholder="ECTS" aria-label="ECTS credits for course ${courseNumber}" required>
            </label>
            <button class="remove-course" type="button" aria-label="Remove course ${courseNumber}" title="Remove course">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"></path>
                </svg>
            </button>
        `;

        if (course) {
            row.querySelector(".course-name").value = course.name;
            row.querySelector(".course-code").value = course.code;
            row.querySelector(".course-ects").value = course.ects;
        }

        const markInput = row.querySelector(".course-mark");
        markInput.addEventListener("input", () => {
            const mark = markInput.value.trim() === "" ? NaN : Number(markInput.value);
            row.querySelector(".course-grade").textContent =
                Number.isFinite(mark) && mark >= 0 && mark <= 100 ? getGrade(mark).grade : "—";
            if (hasCalculated) invalidateResult();
        });
        row.addEventListener("input", () => {
            if (hasCalculated) invalidateResult();
        });
        row.querySelector(".remove-course").addEventListener("click", () => {
            row.remove();
            invalidateResult();
        });

        courseList.append(row);
        invalidateResult();
        if (focus) row.querySelector(".course-name").focus();
    }

    function addDefaultCourses() {
        firstSemesterCourses.forEach((course) => addCourse(course, false));
    }

    function calculateGpa() {
        const rows = [...courseList.querySelectorAll(".course-row")];
        if (rows.length === 0) {
            error.textContent = "Add at least one course before calculating your GPA.";
            invalidateResult();
            return;
        }

        const courses = rows.map((row) => ({
            name: row.querySelector(".course-name").value.trim(),
            markValue: row.querySelector(".course-mark").value.trim(),
            ectsValue: row.querySelector(".course-ects").value.trim()
        }));

        const invalidCourse = courses.find(({ name, markValue, ectsValue }) => {
            const mark = Number(markValue);
            const ects = Number(ectsValue);
            return !name || markValue === "" || !Number.isFinite(mark) || mark < 0 || mark > 100 ||
                ectsValue === "" || !Number.isFinite(ects) || ects <= 0;
        });

        if (invalidCourse) {
            error.textContent = "Enter a course name, a mark from 0 to 100, and ECTS credits greater than 0 for every course.";
            return;
        }

        const totals = courses.reduce((summary, course, index) => {
            const mark = Number(course.markValue);
            const ects = Number(course.ectsValue);
            const grade = getGrade(mark);
            rows[index].querySelector(".course-grade").textContent = grade.grade;
            summary.ects += ects;
            summary.points += grade.points * ects;
            return summary;
        }, { ects: 0, points: 0 });

        const cgpa = totals.points / totals.ects;
        const roundedCgpa = cgpa.toFixed(2);
        const rating = cgpa >= 3.5 ? "Excellent" :
            cgpa >= 3 ? "Very Good" :
            cgpa >= 2 ? "Good" :
            cgpa >= 1 ? "Satisfactory" : "Needs improvement";
        const honors = cgpa >= 3.5 ? "First class with distinction" :
            cgpa >= 3 ? "Strong academic standing" :
            cgpa >= 2 ? "Keep building your academic record" :
            "More course work is needed to improve your standing.";

        error.textContent = "";
        document.querySelector("#cgpa-value").textContent = roundedCgpa;
        document.querySelector("#total-ects").textContent = Number.isInteger(totals.ects)
            ? totals.ects
            : totals.ects.toFixed(1);
        document.querySelector("#total-points").textContent = totals.points.toFixed(2);
        document.querySelector("#gpa-rating").textContent = rating;
        document.querySelector("#gpa-honors").textContent = honors;
        document.querySelector("#gpa-summary").textContent = `GPA ${roundedCgpa}`;
        document.querySelector("#gpa-ring").style.setProperty("--gpa-progress", `${Math.min(cgpa / 4 * 100, 100)}%`);
        hasCalculated = true;
    }

    document.querySelector("#add-course-button").addEventListener("click", addCourse);
    calculateButton.addEventListener("click", calculateGpa);
    resetButton.addEventListener("click", () => {
        courseList.replaceChildren();
        error.textContent = "";
        invalidateResult();
        addDefaultCourses();
    });

    addDefaultCourses();
} else {
    const prompt = require("prompt-sync")();
    const courseCount = Number(prompt("Enter number of courses: "));
    let totalEcts = 0;
    let totalPoints = 0;

    for (let index = 0; index < courseCount; index += 1) {
        const name = prompt(`Enter course ${index + 1} name: `);
        const mark = Number(prompt(`Enter ${name} mark out of 100: `));
        const ects = Number(prompt(`Enter ${name} ECTS credits: `));
        const grade = getGrade(mark);
        totalEcts += ects;
        totalPoints += grade.points * ects;
        console.log(`${name}: ${grade.grade} (${grade.points.toFixed(2)} points)`);
    }

    const cgpa = totalEcts > 0 ? totalPoints / totalEcts : 0;
    console.log("\n----- CGPA Report -----");
    console.log(`Total ECTS: ${totalEcts}`);
    console.log(`Grade Points: ${totalPoints.toFixed(2)}`);
    console.log(`CGPA: ${cgpa.toFixed(2)} / 4.00`);
}
