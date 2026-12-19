const prompt = require("prompt-sync")();

const name = prompt("Enter student's name: ");
const id = prompt("Enter student ID: ");

const hci = Number(prompt("Enter HCI score: "));
const emerging = Number(prompt("Enter Emerging score: "));
const web = Number(prompt("Enter Web score: "));

const average = (hci + emerging + web) / 3;

let grade;

if (average >= 90) {
    grade = "A";
} else if (average >= 80) {
    grade = "B";
} else if (average >= 70) {
    grade = "C";
} else if (average >= 60) {
    grade = "D";
} else {
    grade = "F";
}

console.log("\n----- Student Report -----");
console.log(`Name: ${name}`);
console.log(`Student ID: ${id}`);
console.log(`Average Score: ${average.toFixed(2)}`);
console.log(`Final Grade: ${grade}`);