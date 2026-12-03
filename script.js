const currentDisplay = document.getElementById("currentDisplay");
const previousDisplay = document.getElementById("previousDisplay");
const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const clearBtn = document.getElementById("clearBtn");
const backspaceBtn = document.getElementById("backspaceBtn");
const equalsBtn = document.getElementById("equalsBtn");

const signBtn = document.getElementById("signBtn");
const parenButtons = document.querySelectorAll("[data-paren]");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

let currentValue = "0";
let previousValue = "";
let operator = null;
let shouldResetDisplay = false;
let expression = "";
let history = [];

function addHistory(eq, res) {
  history.unshift(`${eq} = ${res}`);
  if (!historyList) return;
  historyList.innerHTML = history
    .map((item) => `<li class="history-item">${item}</li>`)
    .join("");
}

if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener("click", () => {
    history = [];
    if (historyList) historyList.innerHTML = "";
  });
}

function appendNumber(number) {
  if (currentValue === "خطأ" || shouldResetDisplay) {
    currentValue = number === "." ? "0." : number;
    shouldResetDisplay = false;
  } else if (number === "." && currentValue.includes(".")) {
    return;
  } else if (currentValue === "0" && number !== ".") {
    currentValue = number;
  } else {
    currentValue += number;
  }

  if (expression !== "") {
    expression += number;
    previousDisplay.textContent = expression;
  }
  updateDisplay();
}

numberButtons.forEach((btn) =>
  btn.addEventListener("click", () => appendNumber(btn.dataset.number))
);

function toggleSign() {
  if (currentValue === "0" || currentValue === "خطأ") return;
  currentValue = currentValue.startsWith("-")
    ? currentValue.slice(1)
    : "-" + currentValue;
  updateDisplay();
}

if (signBtn) signBtn.addEventListener("click", toggleSign);

function appendParen(paren) {
  if (currentValue === "خطأ") clearCalculator();

  if (paren === "(") {
    expression =
      expression === "" && currentValue !== "0"
        ? `${currentValue} * (`
        : expression + "(";
    currentValue = "0";
  } else {
    expression += `${currentValue})`;
    shouldResetDisplay = true;
  }

  previousDisplay.textContent = expression;
  updateDisplay();
}

parenButtons.forEach((btn) =>
  btn.addEventListener("click", () => appendParen(btn.dataset.paren))
);

function chooseOperator(op) {
  if (currentValue === "خطأ") return;

  if (expression !== "") {
    expression += expression.endsWith(")") ? ` ${op} ` : ` ${currentValue} ${op} `;
    previousDisplay.textContent = expression;
    currentValue = "0";
    shouldResetDisplay = false;
    updateDisplay();
    return;
  }

  if (operator !== null && !shouldResetDisplay) calculate();

  previousValue = currentValue;
  operator = op;
  shouldResetDisplay = true;
  previousDisplay.textContent = `${previousValue} ${operator}`;

  operatorButtons.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.operator === op)
  );
}

operatorButtons.forEach((btn) =>
  btn.addEventListener("click", () => chooseOperator(btn.dataset.operator))
);

function calculate() {
  operatorButtons.forEach((btn) => btn.classList.remove("active"));

  if (expression !== "") {
    let fullExpr = expression.endsWith(")")
      ? expression
      : `${expression} ${currentValue}`;
    const open = (fullExpr.match(/\(/g) || []).length;
    const close = (fullExpr.match(/\)/g) || []).length;
    if (open > close) fullExpr += ")".repeat(open - close);

    const cleanExpr = fullExpr.replace(/×/g, "*").replace(/÷/g, "/");
    if (/\/0(?![.\d])/.test(cleanExpr.replace(/\s+/g, ""))) {
      currentValue = "خطأ";
    } else {
      try {
        const res = Function(`"use strict"; return (${cleanExpr})`)();
        if (!isFinite(res) || isNaN(res)) {
          currentValue = "خطأ";
        } else {
          const finalVal = Number(res.toFixed(8)).toString();
          addHistory(fullExpr, finalVal);
          currentValue = finalVal;
        }
      } catch {
        currentValue = "خطأ";
      }
    }

    expression = "";
    previousDisplay.textContent = "";
    shouldResetDisplay = true;
    updateDisplay();
    return;
  }

  if (operator === null || previousValue === "") return;

  const prev = parseFloat(previousValue);
  const curr = parseFloat(currentValue);
  let res;

  switch (operator) {
    case "+": res = prev + curr; break;
    case "-": res = prev - curr; break;
    case "*": res = prev * curr; break;
    case "/": res = curr === 0 ? "خطأ" : prev / curr; break;
    case "%": res = curr === 0 ? "خطأ" : prev % curr; break;
    default: return;
  }

  if (res === "خطأ" || !isFinite(res) || isNaN(res)) {
    currentValue = "خطأ";
  } else {
    const finalVal = Number(res.toFixed(8)).toString();
    addHistory(`${previousValue} ${operator} ${currentValue}`, finalVal);
    currentValue = finalVal;
  }

  previousValue = "";
  operator = null;
  previousDisplay.textContent = "";
  shouldResetDisplay = true;
  updateDisplay();
}

equalsBtn.addEventListener("click", calculate);

function clearCalculator() {
  currentValue = "0";
  previousValue = "";
  operator = null;
  shouldResetDisplay = false;
  expression = "";
  previousDisplay.textContent = "";
  operatorButtons.forEach((btn) => btn.classList.remove("active"));
  updateDisplay();
}

function backspace() {
  if (shouldResetDisplay || currentValue === "خطأ") {
    clearCalculator();
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  if (currentValue === "-") currentValue = "0";
  updateDisplay();
}

clearBtn.addEventListener("click", clearCalculator);
backspaceBtn.addEventListener("click", backspace);

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if ((k >= "0" && k <= "9") || k === ".") {
    e.preventDefault();
    appendNumber(k);
  } else if (k === "(" || k === ")") {
    e.preventDefault();
    appendParen(k);
  } else if (["+", "-", "*", "/", "%"].includes(k)) {
    e.preventDefault();
    chooseOperator(k);
  } else if (k === "Enter" || k === "=") {
    e.preventDefault();
    calculate();
  } else if (k === "Escape") {
    e.preventDefault();
    clearCalculator();
  } else if (k === "Backspace") {
    e.preventDefault();
    backspace();
  }
});

function updateDisplay() {
  let val = currentValue;
  if (val !== "خطأ" && val.length > 12) {
    val = parseFloat(val).toExponential(6);
  }
  currentDisplay.textContent = val;
}

updateDisplay();